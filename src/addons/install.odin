package addons

import build "../build"
import "../common"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"
import "core:time"

MARKER_FILE :: ".sucata-addon"

Resolved :: struct {
	name:       string,
	kind:       Source_Kind,
	source:     string,
	url:        string,
	ref:        string,
	commit:     string,
	dir:        string,
	local_path: string,
	version:    string,
	from:       string,
}

Install_Options :: struct {
	update: bool,
	only:   []string,
	quiet:  bool,
}

@(private = "file")
Pending :: struct {
	name: string,
	spec: string,
	from: string,
	base: string,
}

store_root :: proc() -> string {
	home := build.sucata_home(context.temp_allocator)
	path, _ := filepath.join({home, "addons"}, context.temp_allocator)
	return path
}

install_project :: proc(project: string, options: Install_Options) -> (resolved: [dynamic]Resolved, ok: bool) {
	resolved = make([dynamic]Resolved, context.temp_allocator)

	manifest := build.load_manifest(project)
	defer build.destroy_manifest(&manifest)
	if !manifest.found {
		common.print_error("No %s in %s, create one with sucata init", build.MANIFEST_FILE, project)
		return resolved, false
	}

	lock := read_lock(project)

	queue := make([dynamic]Pending, context.temp_allocator)
	for addon in manifest.addons {
		append(
			&queue,
			Pending {
				name = strings.clone(addon.name, context.temp_allocator),
				spec = strings.clone(addon.spec, context.temp_allocator),
				base = project,
			},
		)
	}

	index := make(map[string]int, context.temp_allocator)
	ok = true

	for i := 0; i < len(queue); i += 1 {
		pending := queue[i]

		if !valid_addon_name(pending.name) {
			common.print_error("Invalid addon name \"%s\": use lowercase letters, digits, _ and -", pending.name)
			ok = false
			continue
		}

		if existing, seen := index[pending.name]; seen {
			if !options.quiet && resolved[existing].source != pending.spec {
				common.print_warning(
					"%s asks for %s as \"%s\", using \"%s\"",
					pending.from == "" ? "manifest.lua" : pending.from,
					pending.name,
					pending.spec,
					resolved[existing].source,
				)
			}
			continue
		}

		refresh := options.update && (len(options.only) == 0 || contains(options.only, pending.name))
		locked: ^Lock_Entry
		if entry, has := &lock.addons[pending.name]; has && !refresh && entry.source == pending.spec {
			locked = entry
		}

		addon, got := resolve_addon(pending.base, pending.name, pending.spec, locked, options.quiet)
		if !got {
			ok = false
			continue
		}
		addon.from = pending.from

		addon_manifest := build.load_manifest(addon.dir)
		if addon_manifest.version != "" {
			addon.version = strings.clone(addon_manifest.version, context.temp_allocator)
		} else if addon.ref != "" {
			if _, is_version := parse_version(addon.ref); is_version {
				addon.version = version_of_tag(addon.ref)
			}
		}
		for dep in addon_manifest.addons {
			append(
				&queue,
				Pending {
					name = strings.clone(dep.name, context.temp_allocator),
					spec = strings.clone(dep.spec, context.temp_allocator),
					from = addon.name,
					base = addon.dir,
				},
			)
		}
		build.destroy_manifest(&addon_manifest)

		index[addon.name] = len(resolved)
		append(&resolved, addon)
	}

	return resolved, ok
}

addon_dirs :: proc(resolved: []Resolved) -> map[string]string {
	dirs := make(map[string]string, context.temp_allocator)
	for addon in resolved {
		dirs[addon.name] = addon.dir
	}
	return dirs
}

resolve_for_project :: proc(project: string) -> (dirs: map[string]string, ok: bool) {
	manifest := build.load_manifest(project)
	has_addons := manifest.found && len(manifest.addons) > 0
	build.destroy_manifest(&manifest)

	if !has_addons {
		lock_path, _ := filepath.join({project, LOCK_FILE}, context.temp_allocator)
		if os.exists(lock_path) {
			write_lock(project, {})
		}
		return make(map[string]string, context.temp_allocator), true
	}

	resolved, installed := install_project(project, {quiet = true})
	if !installed {
		return addon_dirs(resolved[:]), false
	}
	write_lock(project, resolved[:])
	return addon_dirs(resolved[:]), true
}

@(private = "file")
contains :: proc(list: []string, value: string) -> bool {
	for item in list {
		if item == value {
			return true
		}
	}
	return false
}

resolve_addon :: proc(base, name, spec: string, locked: ^Lock_Entry, quiet: bool) -> (addon: Resolved, ok: bool) {
	parsed, parsed_ok := parse_spec(spec)
	if !parsed_ok {
		common.print_error("Addon %s has an empty source", name)
		return {}, false
	}

	switch parsed.kind {
	case .Local:
		path := parsed.path
		if !filepath.is_abs(path) {
			path, _ = filepath.join({base, path}, context.temp_allocator)
		}
		abs, _ := filepath.abs(path, context.temp_allocator)
		if !os.is_dir(abs) {
			common.print_error("Addon %s: folder %s was not found", name, abs)
			return {}, false
		}
		return Resolved{name = name, kind = .Local, source = spec, dir = abs, local_path = parsed.path}, true

	case .Registry:
		if locked != nil && locked.url != "" && locked.commit != "" {
			return resolve_git(name, spec, locked.url, "", parsed.range, locked, quiet)
		}
		entry, found := find_registry_addon(name)
		if !found {
			common.print_error("Addon %s is not in the registry. Use a git source, for example github:user/repo", name)
			return {}, false
		}
		return resolve_git(name, spec, entry.repo, "", parsed.range, locked, quiet)

	case .Git:
		return resolve_git(name, spec, parsed.url, parsed.ref, parsed.range, locked, quiet)
	}
	return {}, false
}

@(private = "file")
resolve_git :: proc(name, spec, url, ref_in, range: string, locked: ^Lock_Entry, quiet: bool) -> (addon: Resolved, ok: bool) {
	addon = Resolved {
		name   = name,
		kind   = .Git,
		source = spec,
		url    = url,
	}
	slug := name_from_url(url)
	if slug == "" {
		slug = name
	}

	if locked != nil && locked.commit != "" && locked.url == url {
		addon.ref = locked.ref
		addon.commit = locked.commit
		addon.dir = store_dir(slug, locked.ref != "" ? locked.ref : short_commit(locked.commit))
		if marker_commit(addon.dir) == locked.commit {
			return addon, true
		}
		if !quiet do common.print_info("Installing %s (%s)", name, describe(addon))
		return install_git(addon)
	}

	ref := ref_in
	commit := ""
	if ref == "" {
		tags, listed := ls_remote_tags(url)
		if !listed {
			common.print_error("Could not reach %s: %s", url, last_error)
			return {}, false
		}
		names := make([dynamic]string, context.temp_allocator)
		for tag in tags {
			append(&names, tag.name)
		}
		if tag, found := pick_tag(names[:], range); found {
			ref = tag
		} else if range != "*" && range != "" && range != "latest" {
			common.print_error("No tag of %s matches %s", url, range)
			return {}, false
		} else {
			sha, found_head, reached := ls_remote_ref(url, "HEAD")
			if !reached || !found_head {
				common.print_error("Could not find the default branch of %s: %s", url, last_error)
				return {}, false
			}
			commit = sha
		}
	} else {
		sha, found, reached := ls_remote_ref(url, ref)
		if !reached {
			common.print_error("Could not reach %s: %s", url, last_error)
			return {}, false
		}
		if found {
			if is_branch(url, ref) {
				commit = sha
			}
		} else if is_commit_hash(ref) {
			commit = ref
			ref = ""
		} else {
			common.print_error("%s has no branch, tag or commit named %s", url, ref)
			return {}, false
		}
	}

	addon.ref = ref
	addon.commit = commit
	addon.dir = store_dir(slug, ref != "" ? ref : short_commit(commit))

	installed := marker_commit(addon.dir)
	if installed != "" && (commit == "" || strings.has_prefix(installed, commit) || strings.has_prefix(commit, installed)) {
		addon.commit = installed
		return addon, true
	}

	if !quiet do common.print_info("Installing %s (%s)", name, describe(addon))
	return install_git(addon)
}

@(private = "file")
is_branch :: proc(url, ref: string) -> bool {
	output, ok := git({"ls-remote", "--heads", url, ref}, allocator = context.temp_allocator)
	return ok && output != ""
}

@(private = "file")
is_commit_hash :: proc(ref: string) -> bool {
	if len(ref) < 7 || len(ref) > 40 {
		return false
	}
	for c in ref {
		switch c {
		case '0' ..= '9', 'a' ..= 'f', 'A' ..= 'F':
		case:
			return false
		}
	}
	return true
}

describe :: proc(addon: Resolved) -> string {
	if addon.kind == .Local {
		return strings.concatenate({"file:", addon.local_path}, context.temp_allocator)
	}
	if addon.ref != "" {
		return addon.ref
	}
	return short_commit(addon.commit)
}

short_commit :: proc(commit: string) -> string {
	return commit[:min(len(commit), 12)]
}

@(private = "file")
store_dir :: proc(slug, ref: string) -> string {
	safe, _ := strings.replace_all(ref, "/", "_", context.temp_allocator)
	safe, _ = strings.replace_all(safe, "\\", "_", context.temp_allocator)
	path, _ := filepath.join({store_root(), slug, safe}, context.temp_allocator)
	return path
}

@(private = "file")
marker_commit :: proc(dir: string) -> string {
	path, _ := filepath.join({dir, MARKER_FILE}, context.temp_allocator)
	data, err := os.read_entire_file_from_path(path, context.temp_allocator)
	if err != nil {
		return ""
	}
	return strings.trim_space(string(data))
}

@(private = "file")
install_git :: proc(addon_in: Resolved) -> (addon: Resolved, ok: bool) {
	addon = addon_in
	parent := filepath.dir(addon.dir)
	if err := os.make_directory_all(parent); err != nil && !os.exists(parent) {
		common.print_error("Could not create %s: %v", parent, err)
		return {}, false
	}

	tmp := fmt.tprintf("%s.tmp-%d", addon.dir, time.to_unix_nanoseconds(time.now()))
	defer if os.exists(tmp) {
		os.remove_all(tmp)
	}

	head, cloned := clone_ref(addon.url, addon.ref, addon.commit, tmp)
	if !cloned {
		common.print_error("Could not download %s from %s: %s", addon.name, addon.url, last_error)
		return {}, false
	}
	defer delete(head)

	git_dir, _ := filepath.join({tmp, ".git"}, context.temp_allocator)
	os.remove_all(git_dir)

	marker, _ := filepath.join({tmp, MARKER_FILE}, context.temp_allocator)
	if err := os.write_entire_file(marker, transmute([]byte)head); err != nil {
		common.print_error("Could not write %s: %v", marker, err)
		return {}, false
	}

	if os.exists(addon.dir) {
		os.remove_all(addon.dir)
	}
	if err := os.rename(tmp, addon.dir); err != nil {
		common.print_error("Could not move %s into %s: %v", addon.name, addon.dir, err)
		return {}, false
	}

	addon.commit = strings.clone(head, context.temp_allocator)
	return addon, true
}

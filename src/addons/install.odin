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

@(private = "file")
Requirement :: struct {
	spec: string,
	from: string,
	base: string,
}

@(private = "file")
messages: [dynamic]string

@(private = "file")
note :: proc(format: string, args: ..any) {
	text := fmt.tprintf(format, ..args)
	for existing in messages {
		if existing == text {
			return
		}
	}
	append(&messages, strings.clone(text, context.temp_allocator))
}

install_project :: proc(project: string, options: Install_Options) -> (resolved: [dynamic]Resolved, ok: bool) {
	resolved = make([dynamic]Resolved, context.temp_allocator)
	messages = make([dynamic]string, context.temp_allocator)

	manifest := build.load_manifest(project)
	defer build.destroy_manifest(&manifest)
	if !manifest.found {
		common.print_error("No %s in %s, create one with sucata init", build.MANIFEST_FILE, project)
		return resolved, false
	}

	root := make([dynamic]Pending, context.temp_allocator)
	for addon in manifest.addons {
		append(
			&root,
			Pending {
				name = strings.clone(addon.name, context.temp_allocator),
				spec = strings.clone(addon.spec, context.temp_allocator),
				base = project,
			},
		)
	}

	lock := read_lock(project)
	chosen := make(map[string]Resolved, context.temp_allocator)
	deps := make(map[string][]Pending, context.temp_allocator)
	order: [dynamic]string
	reqs: map[string][dynamic]Requirement
	ok = true

	for _ in 0 ..< 16 {
		order = make([dynamic]string, context.temp_allocator)
		reqs = make(map[string][dynamic]Requirement, context.temp_allocator)
		expanded := make(map[string]bool, context.temp_allocator)

		queue := make([dynamic]Pending, context.temp_allocator)
		append(&queue, ..root[:])
		for i := 0; i < len(queue); i += 1 {
			pending := queue[i]
			if !valid_addon_name(pending.name) {
				common.print_error("Invalid addon name \"%s\" in %s: use lowercase letters, digits, _ and -", pending.name, pending.from == "" ? "manifest.lua" : pending.from)
				return resolved, false
			}
			if pending.name not_in reqs {
				append(&order, pending.name)
				reqs[pending.name] = make([dynamic]Requirement, context.temp_allocator)
			}
			append(&reqs[pending.name], Requirement{spec = pending.spec, from = pending.from, base = pending.base})

			if expanded[pending.name] {
				continue
			}
			expanded[pending.name] = true
			if current, has := chosen[pending.name]; has {
				for dep in addon_deps(current, &deps) {
					append(&queue, dep)
				}
			}
		}

		next := make(map[string]Resolved, context.temp_allocator)
		changed := len(chosen) != len(order)
		for name in order {
			refresh := options.update && (len(options.only) == 0 || contains(options.only, name))
			locked: ^Lock_Entry
			if entry, has := &lock.addons[name]; has && !refresh {
				locked = entry
			}
			addon, got := resolve_requirements(name, reqs[name][:], locked, options.quiet)
			if !got {
				ok = false
				continue
			}
			if previous, had := chosen[name]; !had || previous.dir != addon.dir {
				changed = true
			}
			next[name] = addon
		}
		chosen = next
		if !ok || !changed {
			break
		}
	}

	for name in order {
		addon, has := chosen[name]
		if !has {
			continue
		}
		requesters := make([dynamic]string, context.temp_allocator)
		for req in reqs[name] {
			if req.from != "" && !contains(requesters[:], req.from) {
				append(&requesters, req.from)
			}
		}
		addon.from = strings.join(requesters[:], ", ", context.temp_allocator)

		addon_manifest := build.load_manifest(addon.dir)
		if addon_manifest.version != "" {
			addon.version = strings.clone(addon_manifest.version, context.temp_allocator)
		} else if addon.ref != "" {
			if _, is_version := parse_version(addon.ref); is_version {
				addon.version = version_of_tag(addon.ref)
			}
		}
		build.destroy_manifest(&addon_manifest)
		append(&resolved, addon)
	}

	for message in messages {
		common.print_warning("%s", message)
	}
	return resolved, ok
}

@(private = "file")
addon_deps :: proc(addon: Resolved, cache: ^map[string][]Pending) -> []Pending {
	if cached, has := cache[addon.dir]; has {
		return cached
	}
	addon_manifest := build.load_manifest(addon.dir)
	defer build.destroy_manifest(&addon_manifest)
	list := make([dynamic]Pending, context.temp_allocator)
	for dep in addon_manifest.addons {
		append(
			&list,
			Pending {
				name = strings.clone(dep.name, context.temp_allocator),
				spec = strings.clone(dep.spec, context.temp_allocator),
				from = strings.clone(addon.name, context.temp_allocator),
				base = addon.dir,
			},
		)
	}
	cache[addon.dir] = list[:]
	return list[:]
}

@(private = "file")
same_source :: proc(a, b: Spec) -> bool {
	if a.kind != b.kind {
		return false
	}
	switch a.kind {
	case .Registry:
		return true
	case .Git:
		return normalize_url(a.url) == normalize_url(b.url)
	case .Local:
		return a.path == b.path
	}
	return false
}

@(private = "file")
normalize_url :: proc(url: string) -> string {
	value := strings.to_lower(strings.trim_right(url, "/"), context.temp_allocator)
	return strings.trim_suffix(value, ".git")
}

@(private = "file")
who :: proc(req: Requirement) -> string {
	return req.from == "" ? "manifest.lua" : req.from
}

@(private = "file")
resolve_requirements :: proc(name: string, reqs: []Requirement, locked: ^Lock_Entry, quiet: bool) -> (addon: Resolved, ok: bool) {
	primary := reqs[0]
	has_root := false
	for req in reqs {
		if req.from == "" {
			primary = req
			has_root = true
			break
		}
	}

	parsed, parsed_ok := parse_spec(primary.spec)
	if !parsed_ok {
		common.print_error("Addon %s has an empty source in %s", name, who(primary))
		return {}, false
	}

	ranges := make([dynamic]string, context.temp_allocator)
	append(&ranges, parsed.range)
	combine := !has_root && parsed.kind != .Local && parsed.ref == ""

	for req in reqs {
		if req == primary {
			continue
		}
		other, other_ok := parse_spec(req.spec)
		if !other_ok {
			continue
		}
		if combine && same_source(parsed, other) && other.ref == "" {
			append(&ranges, other.range)
		} else if !same_source(parsed, other) {
			note("%s asks for %s from \"%s\", but \"%s\" from %s is used", who(req), name, req.spec, primary.spec, who(primary))
		}
	}

	addon, ok = resolve_addon(primary.base, name, primary.spec, locked, quiet, ranges[:])
	if !ok {
		if len(ranges) > 1 {
			wants := make([dynamic]string, context.temp_allocator)
			for req in reqs {
				label := req.spec
				if other, other_ok := parse_spec(req.spec); other_ok && other.kind != .Local && other.ref == "" {
					label = other.range
				}
				append(&wants, fmt.tprintf("%s wants %s", who(req), label))
			}
			common.print_error("No version of %s satisfies everyone: %s", name, strings.join(wants[:], ", ", context.temp_allocator))
			suggestion := parsed.kind == .Registry ? fmt.tprintf("%s@%s", name, parsed.range) : primary.spec
			common.print_info("Pick one yourself by adding %s to manifest.lua, for example: sucata add \"%s\"", name, suggestion)
		}
		return
	}

	for req in reqs {
		if req == primary {
			continue
		}
		other, other_ok := parse_spec(req.spec)
		if !other_ok || !same_source(parsed, other) || other.ref != "" {
			continue
		}
		if !ref_satisfies(addon.ref, {other.range}) {
			note("%s wants %s %s, but %s is used (set by %s)", who(req), name, other.range, describe(addon), who(primary))
		}
	}
	return addon, true
}

ref_satisfies :: proc(ref: string, ranges: []string) -> bool {
	any_range := true
	for range in ranges {
		if range != "" && range != "*" && range != "latest" {
			any_range = false
		}
	}
	if any_range {
		return true
	}
	version, ok := parse_version(ref)
	if !ok {
		return false
	}
	for range in ranges {
		if !version_matches(version, range) {
			return false
		}
	}
	return true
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

resolve_addon :: proc(base, name, spec: string, locked: ^Lock_Entry, quiet: bool, ranges: []string = nil) -> (addon: Resolved, ok: bool) {
	parsed, parsed_ok := parse_spec(spec)
	if !parsed_ok {
		common.print_error("Addon %s has an empty source", name)
		return {}, false
	}

	wanted := ranges
	if len(wanted) == 0 {
		wanted = {parsed.range}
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
			return resolve_git(name, spec, locked.url, "", wanted, locked, quiet)
		}
		entry, found := find_registry_addon(name)
		if !found {
			common.print_error("Addon %s is not in the registry. Use a git source, for example github:user/repo", name)
			return {}, false
		}
		return resolve_git(name, spec, entry.repo, "", wanted, locked, quiet)

	case .Git:
		return resolve_git(name, spec, parsed.url, parsed.ref, wanted, locked, quiet)
	}
	return {}, false
}

@(private = "file")
resolve_git :: proc(name, spec, url, ref_in: string, ranges: []string, locked: ^Lock_Entry, quiet: bool) -> (addon: Resolved, ok: bool) {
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

	locked_ok := locked != nil && locked.commit != "" && normalize_url(locked.url) == normalize_url(url)
	if locked_ok {
		if ref_in != "" {
			locked_ok = locked.ref == ref_in || strings.has_prefix(locked.commit, ref_in)
		} else {
			locked_ok = ref_satisfies(locked.ref, ranges)
		}
	}
	if locked_ok {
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
		tags, listed := cached_tags(url)
		if !listed {
			common.print_error("Could not reach %s: %s", url, last_error)
			return {}, false
		}
		names := make([dynamic]string, context.temp_allocator)
		for tag in tags {
			append(&names, tag.name)
		}
		if tag, found := pick_tag_all(names[:], ranges); found {
			ref = tag
		} else if !ref_satisfies("", ranges) {
			if len(ranges) == 1 {
				common.print_error("No tag of %s matches %s", url, ranges[0])
			}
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
tag_cache: map[string][dynamic]Remote_Ref

@(private = "file")
cached_tags :: proc(url: string) -> (tags: [dynamic]Remote_Ref, ok: bool) {
	if cached, has := tag_cache[url]; has {
		return cached, true
	}
	tags = ls_remote_tags(url) or_return
	owned := make([dynamic]Remote_Ref)
	for tag in tags {
		append(&owned, Remote_Ref{name = strings.clone(tag.name), commit = strings.clone(tag.commit)})
	}
	tag_cache[strings.clone(url)] = owned
	return owned, true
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

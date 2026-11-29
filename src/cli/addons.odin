package cli

import "../addons"
import build "../build"
import "../common"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"

ADD_COMMAND :: Command {
	command = "add",
	args_size = 1,
	info_msg = "sucata add <name|github:user/repo|git url|file:path> [--name <name>] - Add an addon to manifest.lua and install it",
	error_msg = "Error: 'add' needs an addon, for example: sucata add github:user/repo",
	handler = proc(args: []string) {
		project := current_project()
		name_flag := ""
		sources := make([dynamic]string, context.temp_allocator)
		for i := 0; i < len(args); i += 1 {
			if args[i] == "--name" && i + 1 < len(args) {
				name_flag = args[i + 1]
				i += 1
			} else {
				append(&sources, args[i])
			}
		}
		if name_flag != "" && len(sources) > 1 {
			common.print_error("--name can only be used with one addon")
			return
		}

		manifest_path, _ := filepath.join({project, build.MANIFEST_FILE}, context.temp_allocator)
		original, read_err := os.read_entire_file_from_path(manifest_path, context.temp_allocator)

		restore := proc(path: string, data: []byte) {
			if os.write_entire_file(path, data) == nil {
				common.print_info("manifest.lua was left as it was")
			}
		}

		for source in sources {
			if !add_addon(project, source, name_flag) {
				if read_err == nil do restore(manifest_path, original)
				return
			}
		}
		if !install_and_lock(project, {}) && read_err == nil {
			restore(manifest_path, original)
		}
	},
}

REMOVE_COMMAND :: Command {
	command = "remove",
	args_size = 1,
	info_msg = "sucata remove <name> - Remove an addon from manifest.lua",
	error_msg = "Error: 'remove' needs the addon name",
	handler = proc(args: []string) {
		project := current_project()
		for name in args {
			removed, ok := addons.remove_manifest_addon(project, name)
			if !ok {
				return
			}
			if removed {
				common.print_success("Removed %s", name)
			} else {
				common.print_warning("%s is not in manifest.lua", name)
			}
		}
		install_and_lock(project, {quiet = true})
	},
}

INSTALL_COMMAND :: Command {
	command = "install",
	args_size = 0,
	info_msg = "sucata install - Install the addons in manifest.lua at the versions in sucata.lock",
	handler = proc(args: []string) {
		install_and_lock(current_project(), {})
	},
}

UPGRADE_COMMAND :: Command {
	command = "upgrade",
	args_size = 0,
	info_msg = "sucata upgrade [name...] - Update addons to the newest version manifest.lua allows",
	handler = proc(args: []string) {
		install_and_lock(current_project(), {update = true, only = args})
	},
}

ADDONS_COMMAND :: Command {
	command = "addons",
	args_size = 0,
	info_msg = "sucata addons - List the addons of the project",
	handler = proc(args: []string) {
		project := current_project()
		resolved, ok := addons.install_project(project, {quiet = true})
		if len(resolved) == 0 {
			if ok {
				common.print("No addons. Add one with sucata add <name|github:user/repo>")
			}
			return
		}
		addons.write_lock(project, resolved[:])
		print_addons(resolved[:])
	},
}

SEARCH_COMMAND :: Command {
	command = "search",
	args_size = 0,
	info_msg = "sucata search [term] - Search the addon registry",
	handler = proc(args: []string) {
		registry, ok := addons.fetch_registry()
		if !ok {
			return
		}
		term := strings.to_lower(strings.join(args, " ", context.temp_allocator), context.temp_allocator)
		found := 0
		for addon in registry.addons {
			text := strings.to_lower(
				strings.join({addon.name, addon.description, strings.join(addon.tags, " ", context.temp_allocator)}, " ", context.temp_allocator),
				context.temp_allocator,
			)
			if term != "" && !strings.contains(text, term) {
				continue
			}
			found += 1
			common.print("\x1b[1m%s\x1b[0m - %s", addon.name, addon.description)
			common.print("    %s", addon.repo)
		}
		if found == 0 {
			common.print("No addons found")
		} else {
			common.print("")
			common.print("Install with: sucata add <name>")
		}
	},
}

@(private = "file")
current_project :: proc() -> string {
	dir, _ := os.get_working_directory(context.temp_allocator)
	return dir
}

@(private = "file")
add_addon :: proc(project, source, name_flag: string) -> bool {
	spec_text := source
	name := name_flag
	parsed, ok := addons.parse_spec(source)
	if !ok {
		common.print_error("Empty addon source")
		return false
	}

	switch parsed.kind {
	case .Registry:
		registry_name, _, range := strings.partition(source, "@")
		if name == "" {
			name = registry_name
		}
		spec_text = range == "" ? "*" : range
		if registry_name != name {
			common.print_error("A registry addon keeps its registry name, use a git source to rename it")
			return false
		}
	case .Git:
		if name == "" {
			name = addons.name_from_url(parsed.url)
		}
	case .Local:
		if name == "" {
			name = addons.name_from_url(filepath.base(strings.trim_right(parsed.path, "/\\")))
		}
	}

	addon, resolved := addons.resolve_addon(project, name != "" ? name : "addon", spec_text, nil, false)
	if !resolved {
		return false
	}

	if name_flag == "" && parsed.kind != .Registry {
		manifest := build.load_manifest(addon.dir)
		if addons.valid_addon_name(manifest.name) {
			name = strings.clone(manifest.name, context.temp_allocator)
		}
		build.destroy_manifest(&manifest)
	}

	if !addons.valid_addon_name(name) {
		common.print_error("\"%s\" is not a valid addon name, pick one with --name", name)
		return false
	}

	if addon.ref != "" {
		if _, is_version := addons.parse_version(addon.ref); is_version {
			version := addons.version_of_tag(addon.ref)
			if parsed.kind == .Registry && spec_text == "*" {
				spec_text = strings.concatenate({"^", version}, context.temp_allocator)
			} else if parsed.kind == .Git && parsed.ref == "" && (parsed.range == "*" || parsed.range == "") {
				base, _, _ := strings.partition(source, "#")
				spec_text = strings.concatenate({base, "#^", version}, context.temp_allocator)
			}
		}
	}

	if !addons.set_manifest_addon(project, name, spec_text) {
		return false
	}
	common.print_success("Added %s = \"%s\" to manifest.lua", name, spec_text)
	return true
}

@(private = "file")
install_and_lock :: proc(project: string, options: addons.Install_Options) -> bool {
	before := addons.read_lock(project)
	resolved, ok := addons.install_project(project, options)
	if !ok {
		common.print_error("Some addons could not be installed, sucata.lock was not changed")
		return false
	}
	if !addons.write_lock(project, resolved[:]) {
		return false
	}

	for addon in resolved {
		old, had := before.addons[addon.name]
		if had && old.commit != "" && old.commit != addon.commit {
			old_label := old.ref != "" ? old.ref : addons.short_commit(old.commit)
			common.print_info("Updated %s %s -> %s", addon.name, old_label, addons.describe(addon))
		}
	}
	if len(resolved) > 0 {
		print_addons(resolved[:])
	}
	return true
}

@(private = "file")
print_addons :: proc(resolved: []addons.Resolved) {
	width := 0
	for addon in resolved {
		width = max(width, len(addon.name))
	}
	for addon in resolved {
		label := addon.kind == .Local ? "local" : addon.version != "" ? addon.version : addons.describe(addon)
		extra := ""
		if addon.from != "" {
			extra = fmt.tprintf(" (needed by %s)", addon.from)
		}
		common.print("  %-*s  %-12s %s%s", width, addon.name, label, addon.source, extra)
	}
}

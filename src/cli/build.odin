package cli

import "../addons"
import build "../build"
import "../common"
import "../filesystem"
import "core:os"
import "core:path/filepath"

BUILD_COMMAND :: Command {
	command = "build",
	args_size = 1,
	info_msg = "sucata build <file> [--target windows,macos,linux,web,all] [--icon <path>] [--optimize] - Build a Sucata Lua script file",
	error_msg = "Error: 'build' command requires a <file> argument.",
	handler = proc(args: []string) {
		file_path := args[0]
		current_dir, _ := filepath.abs(".", context.allocator)
		defer delete(current_dir)
		file_path, _ = filepath.join({current_dir, file_path}, context.allocator)
		defer delete(file_path)

		filesystem.init_run_paths(file_path)
		defer filesystem.uninit_paths()

		icon_path := ""
		optimize := false
		target_arg := ""
		for i := 1; i < len(args); i += 1 {
			if args[i] == "--target" && i + 1 < len(args) {
				target_arg = args[i + 1]
				i += 1
			} else if args[i] == "--icon" && i + 1 < len(args) {
				icon_path, _ = filepath.join({current_dir, args[i + 1]}, context.allocator)
				i += 1
			} else if args[i] == "--optimize" {
				optimize = true
			}
		}

		targets, targets_ok := build.parse_targets(target_arg)
		if !targets_ok {
			return
		}
		defer delete(targets)

		manifest := build.load_manifest(filesystem.location.src)
		defer build.destroy_manifest(&manifest)

		addon_dirs, addons_ok := addons.resolve_for_project(filesystem.location.src)
		if !addons_ok {
			common.print_error("Build failed: some addons could not be installed")
			return
		}
		filesystem.set_addons(addon_dirs)
		defer filesystem.clear_addons()
		if len(addon_dirs) > 0 {
			common.print_info("Using %d addon(s)", len(addon_dirs))
		}

		if manifest.found {
			common.print_info("Using %s", build.MANIFEST_FILE)
			if manifest.name != "" {
				filesystem.location.name = manifest.name
			}
			if icon_path == "" && manifest.icon != "" {
				icon_path = filesystem.get_path(manifest.icon)
				if !os.exists(icon_path) {
					common.print_warning("Icon %s from manifest.lua was not found", manifest.icon)
					delete(icon_path)
					icon_path = ""
				}
			}
		}

		common.print_info("Building Sucata from main script: %s", filesystem.location.file)
		if icon_path != "" {
			common.print_info("Building with icon: %s", icon_path)
		}

		build_root, _ := filepath.join({filesystem.location.build, "build"}, context.allocator)
		defer delete(build_root)
		os.make_directory(build_root)

		report_printed := false
		failed := 0

		for target in targets {
			name := build.TARGET_NAMES[target]
			output_path, _ := filepath.join({build_root, name}, context.allocator)
			defer delete(output_path)
			os.make_directory_all(output_path)

			common.print_info("")
			common.print_info("Target: %s", name)

			runtime_dir := ""
			if target != .Web {
				dir, runtime_ok := build.resolve_runtime(target, version)
				runtime_dir = dir
				if !runtime_ok {
					delete(runtime_dir)
					failed += 1
					continue
				}
			}
			defer delete(runtime_dir)

			report := build.Build_Report {
				manifest_loaded = manifest.found,
			}
			defer build.destroy_build_report(&report)

			assets_hash := build.generate_assets(
				filesystem.location.src,
				filesystem.location.file,
				output_path,
				optimize,
				&manifest,
				&report,
				target == .Web,
				target,
			)
			defer delete(assets_hash)

			if assets_hash == "" {
				common.print_error("Build for %s failed: could not package assets", name)
				failed += 1
				continue
			}

			packaged := false
			if target == .Web {
				packaged = build.write_web_runtime(output_path, filesystem.location.name, filesystem.location.name)
			} else {
				packaged = build.clone_engine(output_path, assets_hash, icon_path, target, runtime_dir)
			}
			if !packaged {
				failed += 1
				continue
			}

			if !build.copy_native_libs(&manifest, target, output_path) {
				common.print_error("Build for %s failed: some native libraries could not be copied", name)
				failed += 1
				continue
			}

			if !report_printed {
				build.print_build_report(&report)
				report_printed = true
			}

			if target == .Web {
				if report.web_warnings > 0 {
					common.print_warning(
						"%d use(s) of features the web doesn't support, see the [web] lines above. The browser console warns again when they run",
						report.web_warnings,
					)
				}
				common.print_info("Serve the folder over HTTP to play, for example: python3 -m http.server -d %s", output_path)
			}

			common.print_success("Sucateado! %s build in %s", name, output_path)
		}

		if failed > 0 {
			common.print_error("%d of %d target(s) failed", failed, len(targets))
		}
	},
}

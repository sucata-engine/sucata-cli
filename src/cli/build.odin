package cli

import build "../build"
import "../common"
import "../filesystem"
import "core:os"
import "core:path/filepath"

BUILD_COMMAND :: Command {
	command = "build",
	args_size = 1,
	info_msg = "sucata build <file> [--target web] [--icon <path>] [--optimize] - Build a Sucata Lua script file",
	error_msg = "Error: 'build' command requires a <file> argument.",
	handler = proc(args: []string) {
		file_path := args[0]
		current_dir, _ := filepath.abs(".", context.allocator)
		defer delete(current_dir)
		file_path, _ = filepath.join({current_dir, file_path}, context.allocator)
		defer delete(file_path)

		filesystem.init_run_paths(file_path)

		icon_path := ""
		optimize := false
		target := ""
		for i := 1; i < len(args); i += 1 {
			if args[i] == "--target" && i + 1 < len(args) {
				target = args[i + 1]
				i += 1
			} else if args[i] == "--icon" && i + 1 < len(args) {
				icon_path, _ = filepath.join({current_dir, args[i + 1]}, context.allocator)
				i += 1
			} else if args[i] == "--optimize" {
				optimize = true
			}
		}

		manifest := build.load_manifest(filesystem.location.src)
		defer build.destroy_manifest(&manifest)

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

		if target != "" && target != "web" {
			common.print_error("Unknown target '%s'. Available targets: web", target)
			filesystem.uninit_paths()
			return
		}
		web := target == "web"

		build_path, _ := filepath.join({filesystem.location.build, "build"}, context.allocator)
		defer delete(build_path)
		os.make_directory(build_path)
		if web {
			web_path, _ := filepath.join({build_path, build.WEB_DIR}, context.allocator)
			delete(build_path)
			build_path = web_path
			os.make_directory(build_path)
			common.print_info("Target: web")
		}

		report := build.Build_Report {
			manifest_loaded = manifest.found,
		}
		defer build.destroy_build_report(&report)

		assets_hash := build.generate_assets(
			filesystem.location.src,
			filesystem.location.file,
			build_path,
			optimize,
			&manifest,
			&report,
			web,
		)
		defer delete(assets_hash)

		if assets_hash == "" {
			common.print_error("Build failed: could not package assets")
			filesystem.uninit_paths()
			return
		}

		if web {
			if !build.write_web_runtime(build_path, filesystem.location.name, filesystem.location.name) {
				filesystem.uninit_paths()
				return
			}
		} else {
			build.clone_engine(build_path, assets_hash, icon_path)
		}

		build.print_build_report(&report)

		if web {
			if report.web_warnings > 0 {
				common.print_warning(
					"%d use(s) of features the web doesn't support, see the [web] lines above. The browser console warns again when they run",
					report.web_warnings,
				)
			}
			common.print_info("Serve the folder over HTTP to play, for example: python3 -m http.server -d %s", build_path)
		}

		common.print_success("Sucateado! Game builded on %s", build_path)

		filesystem.uninit_paths()
	},
}

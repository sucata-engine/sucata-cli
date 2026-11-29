package cli

import "../common"
import "core:os"
import "core:path/filepath"
import "core:strings"

@(private = "file")
MANIFEST_TEMPLATE :: `return {
  name = "__NAME__",

  window = {
    title = "__NAME__",
    width = 960,
    height = 540,
    keep_aspect = true,
    vsync = true,
  },

  assets = {
    textures = {
      default = { max_size = 2048 },
    },
  },
}
`

@(private = "file")
MAIN_TEMPLATE :: `return {
  draw = function()
    sucata.graphic.text("Hello, Sucata!", 32, 32, 32)
  end,
}
`

@(private = "file")
GITIGNORE_TEMPLATE :: `build/
.sucata/
`

INIT_COMMAND :: Command {
	command = "init",
	args_size = 0,
	info_msg = "sucata init [folder] - Create a new project with manifest.lua and main.lua",
	error_msg = "Error: 'init' takes at most one <folder> argument.",
	handler = proc(args: []string) {
		current_dir, _ := filepath.abs(".", context.allocator)
		defer delete(current_dir)

		project_dir := strings.clone(current_dir)
		defer delete(project_dir)

		if len(args) > 0 {
			delete(project_dir)
			project_dir, _ = filepath.join({current_dir, args[0]}, context.allocator)
			if !os.exists(project_dir) {
				if err := os.make_directory_all(project_dir); err != nil {
					common.print_error("Could not create %s: %v", project_dir, err)
					return
				}
			}
		}

		if !os.is_dir(project_dir) {
			common.print_error("%s is not a folder", project_dir)
			return
		}

		name := filepath.base(project_dir)

		manifest_content, _ := strings.replace_all(MANIFEST_TEMPLATE, "__NAME__", name, context.temp_allocator)

		created := 0
		created += write_template(project_dir, "manifest.lua", manifest_content)
		created += write_template(project_dir, "main.lua", MAIN_TEMPLATE)
		created += write_template(project_dir, ".gitignore", GITIGNORE_TEMPLATE)

		if created == 0 {
			common.print_info("Nothing to do: %s already has a Sucata project", project_dir)
			return
		}

		common.print_success("Project %s ready!", name)
		if len(args) > 0 {
			common.print_info("  cd %s", args[0])
		}
		common.print_info("  sucata run main.lua")
	},
}

@(private = "file")
write_template :: proc(dir: string, file_name: string, content: string) -> int {
	path, _ := filepath.join({dir, file_name}, context.allocator)
	defer delete(path)

	if os.exists(path) {
		common.print_warning("  %s already exists, skipping", file_name)
		return 0
	}

	if err := os.write_entire_file(path, content); err != nil {
		common.print_error("  Could not write %s: %v", file_name, err)
		return 0
	}

	common.print_info("  created %s", file_name)
	return 1
}

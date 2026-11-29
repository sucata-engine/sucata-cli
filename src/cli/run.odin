package cli

import "../addons"
import build "../build"
import "../common"
import "../filesystem"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"
import "core:time"

SHADER_WATCH_INTERVAL :: 300 * time.Millisecond

Watched_Shader :: struct {
	path:  string,
	mtime: i64,
}

RUN_COMMAND :: Command {
	command = "run",
	args_size = 1,
	info_msg = "sucata run <file> - Run a Sucata Lua script file",
	error_msg = "Error: 'run' command requires a <file> argument.",
	handler = proc(args: []string) {
		file_path_args := args[0]
		current_directory, _ := os.get_working_directory(context.allocator)
		defer delete(current_directory)
		file_path, _ := filepath.join({current_directory, file_path_args}, context.allocator)
		defer delete(file_path)

		filesystem.init_run_paths(file_path)
		defer filesystem.uninit_paths()

		addon_dirs, addons_ok := addons.resolve_for_project(filesystem.location.src)
		if !addons_ok {
			common.print_warning("Some addons could not be installed, require calls to them will fail")
		}
		filesystem.set_addons(addon_dirs)
		defer filesystem.clear_addons()

		if !build.build_project_shaders(filesystem.location.file) {
			common.print_warning("Some shaders failed to build, the game may not render them")
		}

		shaders := collect_shaders()
		defer {
			for shader in shaders {
				delete(shader.path)
			}
			delete(shaders)
		}

		sucata_path := filesystem.get_sucata_player_path()
		defer delete(sucata_path)

		process_desc := os.Process_Desc {
			command = {sucata_path, file_path},
			stdout  = os.stdout,
			stderr  = os.stderr,
			env     = player_env(addon_dirs),
		}
		process, start_err := os.process_start(process_desc)
		if start_err != nil {
			common.print_error("Failed to start %s: %v", sucata_path, start_err)
			return
		}

		for {
			state, wait_err := os.process_wait(process, SHADER_WATCH_INTERVAL)
			if wait_err == nil && state.exited {
				fmt.printfln("Process exited with code: %d", state.exit_code)
				break
			}
			if wait_err != nil && wait_err != .Timeout {
				break
			}
			rebuild_changed_shaders(shaders[:])
		}
	},
}

@(private = "file")
player_env :: proc(addon_dirs: map[string]string) -> []string {
	env, _ := os.environ(context.temp_allocator)
	result := make([dynamic]string, context.temp_allocator)
	for entry in env {
		if !strings.has_prefix(entry, "SUCATA_ADDONS=") {
			append(&result, entry)
		}
	}
	b := strings.builder_make(context.temp_allocator)
	strings.write_string(&b, "SUCATA_ADDONS=")
	first := true
	for name, dir in addon_dirs {
		if !first {
			strings.write_byte(&b, '\n')
		}
		first = false
		strings.write_string(&b, name)
		strings.write_byte(&b, '=')
		strings.write_string(&b, dir)
	}
	append(&result, strings.to_string(b))
	return result[:]
}

@(private = "file")
shader_mtime :: proc(path: string) -> i64 {
	mtime, err := os.modification_time_by_path(path)
	if err != nil {
		return 0
	}
	return time.time_to_unix_nano(mtime)
}

@(private = "file")
collect_shaders :: proc() -> [dynamic]Watched_Shader {
	files := make([dynamic]string)
	defer {
		for file in files {
			if file != filesystem.location.file {
				delete(file)
			}
		}
		delete(files)
	}
	build.collect_paths(filesystem.location.file, &files)

	shaders := make([dynamic]Watched_Shader)
	for file in files {
		if strings.has_suffix(file, ".glsl") {
			append(&shaders, Watched_Shader{path = strings.clone(file), mtime = shader_mtime(file)})
		}
	}
	return shaders
}

@(private = "file")
rebuild_changed_shaders :: proc(shaders: []Watched_Shader) {
	for &shader in shaders {
		mtime := shader_mtime(shader.path)
		if mtime == 0 || mtime == shader.mtime {
			continue
		}
		shader.mtime = mtime

		rel_path, schd_file, ok := build.build_project_shader(filesystem.location.src, shader.path)
		delete(rel_path)
		delete(schd_file)
		if !ok {
			common.print_warning("Shader %s failed to build, the game keeps the previous version", shader.path)
		}
	}
}

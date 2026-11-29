package build

import "../common"
import "../filesystem"
import "core:c"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"
import lua "../luajit"

NATIVE_TARGETS :: [?]Target{.Windows, .Macos, .Linux}

Native_Lib :: struct {
	name:  string,
	files: [Target][dynamic]string,
}

@(private = "package")
read_native_libs :: proc(L: ^lua.State, manifest: ^Manifest) {
	lua.pushnil(L)
	for lua.next(L, -2) != 0 {
		defer lua.pop(L, 1)

		if lua.type(L, -2) != .STRING {
			common.print_warning("manifest.lua: native entries must be name = \"src://...\" or name = { windows = ..., macos = ..., linux = ... }")
			continue
		}

		lib := Native_Lib {
			name = strings.clone(string(lua.tostring(L, -2))),
		}

		#partial switch lua.type(L, -1) {
		case .STRING:
			for target in NATIVE_TARGETS {
				append(&lib.files[target], strings.clone(string(lua.tostring(L, -1))))
			}
		case .TABLE:
			for target in NATIVE_TARGETS {
				lua.getfield(L, -1, strings.clone_to_cstring(TARGET_NAMES[target], context.temp_allocator))
				read_native_files(L, &lib.files[target], lib.name)
				lua.pop(L, 1)
			}
			lua.pushnil(L)
			for lua.next(L, -2) != 0 {
				if lua.type(L, -2) == .STRING {
					key := string(lua.tostring(L, -2))
					if key != "windows" && key != "macos" && key != "linux" {
						common.print_warning("manifest.lua: native.%s has an unknown target \"%s\" (use windows, macos or linux)", lib.name, key)
					}
				}
				lua.pop(L, 1)
			}
		case:
			common.print_warning("manifest.lua: native.%s must be a path or a table of paths per target", lib.name)
		}

		append(&manifest.natives, lib)
	}
}

@(private = "file")
read_native_files :: proc(L: ^lua.State, files: ^[dynamic]string, name: string) {
	#partial switch lua.type(L, -1) {
	case .NIL:
	case .STRING:
		append(files, strings.clone(string(lua.tostring(L, -1))))
	case .TABLE:
		count := int(lua.objlen(L, -1))
		for i in 1 ..= count {
			lua.rawgeti(L, -1, c.int(i))
			if lua.type(L, -1) == .STRING {
				append(files, strings.clone(string(lua.tostring(L, -1))))
			}
			lua.pop(L, 1)
		}
	case:
		common.print_warning("manifest.lua: native.%s targets must be a path or a list of paths", name)
	}
}

destroy_native_libs :: proc(manifest: ^Manifest) {
	for &lib in manifest.natives {
		delete(lib.name)
		for target in Target {
			for file in lib.files[target] {
				delete(file)
			}
			delete(lib.files[target])
		}
	}
	delete(manifest.natives)
}

is_native_file :: proc(manifest: ^Manifest, file: string) -> bool {
	for lib in manifest.natives {
		for target in NATIVE_TARGETS {
			for path in lib.files[target] {
				resolved := filesystem.get_path(path)
				defer delete(resolved)
				a, _ := filepath.clean(resolved, context.temp_allocator)
				b, _ := filepath.clean(file, context.temp_allocator)
				if strings.equal_fold(a, b) {
					return true
				}
			}
		}
	}
	return false
}

native_output_dir :: proc(output_dir: string, target: Target) -> string {
	if target == .Macos {
		path, _ := filepath.join({output_dir, fmt.tprintf("%s.app", filesystem.location.name), "Contents", "MacOS"}, context.temp_allocator)
		return path
	}
	return output_dir
}

copy_native_libs :: proc(manifest: ^Manifest, target: Target, output_dir: string) -> bool {
	if len(manifest.natives) == 0 {
		return true
	}

	if target == .Web {
		common.print_warning("Native libraries are skipped on the web, ffi.load(\"native://...\") fails there")
		return true
	}

	dest_dir := native_output_dir(output_dir, target)
	copied := make(map[string]string, context.temp_allocator)
	ok := true

	for lib in manifest.natives {
		files := lib.files[target]
		if len(files) == 0 {
			common.print_warning("Native library %s has no file for %s, ffi.load(\"native://%s\") will fail there", lib.name, TARGET_NAMES[target], lib.name)
			continue
		}

		for path in files {
			source := filesystem.get_path(path)
			defer delete(source)

			base := filepath.base(source)
			if strings.equal_fold(base, "steam_appid.txt") {
				common.print_warning("Skipping %s: steam_appid.txt is only for development and must not ship", path)
				continue
			}
			if previous, seen := copied[strings.to_lower(base, context.temp_allocator)]; seen {
				if previous != source {
					common.print_error("Native libraries %s and %s have the same file name, rename one of them", previous, source)
					ok = false
				}
				continue
			}

			data, read_err := os.read_entire_file_from_path(source, context.allocator)
			if read_err != nil {
				common.print_error("Native library %s (%s) was not found at %s", lib.name, TARGET_NAMES[target], source)
				ok = false
				continue
			}
			defer delete(data)

			dest, _ := filepath.join({dest_dir, base}, context.temp_allocator)
			if err := os.write_entire_file(dest, data); err != nil {
				common.print_error("Could not write %s: %v", dest, err)
				ok = false
				continue
			}
			copied[strings.clone(strings.to_lower(base, context.temp_allocator), context.temp_allocator)] = strings.clone(source, context.temp_allocator)
			common.print_info("  [native] %s -> %s", path, base)
		}
	}

	return ok
}

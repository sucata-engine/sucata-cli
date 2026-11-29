package build

import "../common"
import "../filesystem"
import "core:bytes"
import "core:crypto/hash"
import "core:encoding/endian"
import "core:encoding/hex"
import "core:encoding/json"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"
import "core:text/regex"
import "vendor:compress/lz4"
import lua "../luajit"

LUA_REQUIRE_REGEX :: `require\s*\(\s*["']([^"']+)["']\s*\)`
FILES_REGEX :: `["']((?:src|addon)://[^"']+)["']`

generate_assets :: proc(
	src_path: string,
	main_file: string,
	output_path: string,
	optimize: bool,
	manifest: ^Manifest,
	report: ^Build_Report,
	web: bool = false,
	target: Target = .Linux,
) -> string {
	files := make([dynamic]string)
	defer {
		for file in files {
			if file != main_file {
				delete(file)
			}
		}
		delete(files)
	}

	collect_paths(main_file, &files)

	manifest_path, _ := filepath.join({src_path, MANIFEST_FILE}, context.allocator)
	if os.exists(manifest_path) && !contains_file(manifest_path, &files) {
		append(&files, manifest_path)
	} else {
		delete(manifest_path)
	}

	if strings.has_prefix(manifest.icon, "src://") {
		icon_file := filesystem.get_path(manifest.icon)
		if os.exists(icon_file) && !contains_file(icon_file, &files) {
			append(&files, icon_file)
		} else {
			delete(icon_file)
		}
	}

	common.print_info("Packaging assets...")
	common.print_info("Found %d files to package. src: %s", len(files), src_path)
	if optimize {
		common.print_info("Optimize mode enabled: opaque images will be recompressed as JPEG")
	}

	L := lua.L_newstate()
	if L == nil {
		common.print_error("Failed to create Lua state")
		return ""
	}
	defer lua.close(L)

	lua.L_openlibs(L)

	entries := make([dynamic]common.Asset_Entry)
	defer {
		for entry in entries {
			delete(entry.path)
		}
		delete(entries)
	}

	payload: bytes.Buffer
	bytes.buffer_init_allocator(&payload, 0, 0, context.allocator)
	defer bytes.buffer_destroy(&payload)

	for file in files {
		if is_native_file(manifest, file) {
			continue
		}
		source_file := file
		shader_rel_path := ""
		shader_schd_file := ""
		if web && strings.has_suffix(file, ".glsl") {
			common.print_warning("  [web] %s skipped: custom shaders are not supported on the web yet", file)
			continue
		}
		if strings.has_suffix(file, ".glsl") {
			rel, schd, built := build_project_shader_for(src_path, file, target)
			if !built {
				delete(rel)
				delete(schd)
				continue
			}
			shader_rel_path = rel
			shader_schd_file = schd
			source_file = schd
		}
		defer if shader_schd_file != "" {
			delete(shader_schd_file)
		}

		data, read_err := os.read_entire_file_from_path(source_file, context.allocator)
		defer delete(data)

		if read_err != nil {
			common.print_warning("File %s was not found!", file)
			continue
		}

		rel_path: string
		if addon_path, is_addon := filesystem.addon_archive_path(file); is_addon {
			rel_path = addon_path
		} else {
			rel_err: filepath.Relative_Error
			rel_path, rel_err = filepath.rel(src_path, file)
			if rel_err != nil {
				delete(rel_path)
				rel_path = strings.clone(file)
			}
		}
		if main_file == file {
			delete(rel_path)
			rel_path = strings.clone("main.lua")
		}

		normalized_path, was_allocated := strings.replace_all(rel_path, "\\", "/")
		if was_allocated {
			delete(rel_path)
			rel_path = normalized_path
		}

		if shader_rel_path != "" {
			delete(rel_path)
			rel_path = shader_rel_path
		}

		entry := common.Asset_Entry {
			path = rel_path,
		}

		final_data := data
		owned: [dynamic]byte
		owned_image: []byte
		defer delete(owned)
		defer delete(owned_image)

		if web && strings.has_suffix(file, ".lua") {
			report.web_warnings += scan_web_compat(rel_path, string(data))
		} else if strings.has_suffix(file, ".lua") {
			bc, compiled := compile_lua_to_bytecode(L, data, rel_path)
			if compiled {
				owned = bc
				final_data = owned[:]
				common.print_info("  [lua] %s -> bytecode (%d bytes)", rel_path, len(bc))
			} else {
				common.print_warning("  [lua] %s compile failed, using source", rel_path)
			}
		} else if is_image_file(rel_path) {
			asset_path := strings.concatenate({"src://", rel_path}, context.temp_allocator)
			settings := resolve_texture_settings(manifest, asset_path)
			processed, allocated, image_report, is_image := process_image(
				rel_path,
				data,
				settings,
				optimize,
			)
			if allocated {
				owned_image = processed
				final_data = processed
				if image_report.resized {
					common.print_info(
						"  [image] %s %dx%d -> %dx%d (%s)",
						rel_path,
						image_report.src_w,
						image_report.src_h,
						image_report.out_w,
						image_report.out_h,
						settings.filter == .Nearest ? "nearest" : "smooth",
					)
				} else {
					common.print_info(
						"  [image] %s -> jpg (%d bytes -> %d bytes)",
						rel_path,
						image_report.bytes_before,
						image_report.bytes_after,
					)
				}
			}
			if is_image {
				entry.width = image_report.src_w
				entry.height = image_report.src_h
				image_report.path = strings.clone(rel_path)
				append(&report.images, image_report)
			}
		}

		entry.raw_size = len(final_data)
		entry.offset = bytes.buffer_length(&payload)

		stored := final_data
		compressed_buf: []byte
		defer delete(compressed_buf)

		if len(final_data) > 0 {
			bound := lz4.compressBound(i32(len(final_data)))
			compressed_buf = make([]byte, bound)
			compressed_size := lz4.compress_default(
				raw_data(final_data),
				raw_data(compressed_buf),
				i32(len(final_data)),
				bound,
			)
			if compressed_size > 0 &&
			   int(compressed_size) + int(compressed_size) / 20 < len(final_data) {
				stored = compressed_buf[:compressed_size]
				entry.compressed = true
			}
		}

		entry.size = len(stored)
		bytes.buffer_write(&payload, stored)
		append(&entries, entry)

		report.asset_count += 1
		report.source_bytes += len(data)
		report.raw_bytes += len(final_data)
		if entry.compressed {
			report.stored_lz4 += 1
		} else {
			report.stored_raw += 1
		}
	}

	output_file_path, _ := filepath.join({output_path, DEFAULT_ASSETS_PATH}, context.allocator)
	defer delete(output_file_path)

	json_data, json_err := json.marshal(entries[:])
	defer delete(json_data)
	if json_err != nil {
		common.print_error("Failed to encode asset header: %v", json_err)
		return ""
	}

	archive: bytes.Buffer
	bytes.buffer_init_allocator(&archive, 0, 0, context.allocator)
	defer bytes.buffer_destroy(&archive)

	version_bytes: [4]byte
	endian.put_u32(version_bytes[:], .Little, common.ASSETS_VERSION)
	header_size_bytes: [8]byte
	endian.put_u64(header_size_bytes[:], .Little, u64(len(json_data)))

	bytes.buffer_write_string(&archive, common.ASSETS_MAGIC)
	bytes.buffer_write(&archive, version_bytes[:])
	bytes.buffer_write(&archive, header_size_bytes[:])
	bytes.buffer_write(&archive, json_data)
	bytes.buffer_write(&archive, bytes.buffer_to_bytes(&payload))

	if write_err := os.write_entire_file(output_file_path, bytes.buffer_to_bytes(&archive));
	   write_err != nil {
		common.print_error("Failed to write %s: %v", output_file_path, write_err)
		return ""
	}

	report.packed_bytes = bytes.buffer_length(&archive)

	return get_assets_hash(output_file_path)
}

get_assets_hash :: proc(assets_path: string) -> string {
	file_data, _ := os.read_entire_file_from_path(assets_path, context.allocator)
	defer delete(file_data)

	hash_bytes: [32]byte
	hash.hash(hash.Algorithm.SHA256, file_data, hash_bytes[:])

	hash_string := hex.encode(hash_bytes[:])
	hash_bytes = {}

	return string(hash_string)
}

lua_path_to_dir_path :: proc(req: string) -> string {
	base_dir := filesystem.location.src
	path, ok := strings.replace_all(req, ".", "/")
	defer {
		if path != req {
			delete(path)
		}
	}

	init_lua := fmt.aprintf("%s/%s/init.lua", base_dir, path)
	if os.exists(init_lua) {
		return init_lua
	}
	delete(init_lua)

	file_lua := fmt.aprintf("%s/%s.lua", base_dir, path)
	if os.exists(file_lua) {
		return file_lua
	}

	addon, _, rest := strings.partition(path, "/")
	if dir, ok := filesystem.location.addons[addon]; ok {
		candidates := [3]string {
			rest != "" ? fmt.tprintf("%s/%s.lua", dir, rest) : "",
			rest != "" ? fmt.tprintf("%s/%s/init.lua", dir, rest) : fmt.tprintf("%s/init.lua", dir),
			rest == "" ? fmt.tprintf("%s/%s.lua", dir, addon) : "",
		}
		for candidate in candidates {
			if candidate != "" && os.exists(candidate) {
				delete(file_lua)
				return strings.clone(candidate)
			}
		}
	}

	return file_lua
}

contains_file :: proc(path: string, files: ^[dynamic]string) -> bool {
	for file in files {
		if strings.equal_fold(path, file) {
			return true
		}
	}
	return false
}

collect_paths :: proc(file_path: string, files: ^[dynamic]string) -> os.Error {
	file_content, read_err := os.read_entire_file_from_path(file_path, context.allocator)
	defer delete(file_content)
	if read_err != nil {
		return nil
	}

	if !contains_file(file_path, files) {
		append(files, file_path)
	}

	content := string(file_content)

	interator_files, err := regex.create_iterator(content, FILES_REGEX)
	defer regex.destroy_iterator(interator_files)
	if err == nil {
		for match in regex.match_iterator(&interator_files) {
			match_path := filesystem.get_path(match.groups[1])
			if !contains_file(match_path, files) {
				append(files, match_path)
			} else {
				delete(match_path)
			}
		}
	}

	interator_lua, err_lua := regex.create_iterator(content, LUA_REQUIRE_REGEX)
	defer regex.destroy_iterator(interator_lua)
	if err_lua == nil {
		for match in regex.match_iterator(&interator_lua) {
			match_path := lua_path_to_dir_path(match.groups[1])
			if contains_file(match_path, files) {
				delete(match_path)
				continue
			}
			err_collect_paths := collect_paths(match_path, files)
			if err_collect_paths != nil {
				return err_collect_paths
			}
		}
	}

	return nil
}

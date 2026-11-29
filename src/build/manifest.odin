package build

import "../common"
import "core:c"
import "core:os"
import "core:path/filepath"
import "core:slice"
import "core:strings"
import lua "../luajit"

MANIFEST_FILE :: "manifest.lua"

Texture_Filter :: enum {
	Smooth,
	Nearest,
}

Texture_Rule :: struct {
	pattern:    string,
	max_size:   int,
	has_max:    bool,
	filter:     Texture_Filter,
	has_filter: bool,
}

Texture_Settings :: struct {
	max_size: int,
	filter:   Texture_Filter,
}

Addon_Ref :: struct {
	name: string,
	spec: string,
}

Manifest :: struct {
	found:    bool,
	name:     string,
	icon:     string,
	version:  string,
	textures: [dynamic]Texture_Rule,
	addons:   [dynamic]Addon_Ref,
	natives:  [dynamic]Native_Lib,
}

load_manifest :: proc(src_path: string) -> (manifest: Manifest) {
	path, _ := filepath.join({src_path, MANIFEST_FILE}, context.allocator)
	defer delete(path)

	data, read_err := os.read_entire_file_from_path(path, context.allocator)
	if read_err != nil {
		return
	}
	defer delete(data)

	L := lua.L_newstate()
	if L == nil {
		common.print_error("manifest.lua: failed to create Lua state")
		return
	}
	defer lua.close(L)

	if lua.L_loadbuffer(L, raw_data(data), c.size_t(len(data)), "@manifest.lua") != .OK {
		common.print_error("manifest.lua: %s", lua.tostring(L, -1))
		return
	}

	lua.newtable(L)
	lua.setfenv(L, -2)

	if lua.pcall(L, 0, 1, 0) != 0 {
		common.print_error("manifest.lua: %s", lua.tostring(L, -1))
		return
	}

	if !lua.istable(L, -1) {
		common.print_error("manifest.lua must return a table")
		return
	}

	manifest.found = true
	manifest.name = table_string(L, -1, "name")
	manifest.icon = table_string(L, -1, "icon")
	manifest.version = table_string(L, -1, "version")

	lua.getfield(L, -1, "addons")
	if lua.istable(L, -1) {
		read_addons(L, &manifest)
	}
	lua.pop(L, 1)

	lua.getfield(L, -1, "native")
	if lua.istable(L, -1) {
		read_native_libs(L, &manifest)
	}
	lua.pop(L, 1)

	lua.getfield(L, -1, "assets")
	if lua.istable(L, -1) {
		lua.getfield(L, -1, "textures")
		if lua.istable(L, -1) {
			read_texture_rules(L, &manifest)
		}
		lua.pop(L, 1)
	}
	lua.pop(L, 1)

	return
}

destroy_manifest :: proc(manifest: ^Manifest) {
	delete(manifest.name)
	delete(manifest.icon)
	for rule in manifest.textures {
		delete(rule.pattern)
	}
	delete(manifest.textures)
	delete(manifest.version)
	for addon in manifest.addons {
		delete(addon.name)
		delete(addon.spec)
	}
	delete(manifest.addons)
	destroy_native_libs(manifest)
	manifest^ = {}
}

@(private = "file")
table_string :: proc(L: ^lua.State, idx: c.int, key: cstring) -> string {
	lua.getfield(L, idx, key)
	defer lua.pop(L, 1)
	if lua.type(L, -1) != .STRING {
		return ""
	}
	return strings.clone(string(lua.tostring(L, -1)))
}

@(private = "file")
read_addons :: proc(L: ^lua.State, manifest: ^Manifest) {
	lua.pushnil(L)
	for lua.next(L, -2) != 0 {
		defer lua.pop(L, 1)

		if lua.type(L, -2) != .STRING || lua.type(L, -1) != .STRING {
			common.print_warning("manifest.lua: addons entries must be name = \"source\"")
			continue
		}

		append(
			&manifest.addons,
			Addon_Ref {
				name = strings.clone(string(lua.tostring(L, -2))),
				spec = strings.clone(string(lua.tostring(L, -1))),
			},
		)
	}

	slice.sort_by(manifest.addons[:], proc(a, b: Addon_Ref) -> bool {
		return a.name < b.name
	})
}

@(private = "file")
read_texture_rules :: proc(L: ^lua.State, manifest: ^Manifest) {
	lua.pushnil(L)
	for lua.next(L, -2) != 0 {
		defer lua.pop(L, 1)

		if lua.type(L, -2) != .STRING || !lua.istable(L, -1) {
			common.print_warning("manifest.lua: assets.textures entries must be \"pattern\" = { ... }")
			continue
		}

		rule := Texture_Rule {
			pattern = normalize_pattern(string(lua.tostring(L, -2))),
		}

		lua.getfield(L, -1, "max_size")
		if lua.type(L, -1) == .NUMBER {
			rule.max_size = int(lua.tonumber(L, -1))
			rule.has_max = true
		}
		lua.pop(L, 1)

		lua.getfield(L, -1, "filter")
		if lua.type(L, -1) == .STRING {
			switch string(lua.tostring(L, -1)) {
			case "nearest":
				rule.filter = .Nearest
				rule.has_filter = true
			case "smooth", "linear":
				rule.filter = .Smooth
				rule.has_filter = true
			case:
				common.print_warning(
					"manifest.lua: unknown filter \"%s\" in %s (use \"nearest\" or \"smooth\")",
					lua.tostring(L, -1),
					rule.pattern,
				)
			}
		}
		lua.pop(L, 1)

		append(&manifest.textures, rule)
	}
}

@(private = "file")
normalize_pattern :: proc(pattern: string) -> string {
	if pattern == "default" || strings.has_prefix(pattern, "src://") {
		return strings.clone(pattern)
	}
	return strings.concatenate({"src://", strings.trim_prefix(pattern, "/")})
}

resolve_texture_settings :: proc(manifest: ^Manifest, asset_path: string) -> Texture_Settings {
	settings := Texture_Settings {
		filter = .Smooth,
	}

	Match :: struct {
		priority: int,
		rule:     ^Texture_Rule,
	}

	matches := make([dynamic]Match, context.temp_allocator)
	for &rule in manifest.textures {
		if rule.pattern == "default" {
			append(&matches, Match{0, &rule})
		} else if strings.equal_fold(rule.pattern, asset_path) {
			append(&matches, Match{max(int), &rule})
		} else if glob_match(rule.pattern, asset_path) {
			append(&matches, Match{1 + len(rule.pattern), &rule})
		}
	}

	slice.sort_by(matches[:], proc(a, b: Match) -> bool {
		return a.priority < b.priority
	})

	for m in matches {
		if m.rule.has_max {
			settings.max_size = m.rule.max_size
		}
		if m.rule.has_filter {
			settings.filter = m.rule.filter
		}
	}

	return settings
}

glob_match :: proc(pattern: string, name: string) -> bool {
	if len(pattern) == 0 {
		return len(name) == 0
	}

	if strings.has_prefix(pattern, "**") {
		rest := strings.trim_left(pattern[2:], "/")
		for i := 0; i <= len(name); i += 1 {
			if glob_match(rest, name[i:]) {
				return true
			}
		}
		return false
	}

	switch pattern[0] {
	case '*':
		for i := 0; i <= len(name); i += 1 {
			if glob_match(pattern[1:], name[i:]) {
				return true
			}
			if i < len(name) && name[i] == '/' {
				break
			}
		}
		return false
	case '?':
		return len(name) > 0 && name[0] != '/' && glob_match(pattern[1:], name[1:])
	}

	if len(name) == 0 {
		return false
	}

	a := pattern[0]
	b := name[0]
	if a >= 'A' && a <= 'Z' do a += 32
	if b >= 'A' && b <= 'Z' do b += 32
	return a == b && glob_match(pattern[1:], name[1:])
}

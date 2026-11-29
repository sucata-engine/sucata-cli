package filesystem

import "core:fmt"
import "core:strings"

location := PathLocation{}

PathLocation :: struct {
	file:   string,
	src:    string,
	data:   string,
	build:  string,
	name:   string,
	system: string,
	addons: map[string]string,
}

ADDON_SCHEME :: "addon://"
ADDON_ARCHIVE_PREFIX :: "@addons/"

get_path :: proc(location_path: string) -> string {
	if strings.has_prefix(location_path, "src:/") {
		return fmt.aprintf("%s/%s", location.src, strings.trim_prefix(location_path, "src://"))
	}

	if strings.has_prefix(location_path, "data:/") {
		return fmt.aprintf("%s/%s", location.data, strings.trim_prefix(location_path, "data://"))
	}

	if strings.has_prefix(location_path, "build:/") {
		return fmt.aprintf("%s/%s", location.build, strings.trim_prefix(location_path, "build://"))
	}

	if strings.has_prefix(location_path, ADDON_SCHEME) {
		rest := location_path[len(ADDON_SCHEME):]
		name, _, file := strings.partition(rest, "/")
		if dir, ok := location.addons[name]; ok {
			return fmt.aprintf("%s/%s", dir, file)
		}
	}

	return strings.clone(location_path)
}

set_addons :: proc(addons: map[string]string) {
	clear_addons()
	for name, dir in addons {
		location.addons[strings.clone(name)] = strings.clone(dir)
	}
}

clear_addons :: proc() {
	for name, dir in location.addons {
		delete(name)
		delete(dir)
	}
	clear(&location.addons)
}

addon_archive_path :: proc(file: string) -> (archive_path: string, ok: bool) {
	normalized, allocated := strings.replace_all(file, "\\", "/", context.temp_allocator)
	_ = allocated
	for name, dir in location.addons {
		base, _ := strings.replace_all(dir, "\\", "/", context.temp_allocator)
		base = strings.trim_right(base, "/")
		if strings.has_prefix(normalized, base) && len(normalized) > len(base) && normalized[len(base)] == '/' {
			return strings.concatenate({ADDON_ARCHIVE_PREFIX, name, normalized[len(base):]}), true
		}
	}
	return "", false
}

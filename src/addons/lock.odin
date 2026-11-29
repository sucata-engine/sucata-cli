package addons

import "../common"
import "core:encoding/json"
import "core:os"
import "core:path/filepath"
import "core:slice"
import "core:strings"

LOCK_FILE :: "sucata.lock"
LOCK_VERSION :: 1

Lock_Entry :: struct {
	source: string,
	url:    string,
	ref:    string,
	commit: string,
	path:   string,
}

Lock_File :: struct {
	version: int,
	addons:  map[string]Lock_Entry,
}

read_lock :: proc(project: string) -> (lock: Lock_File) {
	path, _ := filepath.join({project, LOCK_FILE}, context.temp_allocator)
	data, err := os.read_entire_file_from_path(path, context.temp_allocator)
	if err != nil {
		return
	}
	if json.unmarshal(data, &lock, allocator = context.temp_allocator) != nil {
		common.print_warning("%s is not valid JSON, it will be rewritten", LOCK_FILE)
		lock = {}
	}
	return
}

write_lock :: proc(project: string, resolved: []Resolved) -> bool {
	path, _ := filepath.join({project, LOCK_FILE}, context.temp_allocator)

	sorted := slice.clone(resolved, context.temp_allocator)
	slice.sort_by(sorted, proc(a, b: Resolved) -> bool {
		return a.name < b.name
	})

	b := strings.builder_make(context.temp_allocator)
	strings.write_string(&b, "{\n  \"version\": 1,\n  \"addons\": {")
	for addon, i in sorted {
		strings.write_string(&b, i == 0 ? "\n" : ",\n")
		strings.write_string(&b, "    ")
		write_json_string(&b, addon.name)
		strings.write_string(&b, ": {")
		fields := [?][2]string {
			{"source", addon.source},
			{"url", addon.url},
			{"ref", addon.ref},
			{"commit", addon.commit},
			{"path", addon.kind == .Local ? addon.local_path : ""},
		}
		first := true
		for field in fields {
			if field[1] == "" {
				continue
			}
			strings.write_string(&b, first ? "\n      " : ",\n      ")
			first = false
			write_json_string(&b, field[0])
			strings.write_string(&b, ": ")
			write_json_string(&b, field[1])
		}
		strings.write_string(&b, "\n    }")
	}
	strings.write_string(&b, len(sorted) > 0 ? "\n  }\n}\n" : "}\n}\n")

	if current, read_err := os.read_entire_file_from_path(path, context.temp_allocator); read_err == nil && string(current) == strings.to_string(b) {
		return true
	}
	if err := os.write_entire_file(path, transmute([]byte)strings.to_string(b)); err != nil {
		common.print_error("Could not write %s: %v", path, err)
		return false
	}
	return true
}

@(private = "file")
write_json_string :: proc(b: ^strings.Builder, value: string) {
	encoded, err := json.marshal(value, allocator = context.temp_allocator)
	if err != nil {
		strings.write_string(b, "\"\"")
		return
	}
	strings.write_string(b, string(encoded))
}

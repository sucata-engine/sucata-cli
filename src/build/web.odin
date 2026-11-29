package build

import "../common"
import "core:os"
import "core:path/filepath"
import "core:strings"
import "core:text/regex"

WEB_DIR :: "web"

@(private = "file")
WEB_JS :: #load("../../web/dist/sucata.js")
@(private = "file")
WEB_WASM :: #load("../../web/dist/sucata.wasm")
@(private = "file")
WEB_HTML :: #load("../../web/dist/index.html", string)

@(private = "file")
Web_Check :: struct {
	pattern: string,
	message: string,
}

@(private = "file")
WEB_CHECKS := [?]Web_Check {
	{`require\s*\(?\s*["']ffi["']`, "LuaJIT FFI is not available on the web"},
	{`(^|[^a-zA-Z0-9_.])jit\.`, "the jit module does not exist on the web (Lua 5.4)"},
	{`sucata\.ui\.`, "sucata.ui is not supported on the web yet"},
	{`sucata\.system\.`, "sucata.system is not available on the web"},
	{`load_shader|add_post_processing|set_post_processing_args`, "custom shaders and post-processing are not supported on the web yet"},
	{`open_dialog`, "file dialogs are not available on the web"},
	{`(^|[^a-zA-Z0-9_.])(setfenv|getfenv)[^a-zA-Z0-9_]`, "setfenv/getfenv only work on functions on the web (Lua 5.4)"},
}

scan_web_compat :: proc(rel_path: string, source: string) -> int {
	found := 0

	for check in WEB_CHECKS {
		pattern, err := regex.create(check.pattern)
		if err != nil {
			continue
		}
		defer regex.destroy_regex(pattern)

		line_number := 0
		rest := source
		for line in strings.split_lines_iterator(&rest) {
			line_number += 1
			code := line
			if comment := strings.index(code, "--"); comment >= 0 {
				code = code[:comment]
			}
			capture, matched := regex.match(pattern, code)
			regex.destroy_capture(capture)
			if !matched {
				continue
			}
			common.print_warning("  [web] %s:%d: %s", rel_path, line_number, check.message)
			found += 1
		}
	}

	return found
}

@(private = "file")
html_escape :: proc(value: string) -> string {
	escaped, _ := strings.replace_all(value, "&", "&amp;", context.temp_allocator)
	escaped, _ = strings.replace_all(escaped, "<", "&lt;", context.temp_allocator)
	escaped, _ = strings.replace_all(escaped, ">", "&gt;", context.temp_allocator)
	escaped, _ = strings.replace_all(escaped, "\"", "&quot;", context.temp_allocator)
	return escaped
}

write_web_runtime :: proc(output_dir: string, title: string, name: string) -> bool {
	html, _ := strings.replace_all(WEB_HTML, "{{TITLE}}", html_escape(title), context.temp_allocator)
	html, _ = strings.replace_all(html, "{{NAME}}", html_escape(name), context.temp_allocator)

	files := [?]struct {
		name: string,
		data: []byte,
	} {
		{"index.html", transmute([]byte)html},
		{"sucata.js", WEB_JS},
		{"sucata.wasm", WEB_WASM},
	}

	for file in files {
		path, _ := filepath.join({output_dir, file.name}, context.temp_allocator)
		if err := os.write_entire_file(path, file.data); err != nil {
			common.print_error("Failed to write %s: %v", path, err)
			return false
		}
	}
	return true
}

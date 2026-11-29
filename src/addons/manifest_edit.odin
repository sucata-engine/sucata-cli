package addons

import build "../build"
import "../common"
import "core:os"
import "core:path/filepath"
import "core:strings"

@(private = "file")
Block :: struct {
	found:      bool,
	open:       int,
	close:      int,
	line_start: int,
}

set_manifest_addon :: proc(project, name, spec: string) -> bool {
	path, text, ok := read_manifest_text(project)
	if !ok {
		return false
	}

	entry := strings.concatenate({lua_key(name), " = ", lua_string(spec), ","}, context.temp_allocator)
	block := find_addons_block(text)

	if !block.found {
		close := last_closing_brace(text)
		if close < 0 {
			common.print_error("%s must return a table to add addons", build.MANIFEST_FILE)
			return false
		}
		before := strings.trim_right_space(text[:close])
		separator := ""
		if len(before) > 0 && before[len(before) - 1] != ',' && before[len(before) - 1] != '{' {
			separator = ","
		}
		updated := strings.concatenate(
			{before, separator, "\n  addons = {\n    ", entry, "\n  },\n", text[close:]},
			context.temp_allocator,
		)
		return write_manifest_text(path, updated)
	}

	inner_start := block.open + 1
	inner := text[inner_start:block.close]
	if start, end, has := find_entry(inner, name); has {
		updated := strings.concatenate(
			{text[:inner_start + start], entry, text[inner_start + end:]},
			context.temp_allocator,
		)
		return write_manifest_text(path, updated)
	}

	indent := entry_indent(text, block)
	trimmed := strings.trim_right_space(inner)
	separator := ""
	if len(strings.trim_space(trimmed)) > 0 && trimmed[len(trimmed) - 1] != ',' {
		separator = ","
	}
	closing_indent := indent[:max(0, len(indent) - 2)]
	updated := strings.concatenate(
		{text[:inner_start], trimmed, separator, "\n", indent, entry, "\n", closing_indent, text[block.close:]},
		context.temp_allocator,
	)
	return write_manifest_text(path, updated)
}

remove_manifest_addon :: proc(project, name: string) -> (removed: bool, ok: bool) {
	path, text, read_ok := read_manifest_text(project)
	if !read_ok {
		return false, false
	}
	block := find_addons_block(text)
	if !block.found {
		return false, true
	}
	inner_start := block.open + 1
	inner := text[inner_start:block.close]
	start, end, has := find_entry(inner, name)
	if !has {
		return false, true
	}

	line_start := start
	for line_start > 0 && (inner[line_start - 1] == ' ' || inner[line_start - 1] == '\t') {
		line_start -= 1
	}
	line_end := end
	for line_end < len(inner) && (inner[line_end] == ' ' || inner[line_end] == '\t') {
		line_end += 1
	}
	if line_start > 0 && inner[line_start - 1] == '\n' && line_end < len(inner) && inner[line_end] == '\n' {
		line_start -= 1
	}

	updated := strings.concatenate(
		{text[:inner_start + line_start], text[inner_start + line_end:]},
		context.temp_allocator,
	)
	return true, write_manifest_text(path, updated)
}

@(private = "file")
read_manifest_text :: proc(project: string) -> (path: string, text: string, ok: bool) {
	path, _ = filepath.join({project, build.MANIFEST_FILE}, context.temp_allocator)
	data, err := os.read_entire_file_from_path(path, context.temp_allocator)
	if err != nil {
		common.print_error("No %s in %s, create one with sucata init", build.MANIFEST_FILE, project)
		return path, "", false
	}
	return path, string(data), true
}

@(private = "file")
write_manifest_text :: proc(path, text: string) -> bool {
	if err := os.write_entire_file(path, transmute([]byte)text); err != nil {
		common.print_error("Could not write %s: %v", path, err)
		return false
	}
	return true
}

@(private = "file")
lua_key :: proc(name: string) -> string {
	for c in name {
		if c == '-' {
			return strings.concatenate({"[", lua_string(name), "]"}, context.temp_allocator)
		}
	}
	return name
}

@(private = "file")
lua_string :: proc(value: string) -> string {
	escaped, _ := strings.replace_all(value, "\\", "\\\\", context.temp_allocator)
	escaped, _ = strings.replace_all(escaped, "\"", "\\\"", context.temp_allocator)
	return strings.concatenate({"\"", escaped, "\""}, context.temp_allocator)
}

@(private = "file")
is_ident :: proc(c: u8) -> bool {
	return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '_'
}

@(private = "file")
skip_space :: proc(text: string, i: int) -> int {
	j := i
	for j < len(text) && (text[j] == ' ' || text[j] == '\t' || text[j] == '\n' || text[j] == '\r') {
		j += 1
	}
	return j
}

@(private = "file")
skip_string :: proc(text: string, i: int) -> int {
	quote := text[i]
	j := i + 1
	for j < len(text) {
		if text[j] == '\\' {
			j += 2
			continue
		}
		if text[j] == quote || text[j] == '\n' {
			return j + 1
		}
		j += 1
	}
	return j
}

@(private = "file")
skip_comment :: proc(text: string, i: int) -> int {
	j := i + 2
	if strings.has_prefix(text[j:], "[[") {
		if end := strings.index(text[j:], "]]"); end >= 0 {
			return j + end + 2
		}
		return len(text)
	}
	for j < len(text) && text[j] != '\n' {
		j += 1
	}
	return j
}

@(private = "file")
find_addons_block :: proc(text: string) -> Block {
	depth := 0
	i := 0
	for i < len(text) {
		c := text[i]
		switch {
		case c == '"' || c == '\'':
			i = skip_string(text, i)
			continue
		case c == '-' && i + 1 < len(text) && text[i + 1] == '-':
			i = skip_comment(text, i)
			continue
		case c == '{':
			depth += 1
		case c == '}':
			depth -= 1
		case depth == 1 && strings.has_prefix(text[i:], "addons") && (i == 0 || !is_ident(text[i - 1])):
			j := i + len("addons")
			if j < len(text) && is_ident(text[j]) {
				break
			}
			j = skip_space(text, j)
			if j >= len(text) || text[j] != '=' {
				break
			}
			j = skip_space(text, j + 1)
			if j >= len(text) || text[j] != '{' {
				break
			}
			close := matching_brace(text, j)
			if close < 0 {
				return {}
			}
			line_start := i
			for line_start > 0 && text[line_start - 1] != '\n' {
				line_start -= 1
			}
			return Block{found = true, open = j, close = close, line_start = line_start}
		}
		i += 1
	}
	return {}
}

@(private = "file")
matching_brace :: proc(text: string, open: int) -> int {
	depth := 0
	i := open
	for i < len(text) {
		c := text[i]
		switch {
		case c == '"' || c == '\'':
			i = skip_string(text, i)
			continue
		case c == '-' && i + 1 < len(text) && text[i + 1] == '-':
			i = skip_comment(text, i)
			continue
		case c == '{':
			depth += 1
		case c == '}':
			depth -= 1
			if depth == 0 {
				return i
			}
		}
		i += 1
	}
	return -1
}

@(private = "file")
last_closing_brace :: proc(text: string) -> int {
	i := 0
	last := -1
	for i < len(text) {
		c := text[i]
		switch {
		case c == '"' || c == '\'':
			i = skip_string(text, i)
			continue
		case c == '-' && i + 1 < len(text) && text[i + 1] == '-':
			i = skip_comment(text, i)
			continue
		case c == '}':
			last = i
		}
		i += 1
	}
	return last
}

@(private = "file")
find_entry :: proc(inner: string, name: string) -> (start: int, end: int, found: bool) {
	keys := [?]string {
		name,
		strings.concatenate({"[\"", name, "\"]"}, context.temp_allocator),
		strings.concatenate({"['", name, "']"}, context.temp_allocator),
	}
	depth := 0
	i := 0
	for i < len(inner) {
		c := inner[i]
		switch {
		case c == '"' || c == '\'':
			i = skip_string(inner, i)
			continue
		case c == '-' && i + 1 < len(inner) && inner[i + 1] == '-':
			i = skip_comment(inner, i)
			continue
		case c == '{':
			depth += 1
		case c == '}':
			depth -= 1
		case depth == 0 && (i == 0 || !is_ident(inner[i - 1])):
			for key in keys {
				if !strings.has_prefix(inner[i:], key) {
					continue
				}
				j := i + len(key)
				if key == name && j < len(inner) && is_ident(inner[j]) {
					continue
				}
				j = skip_space(inner, j)
				if j >= len(inner) || inner[j] != '=' {
					continue
				}
				j = skip_space(inner, j + 1)
				if j < len(inner) && (inner[j] == '"' || inner[j] == '\'') {
					j = skip_string(inner, j)
				}
				for j < len(inner) && (inner[j] == ' ' || inner[j] == '\t') {
					j += 1
				}
				if j < len(inner) && inner[j] == ',' {
					j += 1
				}
				return i, j, true
			}
		}
		i += 1
	}
	return 0, 0, false
}

@(private = "file")
entry_indent :: proc(text: string, block: Block) -> string {
	base := 0
	for base < len(text) - block.line_start && (text[block.line_start + base] == ' ' || text[block.line_start + base] == '\t') {
		base += 1
	}
	return strings.concatenate({text[block.line_start:block.line_start + base], "  "}, context.temp_allocator)
}

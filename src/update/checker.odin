package update

import "base:runtime"
import "core:c"
import "core:strings"
import curl "vendor:curl"

VERSION_URL :: "https://raw.githubusercontent.com/sucata-engine/sucata-engine/refs/heads/main/VERSION"

@(private = "file")
write_body :: proc "c" (buffer: [^]byte, size: c.size_t, nitems: c.size_t, user: rawptr) -> c.size_t {
	context = runtime.default_context()
	body := cast(^strings.Builder)user
	n := int(size * nitems)
	strings.write_bytes(body, buffer[:n])
	return c.size_t(n)
}

http_get :: proc(url: string, timeout_seconds := 10, allocator := context.allocator) -> (body: string, ok: bool) {
	handle := curl.easy_init()
	if handle == nil {
		return "", false
	}
	defer curl.easy_cleanup(handle)

	builder := strings.builder_make(allocator)

	url_cstr := strings.clone_to_cstring(url, context.temp_allocator)
	curl.easy_setopt(handle, .URL, url_cstr)
	curl.easy_setopt(handle, .FOLLOWLOCATION, c.long(1))
	curl.easy_setopt(handle, .FAILONERROR, c.long(1))
	curl.easy_setopt(handle, .NOSIGNAL, c.long(1))
	curl.easy_setopt(handle, .CONNECTTIMEOUT, c.long(5))
	curl.easy_setopt(handle, .TIMEOUT, c.long(timeout_seconds))
	curl.easy_setopt(handle, .USERAGENT, cstring("sucata-cli"))
	curl.easy_setopt(handle, .WRITEFUNCTION, write_body)
	curl.easy_setopt(handle, .WRITEDATA, &builder)

	if curl.easy_perform(handle) != .E_OK {
		strings.builder_destroy(&builder)
		return "", false
	}

	return strings.to_string(builder), true
}

http_download :: proc(url: string, allocator := context.allocator) -> (body: string, ok: bool) {
	return http_get(url, 600, allocator)
}

get_last_version :: proc() -> (string, bool) {
	body, ok := http_get(VERSION_URL)
	if !ok {
		return strings.clone(""), true
	}
	defer delete(body)

	return strings.clone(strings.trim_space(body)), false
}

check_version :: proc(current_version: string) -> bool {
	last_version, err := get_last_version()
	defer delete(last_version)

	if err {
		return false
	}

	return !strings.equal_fold(current_version, last_version)
}

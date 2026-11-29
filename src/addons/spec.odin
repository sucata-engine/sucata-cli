package addons

import "core:strconv"
import "core:strings"

Source_Kind :: enum {
	Registry,
	Git,
	Local,
}

Spec :: struct {
	kind:  Source_Kind,
	url:   string,
	ref:   string,
	path:  string,
	range: string,
}

parse_spec :: proc(spec: string) -> (result: Spec, ok: bool) {
	value := strings.trim_space(spec)
	if value == "" {
		return {}, false
	}

	if strings.has_prefix(value, "file:") && !strings.has_prefix(value, "file://") {
		return Spec{kind = .Local, path = value[len("file:"):]}, true
	}

	if strings.has_prefix(value, "/") || strings.has_prefix(value, "./") || strings.has_prefix(value, "../") || (len(value) > 2 && value[1] == ':' && (value[2] == '\\' || value[2] == '/')) {
		return Spec{kind = .Local, path = value}, true
	}

	if strings.has_prefix(value, "github:") || strings.has_prefix(value, "gitlab:") || strings.has_prefix(value, "codeberg:") {
		host, _, rest := strings.partition(value, ":")
		repo, _, ref := strings.partition(rest, "#")
		if repo == "" {
			return {}, false
		}
		domain := host == "github" ? "github.com" : host == "gitlab" ? "gitlab.com" : "codeberg.org"
		result = Spec {
			kind = .Git,
			url  = strings.concatenate({"https://", domain, "/", strings.trim_suffix(repo, ".git"), ".git"}, context.temp_allocator),
		}
		set_git_ref(&result, ref)
		return result, true
	}

	if strings.has_prefix(value, "git+") || is_git_url(value) {
		url, _, ref := strings.partition(strings.trim_prefix(value, "git+"), "#")
		if url == "" {
			return {}, false
		}
		result = Spec{kind = .Git, url = url}
		set_git_ref(&result, ref)
		return result, true
	}

	return Spec{kind = .Registry, range = value}, true
}

@(private = "file")
set_git_ref :: proc(spec: ^Spec, ref: string) {
	if ref == "" {
		spec.range = "*"
	} else if is_range(ref) {
		spec.range = ref
	} else {
		spec.ref = ref
	}
}

@(private = "file")
is_git_url :: proc(value: string) -> bool {
	return(
		strings.has_prefix(value, "https://") ||
		strings.has_prefix(value, "http://") ||
		strings.has_prefix(value, "ssh://") ||
		strings.has_prefix(value, "git@") ||
		strings.has_prefix(value, "file://") ||
		strings.contains(value, ".git#") ||
		strings.has_suffix(value, ".git") \
	)
}

is_range :: proc(value: string) -> bool {
	if value == "*" || value == "latest" || value == "" {
		return true
	}
	rest := value
	for prefix in ([]string{"^", "~", ">=", "="}) {
		if strings.has_prefix(rest, prefix) {
			rest = rest[len(prefix):]
			break
		}
	}
	_, ok := parse_version(rest)
	return ok
}

Version :: struct {
	major, minor, patch: int,
	pre:                 bool,
}

parse_version :: proc(text: string) -> (version: Version, ok: bool) {
	value := strings.trim_prefix(strings.trim_prefix(text, "v"), "V")
	if value == "" {
		return {}, false
	}
	core, _, pre := strings.partition(value, "-")
	core, _, _ = strings.partition(core, "+")
	version.pre = pre != ""

	parts := strings.split(core, ".", context.temp_allocator)
	if len(parts) == 0 || len(parts) > 3 {
		return {}, false
	}
	numbers: [3]int
	for part, i in parts {
		n, parsed := strconv.parse_int(part, 10)
		if !parsed || n < 0 {
			return {}, false
		}
		numbers[i] = n
	}
	version.major, version.minor, version.patch = numbers[0], numbers[1], numbers[2]
	return version, true
}

compare_versions :: proc(a, b: Version) -> int {
	if a.major != b.major do return a.major < b.major ? -1 : 1
	if a.minor != b.minor do return a.minor < b.minor ? -1 : 1
	if a.patch != b.patch do return a.patch < b.patch ? -1 : 1
	if a.pre != b.pre do return a.pre ? -1 : 1
	return 0
}

version_matches :: proc(version: Version, range: string) -> bool {
	if range == "" || range == "*" || range == "latest" {
		return !version.pre
	}

	op := ""
	rest := range
	for prefix in ([]string{"^", "~", ">=", "="}) {
		if strings.has_prefix(rest, prefix) {
			op = prefix
			rest = rest[len(prefix):]
			break
		}
	}

	base, ok := parse_version(rest)
	if !ok {
		return false
	}
	if version.pre && !base.pre {
		return false
	}

	cmp := compare_versions(version, base)
	switch op {
	case "^":
		if cmp < 0 do return false
		if base.major > 0 do return version.major == base.major
		if base.minor > 0 do return version.major == 0 && version.minor == base.minor
		return version.major == 0 && version.minor == 0 && version.patch == base.patch
	case "~":
		return cmp >= 0 && version.major == base.major && version.minor == base.minor
	case ">=":
		return cmp >= 0
	}
	return cmp == 0
}

pick_tag :: proc(tags: []string, range: string) -> (tag: string, ok: bool) {
	best: Version
	for candidate in tags {
		version, parsed := parse_version(candidate)
		if !parsed || !version_matches(version, range) {
			continue
		}
		if !ok || compare_versions(version, best) > 0 {
			best = version
			tag = candidate
			ok = true
		}
	}
	return
}

pick_tag_all :: proc(tags: []string, ranges: []string) -> (tag: string, ok: bool) {
	best: Version
	for candidate in tags {
		version, parsed := parse_version(candidate)
		if !parsed {
			continue
		}
		matches := true
		for range in ranges {
			if !version_matches(version, range) {
				matches = false
				break
			}
		}
		if !matches {
			continue
		}
		if !ok || compare_versions(version, best) > 0 {
			best = version
			tag = candidate
			ok = true
		}
	}
	return
}

version_of_tag :: proc(tag: string) -> string {
	return strings.trim_prefix(strings.trim_prefix(tag, "v"), "V")
}

valid_addon_name :: proc(name: string) -> bool {
	if name == "" || name == "sucata" {
		return false
	}
	for c, i in name {
		switch c {
		case 'a' ..= 'z', '_':
		case '0' ..= '9', '-':
			if i == 0 do return false
		case:
			return false
		}
	}
	return true
}

name_from_url :: proc(url: string) -> string {
	base := strings.trim_right(url, "/")
	if i := strings.last_index_any(base, "/:"); i >= 0 {
		base = base[i + 1:]
	}
	base = strings.trim_suffix(base, ".git")
	base = strings.trim_prefix(base, "sucata-addon-")
	base = strings.trim_prefix(base, "sucata-")
	name := strings.to_lower(base, context.temp_allocator)
	name, _ = strings.replace_all(name, ".", "_", context.temp_allocator)
	return name
}

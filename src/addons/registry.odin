package addons

import "../common"
import "../update"
import "core:encoding/json"
import "core:os"
import "core:strings"

REGISTRY_URL :: "https://sucata.dev/addons/index.json"

Registry_Addon :: struct {
	name:        string,
	description: string,
	repo:        string,
	author:      string,
	license:     string,
	homepage:    string,
	tags:        []string,
}

Registry :: struct {
	addons: []Registry_Addon,
}

registry_cache: Maybe(Registry)

fetch_registry :: proc() -> (registry: Registry, ok: bool) {
	if cached, has := registry_cache.?; has {
		return cached, true
	}

	url := os.get_env("SUCATA_REGISTRY_URL", context.temp_allocator)
	if url == "" {
		url = REGISTRY_URL
	}

	body: string
	if strings.has_prefix(url, "http://") || strings.has_prefix(url, "https://") {
		fetched, got := update.http_get(url, 15, context.temp_allocator)
		if !got {
			common.print_error("Could not download the addon registry from %s", url)
			return {}, false
		}
		body = fetched
	} else {
		data, err := os.read_entire_file_from_path(strings.trim_prefix(url, "file://"), context.temp_allocator)
		if err != nil {
			common.print_error("Could not read the addon registry at %s", url)
			return {}, false
		}
		body = string(data)
	}

	if json.unmarshal_string(body, &registry, allocator = context.allocator) != nil {
		common.print_error("The addon registry at %s is not valid JSON", url)
		return {}, false
	}
	registry_cache = registry
	return registry, true
}

find_registry_addon :: proc(name: string) -> (addon: Registry_Addon, ok: bool) {
	registry := fetch_registry() or_return
	for entry in registry.addons {
		if entry.name == name {
			return entry, true
		}
	}
	return {}, false
}

package build

import "../common"
import "../filesystem"
import "../update"
import "core:fmt"
import "core:os"
import "core:path/filepath"
import "core:strings"

Target :: enum {
	Windows,
	Macos,
	Linux,
	Web,
}

TARGET_NAMES := [Target]string {
	.Windows = "windows",
	.Macos   = "macos",
	.Linux   = "linux",
	.Web     = "web",
}

@(private = "file")
RELEASE_ASSETS := [Target]string {
	.Windows = "sucata-win-amd64.zip",
	.Macos   = "sucata-osx-arm64.zip",
	.Linux   = "sucata-linux-amd64.zip",
	.Web     = "",
}

@(private = "file")
RUNTIME_FILES := [Target][]string {
	.Windows = {"sucata-player.exe", LUA_DLL_FILE_NAME, SDL_DLL_FILE_NAME},
	.Macos   = {"sucata-player"},
	.Linux   = {"sucata-player"},
	.Web     = {},
}

RUNTIME_LIBRARIES := [Target][]string {
	.Windows = {},
	.Macos   = {"libSDL3.0.dylib"},
	.Linux   = {"libSDL3.so.0"},
	.Web     = {},
}

RELEASES_URL :: "https://github.com/sucata-engine/sucata-engine/releases/download"

host_target :: proc() -> Target {
	when ODIN_OS == .Windows {
		return .Windows
	} else when ODIN_OS == .Darwin {
		return .Macos
	} else {
		return .Linux
	}
}

parse_targets :: proc(value: string) -> (targets: [dynamic]Target, ok: bool) {
	targets = make([dynamic]Target)
	if value == "" {
		append(&targets, host_target())
		return targets, true
	}

	rest := value
	for part in strings.split_iterator(&rest, ",") {
		name := strings.to_lower(strings.trim_space(part), context.temp_allocator)
		switch name {
		case "all":
			for target in Target {
				add_target(&targets, target)
			}
		case "windows", "win":
			add_target(&targets, .Windows)
		case "macos", "mac", "osx", "darwin":
			add_target(&targets, .Macos)
		case "linux":
			add_target(&targets, .Linux)
		case "web":
			add_target(&targets, .Web)
		case "":
		case:
			common.print_error("Unknown target '%s'. Available targets: windows, macos, linux, web, all", name)
			delete(targets)
			return {}, false
		}
	}

	return targets, len(targets) > 0
}

@(private = "file")
add_target :: proc(targets: ^[dynamic]Target, target: Target) {
	for t in targets {
		if t == target {
			return
		}
	}
	append(targets, target)
}

runtime_player_name :: proc(target: Target) -> string {
	return RUNTIME_FILES[target][0]
}

runtime_files :: proc(target: Target) -> []string {
	return RUNTIME_FILES[target]
}

runtime_libraries :: proc(target: Target) -> []string {
	return RUNTIME_LIBRARIES[target]
}

sucata_home :: proc(allocator := context.allocator) -> string {
	when ODIN_OS == .Windows {
		home := os.get_env("USERPROFILE", context.temp_allocator)
	} else {
		home := os.get_env("HOME", context.temp_allocator)
	}
	if home == "" {
		home = "."
	}
	path, _ := filepath.join({home, "sucata"}, allocator)
	return path
}

resolve_runtime :: proc(target: Target, version: string) -> (dir: string, ok: bool) {
	if target == host_target() {
		return filesystem.get_sucata_folder(), true
	}

	home := sucata_home(context.temp_allocator)
	dir, _ = filepath.join({home, "runtimes", version, TARGET_NAMES[target]}, context.allocator)

	if runtime_complete(target, dir) {
		return dir, true
	}

	if version == "" || version == "unknown" {
		common.print_error(
			"Could not find the %s runtime: the engine version is unknown. Put the files (%s) in %s",
			TARGET_NAMES[target],
			strings.join(RUNTIME_FILES[target], ", ", context.temp_allocator),
			dir,
		)
		return dir, false
	}

	base := os.get_env("SUCATA_RELEASES_URL", context.temp_allocator)
	if base == "" {
		base = RELEASES_URL
	}
	url := fmt.tprintf("%s/%s/%s", base, version, RELEASE_ASSETS[target])
	common.print_info("Downloading the %s runtime %s from %s", TARGET_NAMES[target], version, url)

	archive, downloaded := update.http_download(url)
	if !downloaded {
		common.print_error(
			"Could not download %s. Check your connection, or put the files (%s) in %s",
			url,
			strings.join(RUNTIME_FILES[target], ", ", context.temp_allocator),
			dir,
		)
		return dir, false
	}
	defer delete(archive)

	if !extract_runtime(target, transmute([]byte)archive, dir) {
		return dir, false
	}

	common.print_success("Runtime saved in %s", dir)
	return dir, true
}

@(private = "file")
runtime_complete :: proc(target: Target, dir: string) -> bool {
	for name in RUNTIME_FILES[target] {
		path, _ := filepath.join({dir, name}, context.temp_allocator)
		if !os.exists(path) {
			return false
		}
	}
	return true
}

@(private = "file")
extract_runtime :: proc(target: Target, archive: []byte, dir: string) -> bool {
	entries, ok := zip_entries(archive)
	if !ok {
		common.print_error("The downloaded runtime is not a valid zip file")
		return false
	}
	defer delete(entries)

	if err := os.make_directory_all(dir); err != nil {
		common.print_error("Could not create %s: %v", dir, err)
		return false
	}

	for name in RUNTIME_FILES[target] {
		found := false
		for entry in entries {
			if filepath.base(entry.name) != name || strings.has_suffix(entry.name, "/") {
				continue
			}
			content, extracted := zip_extract(archive, entry)
			if !extracted {
				common.print_error("Could not extract %s from the runtime archive", name)
				return false
			}
			defer delete(content)
			path, _ := filepath.join({dir, name}, context.temp_allocator)
			if err := os.write_entire_file(path, content, os.Permissions_All); err != nil {
				common.print_error("Could not write %s: %v", path, err)
				return false
			}
			found = true
			break
		}
		if !found {
			common.print_error("The runtime archive has no %s", name)
			return false
		}
	}

	for name in RUNTIME_LIBRARIES[target] {
		for entry in entries {
			if filepath.base(entry.name) != name || strings.has_suffix(entry.name, "/") {
				continue
			}
			content, extracted := zip_extract(archive, entry)
			if !extracted {
				common.print_error("Could not extract %s from the runtime archive", name)
				return false
			}
			defer delete(content)
			path, _ := filepath.join({dir, name}, context.temp_allocator)
			if err := os.write_entire_file(path, content, os.Permissions_All); err != nil {
				common.print_error("Could not write %s: %v", path, err)
				return false
			}
			break
		}
	}

	return true
}

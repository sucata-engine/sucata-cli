# Sucata CLI

The `sucata` command-line tool for the [Sucata](https://sucata.dev) 2D game engine — used to `run` a game during development, `build` it into a standalone distributable, and compile custom `.glsl` shaders. It drives the sibling [sucata-player](https://github.com/sucata-engine/sucata-player) runtime, which contains the actual engine.

Written in [Odin](https://odin-lang.org/).

## Commands

| Command | Purpose |
|---|---|
| `sucata run <main.lua>` | Run a game through the `sucata-player` runtime in dev mode. |
| `sucata build <main.lua>` | Package a game into a native, OS-specific distributable. |
| `sucata add <source>` | Add an addon (registry name, `github:user/repo`, git URL or `file:path`) to `manifest.lua` and install it. |
| `sucata remove <name>` | Remove an addon. |
| `sucata install` / `sucata upgrade [name...]` | Install the locked addons / update them within their ranges. |
| `sucata addons` / `sucata search [term]` | List the project addons / search the registry. |
| `sucata shader build\|create <file.glsl>` | Compile or scaffold a custom shader. |
| `sucata update` | Self-update the CLI. |
| `sucata version` | Print CLI/engine version. |

## Dependencies

No shared Odin libs are needed. `sucata update` downloads with libcurl through `vendor:curl`, which ships with Odin:

- **Windows:** the curl libraries come prebuilt with the compiler.
- **macOS:** links the system libcurl, nothing to install.
- **Linux:** install the libcurl development package (`libcurl4-openssl-dev` on Debian/Ubuntu, `libcurl-devel` on Fedora, `curl` on Arch). People running the CLI need `libcurl.so.4`, which most distros already have.

## Setup project

1. Install [odin](https://odin-lang.org/) version: dev-2026-11a
2. Build LuaJIT, you can use `./scripts/install-shared/unix.sh` or `./scripts/install-shared/win.ps1` (it also builds LuaJIT via `scripts/install-luajit`; on Windows run it from a "x64 Native Tools Command Prompt for VS")
3. Now you can edit!

## Web runtime

`web/` holds SucataJS, the runtime used by `sucata build --target web`. Its bundle in `web/dist/` is committed and embedded into the CLI at compile time. Rebuild it after changing `web/src` or the Lua runtime in `sucata-player` (it must sit next to this repo):

```bash
cd web
npm install
npm run build
```

## Build project

Just use the script for build a debug version: 
`./scripts/build-debug/unix.sh` or `./scripts/build-debug/win.ps1`

or release version:
`./scripts/build-release/unix.sh` or `./scripts/build-release/win.ps1`
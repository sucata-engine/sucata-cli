# AGENT.md — sucata-cli

## What this is

`sucata-cli` is the developer-facing command-line tool for the [Sucata](https://sucata.dev) 2D game engine (Odin + Lua, in the spirit of Love2D/Godot). It is the `sucata` command that game developers run in their terminal — analogous to the `love` CLI for Love2D. It does **not** contain the engine runtime itself; it drives a separate sibling project, [sucata-player](../sucata-player/AGENT.md), which is the actual engine/runtime executable that plays a game.

Written entirely in [Odin](https://odin-lang.org/).

Responsibilities:
- `sucata init [folder]` — scaffold a project (`manifest.lua`, `main.lua`, `.gitignore`), never overwriting files.
- `sucata run <file>` — launch a game (a Lua entry file) through the `sucata-player` binary during development. It compiles referenced `.glsl` first, then waits on the player with a 300 ms timeout and recompiles any `.glsl` whose mtime changed, so the player hot-reloads the new `.schd`.
- `sucata build <file> [--target windows,macos,linux,web|all]` — package a game's Lua/assets into a distributable, OS-specific executable by cloning `sucata-player` and embedding the assets.
- `sucata shader build|create` — compile custom `.glsl` shaders (via bundled `sokol-shdc`) into the engine's `.schd` shader format, or scaffold new shader templates.
- `sucata update` — self-update by re-running the install script.
- `sucata version` — print CLI/engine version info.

## Directory layout

```
sucata-cli/
├── src/                  Odin source (see "Packages" below)
├── scripts/
│   ├── build-debug/      odin build ... -debug -sanitize:address
│   ├── build-release/    odin build ... (optimized, no debug flags)
│   ├── install-luajit/   builds LuaJIT (same pinned commit as sucata-player) into src/luajit/lib/<os>/
│   └── install-shared/   removes the old `http` shared lib if present and runs install-luajit
├── sokol-shdc/           Prebuilt sokol-shdc compiler binaries (linux, linux-arm, osx, osx-arm)
├── assets/               Default engine icons embedded at compile time (icons/*.ico, *.icns, *.png)
├── sucata                Compiled CLI binary (build artifact, checked in — not source)
└── README.md
```

Note: unlike `sucata-player`, this project does **not** link `sokol` directly (it never renders anything) and uses no `shared:` Odin libs. HTTP (only `sucata update`) goes through `vendor:curl`: prebuilt libs on Windows, system libcurl on macOS/Linux (Linux needs the libcurl dev package to build). There is no `ols.json` or other project config file here.

## Packages under `src/`

| Package | Path | Responsibility |
|---|---|---|
| `main` | `src/main.odin` | Entry point. Locates the sibling `sucata-player` binary, queries its `--version`, sets up logging, calls `cli.main()`. |
| `cli` | `src/cli/` | Command dispatch. `interfaces.odin` defines the `Command` struct (name, handler, subcommands); `cli.odin` recursively resolves subcommands from `os.args`; `main.odin` registers the root command tree (`init`, `run`, `build`, `add`, `remove`, `install`, `upgrade`, `addons`, `search`, `version`, `shader`, `update`). Each subcommand has its own file: `init.odin`, `build.odin`, `run.odin`, `addons.odin` (all addon commands), `shader.odin`, `update.odin`, `version.odin`. `update` is the CLI self-update, so updating addons is `upgrade`. |
| `build` | `src/build/` | Turns a game project into a distributable. `assets.odin` walks Lua `require(...)`/`"src://..."` references, compiles `.lua` files to stripped LuaJIT bytecode (via `lua_compile.odin`, which calls `string.dump(fn, true)` on the embedded LuaJIT VM, so the output matches the LuaJIT inside `sucata-player`), runs every image through `optimize_images.odin` (scales it down to the `max_size` of the matching `manifest.lua` texture rule, with nearest-neighbour or stb_image_resize2 sRGB filtering, and optionally recompresses opaque images as JPEG when `--optimize` is passed), LZ4-compresses each file on its own into a single `assets.scta` archive, and returns a SHA-256 hash of it. Images record their original size in the archive header so the player keeps using it for UVs/atlases. `manifest.odin` loads `manifest.lua` in an empty-environment LuaJIT state (no libs) and resolves texture rules (`default` < globs by length < exact path; `*` stops at `/`, `**` crosses folders). `report.odin` prints the end-of-build table (texture size, file size and VRAM before/after). `engine.odin`'s `clone_engine` copies the prebuilt `sucata-player` binary and appends a `SUCATA_BUILD_<hash>` trailer so the player can find its embedded assets at runtime; it also handles per-OS packaging (Windows: bundles `lua51.dll`/`SDL3.dll`, strips console subsystem, embeds `.ico`; Linux: writes a sidecar icon; macOS: builds a full `.app` bundle). |
| `addons` | `src/addons/` | The addon (package) manager, see below. |
| `luajit` | `src/luajit/` | LuaJIT 2.1 binding (copy of `sucata-player/src/luajit/luajit.odin`; keep both in sync). |
| `common` | `src/common/` | Small shared types (`Asset_Entry`, `Asset_Archive`, `ASSETS_MAGIC`/`ASSETS_VERSION`) and colored console print helpers (`print_error`, `print_success`, etc). `common/assets.odin` must stay identical to `sucata-player/src/common/assets.odin`. |
| `filesystem` | `src/filesystem/` | Resolves `src://`/`data://`/`build://`/`addon://` virtual paths to real ones (`location.addons` maps addon name to folder, set with `set_addons`; `addon_archive_path` turns an addon file into its archive key `@addons/<name>/<rel>`); locates the CLI's own folder and the sibling `sucata-player[.exe]` binary; sets up per-OS data directories. |
| `shader_builder` (dir: `shaderbuilder/`) | `src/shaderbuilder/` | The shader compilation pipeline (see below). |
| `update` | `src/update/` | Checks the latest published `VERSION` on GitHub (`checker.odin`, `http_get` over `vendor:curl` easy API, 5 s connect / 10 s total timeout) and re-runs the public install script (`install_unix.sh` / `install_windows.ps1` from `raw.githubusercontent.com`) to self-update. |

## Shader pipeline (`src/shaderbuilder/`)

Input is a hand-written `.glsl` file using `sokol-shdc`'s `@vs`/`@fs`/`@program` annotation syntax. `sucata shader build <file>`:
1. `sokolshader.odin` invokes the bundled `sokol-shdc` binary (picked per host OS/arch from `sokol-shdc/`) with `-l glsl430:hlsl5:metal_macos:wgsl -f bare_yaml`, producing a reflection YAML.
2. `yaml.odin` parses that YAML with a small hand-rolled parser (no external dependency).
3. `json.odin` inlines the actual compiled shader source for each stage and marshals the result to JSON.
4. `builder.odin` orchestrates the above and writes the final `<name>.schd` file next to the source `.glsl`.

`sucata shader create <file> [--post-processing|-pp] [--font|-f]` (`create.odin`) just scaffolds a starter `.glsl` from a built-in template.

## Asset archive (`assets.scta`, version 2)

```
"SCTA" | u32 version (LE) = 2 | u64 header size (LE) | header JSON | payload
```

The header is a JSON array of `Asset_Entry` (`path`, `offset` into the payload, `size` stored, `raw_size`, `compressed`, and `width`/`height` = original image size, 0 for non-images). Each entry is LZ4-compressed independently, or stored raw when compression saves less than ~5%. Archives without the `SCTA` magic are version 1 (u64 header size + JSON + one LZ4 block for everything); the player still reads them.

## Web target (`sucata build --target web`, `web/`)

`web/` is **SucataJS**, the browser runtime, bundled into the CLI binary with `#load` (`src/build/web.odin` embeds `web/dist/sucata.js`, `sucata.wasm` and `index.html`). It runs Lua 5.4 through [wasmoon](https://github.com/ceifa/wasmoon) (WebAssembly), draws with Canvas 2D (`web/src/renderer.js`), plays sound with Web Audio (`audio.js`), reads `assets.scta` v2 with its own LZ4 decoder (`archive.js`) and keeps `data://` in `localStorage` (`main.js`). The Lua side is `web/src/lua/prelude_head.lua` (the `sucata.*` API on top of JS functions, stubs that warn once per unsupported feature with the caller's file:line, input/gamepad/hover state) + **the addon-system tail of `sucata-player/src/lua/runtime/prelude.lua`, copied from `local PHASES = ` to the end** + `prelude_foot.lua` (manifest window settings, `__sucata_start`, `__sucata_frame`); `compat.lua` polyfills LuaJIT-only functions on Lua 5.4. The shape primitives (`graphic.pixel/line/triangle`) are reimplemented in `prelude_head.lua` with the same corner math as the player and reach `renderer.shape`, which fills the four points as a Canvas path (command kind 2). `scene/events/time/math/input/gamepad.lua` are copied verbatim from `sucata-player`. Rebuild the bundle with `cd web && npm install && npm run build` whenever those player Lua files or `web/src` change (needs `sucata-player` as a sibling folder, or `SUCATA_PLAYER_RUNTIME`), then rebuild the CLI. `web/dist` is committed so building the CLI never needs Node.

With `--target web`, `generate_assets(..., web = true)` keeps Lua as source (no bytecode), skips `.glsl` and runs `scan_web_compat` on every script, printing `[web] file:line` for FFI, `jit.`, `sucata.ui`, `sucata.system`, shaders/post-processing, `open_dialog` and `setfenv/getfenv`. Output goes to `build/web/` (no `clone_engine`).

## Targets and cross building (`src/build/targets.odin`, `zip.odin`)

`sucata build --target windows,macos,linux,web|all` (default: host OS) builds each target into `build/<target>/`. `cli/build.odin` loops over the targets, calling `generate_assets(..., web = target == .Web, target)` per target and then `write_web_runtime` (web) or `clone_engine(output, hash, icon, target, runtime_dir)`. `resolve_runtime` returns the CLI's own folder for the host target; for other targets it looks in `~/sucata/runtimes/<version>/<target>/` (`version` = the local player's `--version`) and, if files are missing, downloads `<SUCATA_RELEASES_URL or github releases>/<version>/sucata-{win-amd64,osx-arm64,linux-amd64}.zip` with `update.http_download` (curl, 600 s timeout) and extracts only the runtime files with the built-in zip reader (`zip.odin`: central directory + `core:compress/deflate`). Runtime files: Windows `sucata-player.exe`, `lua51.dll`, `SDL3.dll`; macOS/Linux `sucata-player`. `RUNTIME_LIBRARIES` are shared libraries the player loads that players won't have installed: `libSDL3.0.dylib` (macOS) and `libSDL3.so.0` (Linux). They are extracted when the zip has them and copied by `copy_runtime_libraries` next to the executable (`Contents/MacOS` on macOS, where the player's `@loader_path` rpath looks; the game folder on Linux, found through Odin's default `$ORIGIN` runpath). A missing one only warns, so builds from a locally compiled CLI keep working. `clone_engine` packages per target (Windows: PE subsystem → GUI, DLLs, `icon.ico`; macOS: `.app` bundle with `Info.plist`/`.icns`; Linux: `icon.png`), independent of the host OS. Shaders for non-host targets are compiled with that target's language (`shaderbuilder.target_shader_lang`) into `.sucata/shaders-<target>/` but stored in the archive under the usual `.sucata/shaders/` path. The release workflow (`sucata-engine/.github/workflows/release.yml`) links lz4 statically (a `liblz4.a` passed through `SUCATA_LINKER_FLAGS`, read by `scripts/build-release/unix.sh` in both repos), ships the SDL3 shared library in the macOS and Linux zips, and fails if a binary still depends on Homebrew paths, liblz4 or a library that `ldd` can't find. LuaJIT bytecode is shared by all targets (same pinned LuaJIT, GC64), so release runtimes must be built from the same LuaJIT commit.

## Addons (`src/addons/`)

Addons are git repositories installed into `build.sucata_home()/addons/<slug>/<tag or short commit>/` (slug = repo name without `.git`, `sucata-` and `sucata-addon-`), with `.git` removed and a `.sucata-addon` marker holding the full commit. The project lists them in the `addons` table of `manifest.lua` (`build.load_manifest` fills `Manifest.addons`, sorted by name, plus `version`) and pins them in `sucata.lock` (JSON written by hand in `lock.odin` with sorted keys, rewritten only when the content changes).

- `spec.odin`: `parse_spec` → `Spec{kind = Registry | Git | Local}`. `file:path`, `/`, `./`, `../` and `C:\` are local; `github:`/`gitlab:`/`codeberg:`, `git+<url>`, `https://`, `ssh://`, `git@`, `file://` and `*.git` are git, with an optional `#ref` that is a range (`^`, `~`, `>=`, exact, `*`) or a tag/branch/commit; anything else is a registry range. Semver helpers: `parse_version`, `version_matches`, `pick_tag`.
- `git.odin`: shells out to `git` through `os.process_exec` with `GIT_TERMINAL_PROMPT=0`; `ls_remote_tags`, `ls_remote_ref`, `clone_ref` (`--depth 1 --branch` for tags/branches, full clone + checkout for commits, fetch of the pinned commit when a branch moved). Errors land in `last_error`.
- `install.odin`: `install_project` resolves to a fixpoint (at most 16 rounds): each round walks the requirements breadth-first from the project manifest, expanding each chosen addon's own `manifest.lua` `addons` (local paths relative to the addon), groups every request by name and resolves each name once with `resolve_requirements`. A request from the project manifest wins and only produces warnings for ranges it breaks; otherwise every range request for the same source is intersected (`pick_tag_all`) and an empty intersection is an error that lists who asked for what. A lock entry is reused without the network when its url matches and its ref satisfies all ranges (or equals the exact ref), so tightening a range re-resolves on its own. Tags are listed once per url per run (`cached_tags`). `Resolved.from` lists every addon that needs it. `resolve_for_project` is what `run`/`build` call: it installs what is missing and writes the lock. `sucata add` restores the previous `manifest.lua` text when the install fails.
- `registry.odin`: downloads `https://sucata.dev/addons/index.json` (`SUCATA_REGISTRY_URL` overrides it, and may be a local file path), which the site serves from `sucata-site/static/addons/index.json`.
- `manifest_edit.odin`: `set_manifest_addon`/`remove_manifest_addon` edit the text of `manifest.lua` (a small scanner that skips strings and comments finds the top-level `addons = { ... }` block, or inserts one before the last `}`), so comments and formatting survive.

`sucata run` passes the addon folders to the player in the environment variable `SUCATA_ADDONS` (`name=dir` lines). `sucata build` resolves `require("x.y")` to the project first and then to the addon `x` (`lua_path_to_dir_path`), follows `"addon://..."` literals like `"src://..."`, and packs addon files as `@addons/<name>/<rel>`; the player and SucataJS map `addon://name/rel` to that key, so built games need no extra setup.

## Native libraries (`src/build/native.odin`)

`manifest.lua` can list FFI libraries under `native = { name = { windows = path|{paths}, macos = ..., linux = ... } }` (or `name = path` for every target). `load_manifest` fills `Manifest.natives`; `generate_assets` skips any file listed there (so a `"src://libs/x.dll"` literal in Lua doesn't pack the library), and after `clone_engine` the build calls `copy_native_libs`, which copies the target's files flat next to the executable (`<name>.app/Contents/MacOS` on macOS), refuses two files with the same name, never copies `steam_appid.txt`, warns when a library has no file for the target and skips everything on the web. The player resolves `ffi.load("native://name")` from the same manifest field (see `sucata-player/AGENT.md`).

## Build/engine assembly

Important: this CLI never compiles the engine from source. `sucata build` **copies** the prebuilt `sucata-player` binary (found next to the CLI executable) and appends a build-header trailer identifying the packaged assets. The real engine build lives in the [sucata-player](../sucata-player/AGENT.md) repo — `sucata-cli` and `sucata-player` are expected to be built and shipped together, with the player binary sitting alongside the CLI binary at runtime.

## Dev workflow

1. Install Odin (version pinned in `README.md`, currently `dev-2026-11a`).
2. `./scripts/install-shared/unix.sh` (or `win.ps1`) — builds LuaJIT (and removes the old `shared:http` lib if present). On Linux install the libcurl dev package first. The LuaJIT commit must match `sucata-player`, since bytecode is only guaranteed to load on the same LuaJIT build.
3. Build: `./scripts/build-debug/unix.sh` (debug + ASan) or `./scripts/build-release/unix.sh` (optimized). Both invoke `odin build src/ -out:sucata [...]`.
4. For CLI commands to actually work end-to-end (`run`/`build`), a built `sucata-player` binary must exist alongside the `sucata` binary — build that from the sibling `sucata-player` repo first.

## Related

- [sucata-player/AGENT.md](../sucata-player/AGENT.md) — the engine/runtime this CLI drives.
- `docs/` (sibling repo, mkdocs site) — user-facing Lua API reference and getting-started guides at sucata.dev.

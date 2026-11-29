import { build } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const playerRuntime = process.env.SUCATA_PLAYER_RUNTIME || join(here, "..", "..", "sucata-player", "src", "lua", "runtime");
const playerCore = join(here, "..", "..", "sucata-player", "src", "core", "core.odin");

if (!existsSync(playerRuntime)) {
  console.error(`sucata-player runtime not found at ${playerRuntime}; set SUCATA_PLAYER_RUNTIME`);
  process.exit(1);
}

const read = (path) => readFileSync(path, "utf8");
const runtime = (name) => read(join(playerRuntime, `${name}.lua`));

const prelude = runtime("prelude");
const marker = "local PHASES = ";
const tailStart = prelude.indexOf(marker);
if (tailStart < 0) {
  console.error("could not find the addon system in prelude.lua");
  process.exit(1);
}

const PRELUDE = [
  read(join(here, "src", "lua", "prelude_head.lua")),
  prelude.slice(tailStart),
  read(join(here, "src", "lua", "prelude_foot.lua")),
].join("\n");

const versionMatch = existsSync(playerCore) ? read(playerCore).match(/VERSION :: "([^"]+)"/) : null;
const VERSION = versionMatch ? versionMatch[1] : "unknown";

const RUNTIME_SOURCES = {};
for (const name of ["scene", "events", "time", "math", "input", "gamepad"]) {
  RUNTIME_SOURCES[name] = runtime(name);
}

writeFileSync(
  join(here, "src", "generated.js"),
  [
    `export const VERSION = ${JSON.stringify(VERSION)};`,
    `export const COMPAT = ${JSON.stringify(read(join(here, "src", "lua", "compat.lua")))};`,
    `export const PRELUDE = ${JSON.stringify(PRELUDE)};`,
    `export const RUNTIME_SOURCES = ${JSON.stringify(RUNTIME_SOURCES)};`,
    "",
  ].join("\n"),
);

const dist = join(here, "dist");
mkdirSync(dist, { recursive: true });

await build({
  entryPoints: [join(here, "src", "main.js")],
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "Sucata",
  platform: "browser",
  target: ["es2020"],
  outfile: join(dist, "sucata.js"),
  external: ["url", "module", "fs", "path", "crypto", "child_process", "worker_threads"],
  logLevel: "warning",
});

copyFileSync(join(here, "node_modules", "wasmoon", "dist", "glue.wasm"), join(dist, "sucata.wasm"));
copyFileSync(join(here, "template", "index.html"), join(dist, "index.html"));

console.log(`SucataJS ${VERSION} built in ${dist}`);

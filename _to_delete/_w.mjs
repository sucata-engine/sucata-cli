import { LuaFactory } from "wasmoon";
import { readFileSync } from "node:fs";
const lua = await new LuaFactory().createEngine();
const src = readFileSync(process.env.HOME + "/work/rumbletest/t.lua", "utf8").replace('dofile(os.getenv("GP"))', "load(GPSRC)()");
lua.global.set("GPSRC", readFileSync(process.env.HOME + "/mnt/sucata-player/src/lua/runtime/gamepad.lua", "utf8"));
await lua.doString(src);

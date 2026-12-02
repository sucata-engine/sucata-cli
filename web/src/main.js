import { LuaFactory } from "wasmoon";
import { Archive, normalize } from "./archive.js";
import { Renderer } from "./renderer.js";
import { Audio } from "./audio.js";
import { RUNTIME_SOURCES, PRELUDE, COMPAT, VERSION } from "./generated.js";

const KEY_NAMES = {
  Space: "space", Escape: "escape", Enter: "enter", NumpadEnter: "enter",
  ShiftLeft: "shift", ShiftRight: "shift", ControlLeft: "ctrl", ControlRight: "ctrl",
  AltLeft: "alt", AltRight: "alt", Quote: "apostrophe", Tab: "tab",
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Backquote: "grave",
};
for (let n = 1; n <= 12; n++) KEY_NAMES[`F${n}`] = `f${n}`;

const PAD_BUTTONS = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 9, 5: 10, 8: 4, 9: 6, 10: 7, 11: 8, 12: 11, 13: 12, 14: 13, 15: 14, 16: 5 };
const MOUSE_BUTTONS = { 0: 0, 1: 2, 2: 1 };
const CURSORS = { arrow: "default", default: "default", hand: "pointer", pointing_hand: "pointer", pointer: "pointer", ibeam: "text", text: "text", crosshair: "crosshair", resize_ew: "ew-resize", resize_ns: "ns-resize", not_allowed: "not-allowed" };

function keyName(event) {
  if (event.code.startsWith("Key")) return event.code.slice(3).toLowerCase();
  return KEY_NAMES[event.code];
}

class Storage {
  constructor(game) {
    this.prefix = `sucata:${game}:`;
  }

  key(path) {
    return this.prefix + path.replace(/^data:\/\//, "").replace(/\/+$/, "");
  }

  read(path) {
    return localStorage.getItem(this.key(path));
  }

  write(path, content) {
    try {
      localStorage.setItem(this.key(path), content);
      return true;
    } catch {
      return false;
    }
  }

  exists(path) {
    const key = this.key(path);
    if (localStorage.getItem(key) !== null) return true;
    for (let i = 0; i < localStorage.length; i++) {
      if (localStorage.key(i).startsWith(`${key}/`)) return true;
    }
    return false;
  }

  remove(path) {
    const key = this.key(path);
    for (const k of this.keys()) {
      if (k === key || k.startsWith(`${key}/`)) localStorage.removeItem(k);
    }
  }

  rename(from, to) {
    const a = this.key(from);
    const b = this.key(to);
    for (const k of this.keys()) {
      if (k === a || k.startsWith(`${a}/`)) {
        localStorage.setItem(b + k.slice(a.length), localStorage.getItem(k));
        localStorage.removeItem(k);
      }
    }
  }

  list(path) {
    const base = this.key(path);
    const names = new Set();
    for (const k of this.keys()) {
      if (k.startsWith(`${base}/`)) names.add(k.slice(base.length + 1).split("/")[0]);
    }
    return [...names];
  }

  keys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(this.prefix)) keys.push(k);
    }
    return keys;
  }
}

class Game {
  constructor(options) {
    this.options = options;
    this.canvas = options.canvas;
    this.overlay = options.overlay;
    this.errors = options.errors;
    this.maxFps = 60;
    this.running = false;
    this.lastTime = 0;
    this.accum = 0;
    this.fps = 60;
    this.fpsFrames = 0;
    this.fpsTime = 0;
    this.padsConnected = new Set();
    this.warned = new Set();
  }

  warn(message) {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    console.warn(`[sucata web] ${message}`);
  }

  error(message) {
    console.error(`[sucata] ${message}`);
    if (!this.errors) return;
    const line = document.createElement("div");
    line.textContent = message;
    this.errors.appendChild(line);
    while (this.errors.childElementCount > 5) this.errors.firstChild.remove();
    this.errors.hidden = false;
  }

  async load() {
    const response = await fetch(this.options.assets);
    if (!response.ok) throw new Error(`could not download ${this.options.assets} (${response.status})`);
    this.archive = new Archive(await response.arrayBuffer());
    this.storage = new Storage(this.options.name || "game");
    this.renderer = new Renderer(this.canvas, this.archive, (m) => this.warn(m));
    this.audio = new Audio(this.archive, (m) => this.warn(m));
    this.renderer.resize();
    window.addEventListener("resize", () => this.renderer.resize());

    const factory = new LuaFactory(this.options.wasm);
    this.lua = await factory.createEngine({ injectObjects: false, enableProxy: false });
    this.bind();
    await this.lua.doString(COMPAT);
    await this.lua.doString(PRELUDE);
    this.frameFn = this.lua.global.get("__sucata_frame");
    this.keyFn = this.lua.global.get("__sucata_key");
    this.buttonFn = this.lua.global.get("__sucata_button");
    this.mouseFn = this.lua.global.get("__sucata_mouse");
    this.scrollFn = this.lua.global.get("__sucata_scroll");
    this.charFn = this.lua.global.get("__sucata_char");
    this.padFn = this.lua.global.get("__sucata_pad");
    this.startFn = this.lua.global.get("__sucata_start");
  }

  readPath(path) {
    if (path.startsWith("data://")) return this.storage.read(path);
    return this.archive.text(path);
  }

  bind() {
    const g = this.lua.global;
    const r = this.renderer;
    const a = this.audio;
    const fs = this.storage;
    const isData = (p) => p.startsWith("data://");
    const fns = {
      warn: (m) => this.warn(m),
      error: (m) => this.error(m),
      version: () => VERSION,
      runtime_source: (name) => RUNTIME_SOURCES[name],
      read: (path) => this.archive.text(path) ?? undefined,
      sprite: (...args) => r.sprite(...args),
      font: (path) => r.font(path),
      preload: (path) => r.preload(path),
      rect: (...args) => r.rect(...args),
      shape: (...args) => r.shape(...args),
      text: (...args) => r.text(...args),
      background: (rr, gg, bb, aa) => r.setBackground(rr, gg, bb, aa),
      begin_draw: (x, y, zoom, rotation) => r.setCamera(x, y, zoom, rotation),
      window_size: (w, h) => r.setGameSize(w, h),
      keep_aspect: (k) => { r.keepAspect = k; },
      title: (t) => { document.title = t; },
      fullscreen: (on) => {
        if (on && !document.fullscreenElement) this.canvas.requestFullscreen?.().catch(() => this.warn("the browser blocked fullscreen; call it after a click or key press"));
        if (!on && document.fullscreenElement) document.exitFullscreen();
      },
      max_fps: (n) => { this.maxFps = n; },
      mouse_visible: (v) => { this.canvas.style.cursor = v ? (this.cursor || "default") : "none"; },
      mouse_lock: (v) => {
        if (v) this.canvas.requestPointerLock?.();
        else if (document.pointerLockElement) document.exitPointerLock();
      },
      cursor: (name) => {
        this.cursor = CURSORS[name] || "default";
        this.canvas.style.cursor = this.cursor;
      },
      icon: (path) => {
        const data = this.archive.bytesOf(path);
        if (!data) return;
        let link = document.querySelector("link[rel=icon]");
        if (!link) {
          link = document.createElement("link");
          link.rel = "icon";
          document.head.appendChild(link);
        }
        link.href = URL.createObjectURL(new Blob([data]));
      },
      quit: () => { this.running = false; this.overlay.textContent = "Game over"; this.overlay.hidden = false; },
      pad_name: (slot) => navigator.getGamepads?.()[slot]?.id ?? "",
      pad_rumble: (slot, triggers, a, b, ms) => {
        const actuator = navigator.getGamepads?.()[slot]?.vibrationActuator;
        if (!actuator) return false;
        const type = triggers ? "trigger-rumble" : "dual-rumble";
        if (actuator.effects && !actuator.effects.includes(type)) return false;
        if (ms <= 0) {
          actuator.reset?.().catch(() => {});
          return true;
        }
        const params = triggers
          ? { duration: ms, leftTrigger: a, rightTrigger: b }
          : { duration: ms, strongMagnitude: a, weakMagnitude: b };
        actuator.playEffect(type, params).catch(() => {});
        return true;
      },
      pad_can_rumble: (slot, triggers) => {
        const actuator = navigator.getGamepads?.()[slot]?.vibrationActuator;
        if (!actuator) return false;
        const type = triggers ? "trigger-rumble" : "dual-rumble";
        return actuator.effects ? actuator.effects.includes(type) : !triggers;
      },
      audio_play: (path, volume, pitch, group, loop) => a.play(path, volume, pitch, group, loop),
      audio_stop: (id) => a.stop(id),
      audio_pause: (id) => a.pause(id),
      audio_unpause: (id) => a.unpause(id),
      audio_get: (id, field) => (field === "volume" ? a.getVolume(id) : a.getPitch(id)),
      audio_set: (id, field, v) => (field === "volume" ? a.setVolume(id, v) : a.setPitch(id, v)),
      audio_group_get: (gr, field) => (field === "volume" ? a.getGroupVolume(gr) : a.getGroupPitch(gr)),
      audio_group_set: (gr, field, v) => (field === "volume" ? a.setGroupVolume(gr, v) : a.setGroupPitch(gr, v)),
      fs_read: (p) => this.readPath(p) ?? undefined,
      fs_write: (p, content) => {
        if (!isData(p)) {
          this.warn(`${p} is read-only on the web, write to data:// instead`);
          return false;
        }
        return fs.write(p, content);
      },
      fs_exists: (p) => (isData(p) ? fs.exists(p) : this.archive.has(p) || this.archive.list(p).length > 0),
      fs_remove: (p) => { if (isData(p)) fs.remove(p); },
      fs_rename: (from, to) => { if (isData(from) && isData(to)) fs.rename(from, to); },
      fs_mkdir: () => {},
      fs_list: (p) => {
        const names = isData(p) ? fs.list(p) : this.archive.list(normalize(p));
        return names.length > 0 || isData(p) ? names.join("\n") : undefined;
      },
    };
    for (const [name, fn] of Object.entries(fns)) g.set(`__js_${name}`, fn);
  }

  listen() {
    window.addEventListener("keydown", (e) => {
      const name = keyName(e);
      if (name) {
        this.keyFn(name, true);
        if (name !== "f5" && name !== "f11" && name !== "f12") e.preventDefault();
      }
      if (e.key.length === 1) this.charFn(e.key.codePointAt(0));
    });
    window.addEventListener("keyup", (e) => {
      const name = keyName(e);
      if (name) this.keyFn(name, false);
    });
    window.addEventListener("blur", () => {
      for (const name of new Set(Object.values(KEY_NAMES).concat("abcdefghijklmnopqrstuvwxyz".split("")))) this.keyFn(name, false);
    });
    const move = (e) => {
      const [x, y] = this.renderer.toGame(e.clientX, e.clientY);
      this.mouseFn(x, y);
    };
    this.canvas.addEventListener("mousemove", move);
    this.canvas.addEventListener("mousedown", (e) => {
      move(e);
      if (e.button in MOUSE_BUTTONS) this.buttonFn(MOUSE_BUTTONS[e.button], true);
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button in MOUSE_BUTTONS) this.buttonFn(MOUSE_BUTTONS[e.button], false);
    });
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    this.canvas.addEventListener("wheel", (e) => {
      this.scrollFn(-Math.sign(e.deltaX), -Math.sign(e.deltaY));
      e.preventDefault();
    }, { passive: false });
  }

  pollGamepads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let slot = 0; slot < 8; slot++) {
      const pad = pads[slot];
      if (!pad || !pad.connected) {
        if (this.padsConnected.has(slot)) {
          this.padsConnected.delete(slot);
          this.padFn(slot, 0, 0, 0, 0, 0, 0, 0, 0);
        }
        continue;
      }
      this.padsConnected.add(slot);
      let mask = 0;
      pad.buttons.forEach((button, index) => {
        const target = PAD_BUTTONS[index];
        if (target !== undefined && button.pressed) mask |= 1 << target;
      });
      const ax = pad.axes;
      const lt = pad.buttons[6] ? pad.buttons[6].value : 0;
      const rt = pad.buttons[7] ? pad.buttons[7].value : 0;
      this.padFn(slot, 1, mask, ax[0] || 0, ax[1] || 0, ax[2] || 0, ax[3] || 0, lt, rt);
    }
  }

  start() {
    this.listen();
    if (!this.startFn()) return;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.tick(t));
  }

  tick(now) {
    if (!this.running) return;
    requestAnimationFrame((t) => this.tick(t));
    let dt = (now - this.lastTime) / 1000;
    if (this.maxFps > 0) {
      this.accum += dt;
      if (this.accum < 1 / this.maxFps - 0.002) {
        this.lastTime = now;
        return;
      }
      dt = this.accum;
      this.accum = 0;
    }
    this.lastTime = now;
    dt = Math.min(Math.max(dt, 0.001), 0.1);

    this.fpsFrames++;
    this.fpsTime += dt;
    if (this.fpsTime >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsTime);
      this.fpsFrames = 0;
      this.fpsTime = 0;
    }

    this.pollGamepads();
    this.renderer.layout();
    try {
      this.frameFn(dt, this.fps, this.renderer.gameWidth, this.renderer.gameHeight);
    } catch (err) {
      this.error(String(err && err.message ? err.message : err));
    }
    this.renderer.frame();
  }
}

export async function boot(options) {
  const game = new Game(options);
  const overlay = options.overlay;
  try {
    await game.load();
  } catch (err) {
    overlay.textContent = `Could not start the game: ${err.message}`;
    console.error(err);
    return;
  }
  overlay.textContent = options.startText || "Click to play";
  overlay.classList.add("ready");
  const begin = () => {
    overlay.hidden = true;
    game.audio.unlock();
    game.start();
  };
  overlay.addEventListener("click", begin, { once: true });
  return game;
}

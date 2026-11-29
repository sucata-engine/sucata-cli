const MAGIC = "SCTA";
const VERSION = 2;

export function lz4Decompress(src, rawSize) {
  const dst = new Uint8Array(rawSize);
  let si = 0;
  let di = 0;
  while (si < src.length) {
    const token = src[si++];
    let literals = token >> 4;
    if (literals === 15) {
      let b;
      do {
        b = src[si++];
        literals += b;
      } while (b === 255);
    }
    dst.set(src.subarray(si, si + literals), di);
    si += literals;
    di += literals;
    if (si >= src.length) break;
    const offset = src[si] | (src[si + 1] << 8);
    si += 2;
    let match = token & 15;
    if (match === 15) {
      let b;
      do {
        b = src[si++];
        match += b;
      } while (b === 255);
    }
    match += 4;
    let from = di - offset;
    for (let i = 0; i < match; i++) dst[di++] = dst[from++];
  }
  if (di !== rawSize) throw new Error(`corrupted asset (${di} of ${rawSize} bytes)`);
  return dst;
}

export class Archive {
  constructor(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const magic = String.fromCharCode(...bytes.subarray(0, 4));
    if (magic !== MAGIC) throw new Error("assets.scta is not a Sucata 2.1 archive, build the game again");
    const version = view.getUint32(4, true);
    if (version !== VERSION) throw new Error(`unsupported archive version ${version}`);
    const headerSize = Number(view.getBigUint64(8, true));
    const header = new TextDecoder().decode(bytes.subarray(16, 16 + headerSize));
    this.bytes = bytes;
    this.payload = 16 + headerSize;
    this.entries = new Map();
    for (const entry of JSON.parse(header)) {
      this.entries.set(entry.path.toLowerCase(), entry);
    }
    this.cache = new Map();
  }

  entry(path) {
    return this.entries.get(normalize(path).toLowerCase());
  }

  has(path) {
    return this.entry(path) !== undefined;
  }

  bytesOf(path) {
    const entry = this.entry(path);
    if (!entry) return null;
    const start = this.payload + entry.offset;
    const stored = this.bytes.subarray(start, start + entry.size);
    return entry.compressed ? lz4Decompress(stored, entry.raw_size) : stored;
  }

  text(path) {
    const key = normalize(path).toLowerCase();
    if (this.cache.has(key)) return this.cache.get(key);
    const data = this.bytesOf(path);
    const text = data ? new TextDecoder().decode(data) : null;
    this.cache.set(key, text);
    return text;
  }

  list(prefix) {
    const base = normalize(prefix).toLowerCase().replace(/\/?$/, "/");
    const names = new Set();
    for (const entry of this.entries.values()) {
      const path = entry.path.toLowerCase();
      if (base === "/" || path.startsWith(base)) {
        const rest = entry.path.slice(base === "/" ? 0 : base.length);
        names.add(rest.split("/")[0]);
      }
    }
    return [...names];
  }
}

export function normalize(path) {
  return String(path).replace(/^addon:\/\//, "@addons/").replace(/^(src|build):\/\//, "").replace(/^\/+/, "");
}

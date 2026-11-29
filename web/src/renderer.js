const DEFAULT_FONT = "Arial, Helvetica, sans-serif";

export class Renderer {
  constructor(canvas, archive, warn) {
    this.dpr = 1;
    this.cssW = 800;
    this.cssH = 600;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.archive = archive;
    this.warn = warn;
    this.images = new Map();
    this.sprites = [null];
    this.spriteKeys = new Map();
    this.fonts = [null];
    this.fontKeys = new Map();
    this.tinted = new Map();
    this.commands = [];
    this.seq = 0;
    this.gameWidth = 800;
    this.gameHeight = 600;
    this.keepAspect = 0;
    this.background = "rgb(0,0,0)";
    this.camera = { x: 0, y: 0, zoom: 1, rotation: 0 };
    this.view = { x: 0, y: 0, sx: 1, sy: 1 };
  }

  setGameSize(width, height) {
    this.gameWidth = width;
    this.gameHeight = height;
  }

  setBackground(r, g, b, a) {
    this.background = rgba(r, g, b, a);
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.dpr = dpr;
    this.cssW = cssW;
    this.cssH = cssH;
  }

  layout() {
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (this.keepAspect > 0) {
      const sx = W / this.gameWidth;
      const sy = H / this.gameHeight;
      const s = this.keepAspect === 2 ? Math.max(sx, sy) : Math.min(sx, sy);
      this.view = {
        x: (W - this.gameWidth * s) / 2,
        y: (H - this.gameHeight * s) / 2,
        sx: s,
        sy: s,
      };
    } else {
      this.gameWidth = Math.round(this.cssW);
      this.gameHeight = Math.round(this.cssH);
      this.view = { x: 0, y: 0, sx: this.dpr, sy: this.dpr };
    }
  }

  toGame(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * this.dpr;
    const py = (clientY - rect.top) * this.dpr;
    return [(px - this.view.x) / this.view.sx, (py - this.view.y) / this.view.sy];
  }

  image(path) {
    let entry = this.images.get(path);
    if (entry) return entry;
    entry = { ready: false, bitmap: null, width: 0, height: 0, logicalW: 0, logicalH: 0 };
    this.images.set(path, entry);
    const meta = this.archive.entry(path);
    const data = this.archive.bytesOf(path);
    if (!data) {
      this.warn(`texture not found: ${path}`);
      return entry;
    }
    createImageBitmap(new Blob([data])).then((bitmap) => {
      entry.bitmap = bitmap;
      entry.width = bitmap.width;
      entry.height = bitmap.height;
      entry.logicalW = meta && meta.width > 0 ? meta.width : bitmap.width;
      entry.logicalH = meta && meta.height > 0 ? meta.height : bitmap.height;
      entry.ready = true;
    });
    return entry;
  }

  sprite(path, r, g, b, a, cw, ch, spacing, margin, index) {
    const key = [path, r, g, b, a, cw, ch, spacing, margin, index].join("|");
    let handle = this.spriteKeys.get(key);
    if (handle) return handle;
    handle = this.sprites.length;
    this.sprites.push({
      path,
      color: [r ?? 1, g ?? 1, b ?? 1, a ?? 1],
      atlas: cw > 0 ? { w: cw, h: ch || cw, spacing: spacing || 0, margin: margin || 0, index: index || 0 } : null,
      key,
    });
    this.spriteKeys.set(key, handle);
    return handle;
  }

  font(path) {
    let handle = this.fontKeys.get(path);
    if (handle) return handle;
    handle = this.fonts.length;
    const family = `sucata-font-${handle}`;
    const font = { family: DEFAULT_FONT };
    this.fonts.push(font);
    this.fontKeys.set(path, handle);
    const data = this.archive.bytesOf(path);
    if (!data) {
      this.warn(`font not found: ${path}`);
      return handle;
    }
    new FontFace(family, data).load().then((face) => {
      document.fonts.add(face);
      font.family = `"${family}", ${DEFAULT_FONT}`;
    }).catch(() => this.warn(`could not load font ${path}`));
    return handle;
  }

  preload(path) {
    this.image(path);
  }

  rect(tex, x, y, w, h, z, rotation, scaleX, scaleY, originX, originY, fixed, tiled, tileW, tileH) {
    this.commands.push({
      kind: 0, z: z || 0, seq: this.seq++, tex, x, y, w, h,
      rotation: rotation || 0, scaleX: scaleX ?? 1, scaleY: scaleY ?? scaleX ?? 1,
      originX: originX || 0, originY: originY ?? originX ?? 0,
      fixed: !!fixed, tiled: !!tiled, tileW: tileW || 0, tileH: tileH || tileW || 0,
    });
  }

  shape(tex, r, g, b, a, z, fixed, ax, ay, bx, by, cx, cy, dx, dy) {
    let color;
    if (tex) {
      const sprite = this.sprites[tex];
      const c = sprite ? sprite.color : [1, 1, 1, 1];
      color = rgba(c[0], c[1], c[2], c[3]);
    } else {
      color = rgba(r ?? 1, g ?? 1, b ?? 1, a ?? 1);
    }
    this.commands.push({
      kind: 2, z: z || 0, seq: this.seq++, color, fixed: !!fixed,
      points: [ax, ay, bx, by, cx, cy, dx, dy],
    });
  }

  text(str, x, y, size, z, r, g, b, a, fixed, font, align, maxWidth, rotation, scaleX, scaleY, originX, originY) {
    this.commands.push({
      kind: 1, z: z || 0, seq: this.seq++, str, x, y, size: size || 16,
      color: rgba(r ?? 1, g ?? 1, b ?? 1, a ?? 1), fixed: !!fixed, font: font || 0,
      align: align || 0, maxWidth: maxWidth || 0, rotation: rotation || 0,
      scaleX: scaleX ?? 1, scaleY: scaleY ?? scaleX ?? 1, originX: originX || 0, originY: originY ?? originX ?? 0,
    });
  }

  setCamera(x, y, zoom, rotation) {
    this.camera.x = x;
    this.camera.y = y;
    this.camera.zoom = zoom;
    this.camera.rotation = rotation;
  }

  frame() {
    const ctx = this.ctx;
    this.layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const { x, y, sx, sy } = this.view;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, this.gameWidth * sx, this.gameHeight * sy);
    ctx.clip();
    ctx.fillStyle = this.background;
    ctx.fillRect(x, y, this.gameWidth * sx, this.gameHeight * sy);
    ctx.imageSmoothingEnabled = false;

    const commands = this.commands;
    commands.sort((p, q) => p.z - q.z || p.seq - q.seq);
    for (const cmd of commands) {
      ctx.setTransform(sx, 0, 0, sy, x, y);
      if (!cmd.fixed) {
        const cam = this.camera;
        ctx.translate(-cam.x, -cam.y);
        ctx.scale(cam.zoom, cam.zoom);
        if (cam.rotation) ctx.rotate(cam.rotation);
      }
      if (cmd.kind === 0) this.drawRect(ctx, cmd);
      else if (cmd.kind === 2) this.drawShape(ctx, cmd);
      else this.drawText(ctx, cmd);
    }
    ctx.restore();
    this.commands = [];
    this.seq = 0;
  }

  applyLocal(ctx, cmd, w, h) {
    ctx.translate(cmd.x, cmd.y);
    if (cmd.rotation) ctx.rotate(cmd.rotation);
    ctx.scale(cmd.scaleX, cmd.scaleY);
    ctx.translate(-cmd.originX * w, -cmd.originY * h);
  }

  drawShape(ctx, cmd) {
    const p = cmd.points;
    ctx.fillStyle = cmd.color;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(p[2], p[3]);
    ctx.lineTo(p[4], p[5]);
    ctx.lineTo(p[6], p[7]);
    ctx.closePath();
    ctx.fill();
  }

  drawRect(ctx, cmd) {
    const sprite = this.sprites[cmd.tex];
    this.applyLocal(ctx, cmd, cmd.w, cmd.h);
    if (!sprite || sprite.path === "") {
      const c = sprite ? sprite.color : [1, 1, 1, 1];
      ctx.fillStyle = rgba(c[0], c[1], c[2], c[3]);
      ctx.fillRect(0, 0, cmd.w, cmd.h);
      return;
    }
    const img = this.image(sprite.path);
    if (!img.ready) return;
    const src = this.source(sprite, img, cmd.tiled);
    if (!src) return;
    ctx.globalAlpha = sprite.color[3];
    if (cmd.tiled) {
      const tileW = cmd.tileW || (sprite.atlas ? sprite.atlas.w : img.logicalW);
      const tileH = cmd.tileH || (sprite.atlas ? sprite.atlas.h : img.logicalH);
      const pattern = ctx.createPattern(src.canvas || src.image, "repeat");
      const sw = src.canvas ? src.canvas.width : src.image.width;
      const sh = src.canvas ? src.canvas.height : src.image.height;
      pattern.setTransform(new DOMMatrix().scale(tileW / sw, tileH / sh));
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, cmd.w, cmd.h);
    } else if (src.canvas) {
      ctx.drawImage(src.canvas, 0, 0, cmd.w, cmd.h);
    } else {
      ctx.drawImage(src.image, src.sx, src.sy, src.sw, src.sh, 0, 0, cmd.w, cmd.h);
    }
    ctx.globalAlpha = 1;
  }

  source(sprite, img, tiled) {
    const tinted = sprite.color[0] !== 1 || sprite.color[1] !== 1 || sprite.color[2] !== 1;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (sprite.atlas) {
      const a = sprite.atlas;
      const ratioX = img.width / img.logicalW;
      const ratioY = img.height / img.logicalH;
      const step = a.w + a.spacing;
      const columns = Math.max(1, Math.floor((img.logicalW - 2 * a.margin + a.spacing) / step));
      const col = a.index % columns;
      const row = Math.floor(a.index / columns);
      sx = (a.margin + col * step) * ratioX;
      sy = (a.margin + row * (a.h + a.spacing)) * ratioY;
      sw = a.w * ratioX;
      sh = a.h * ratioY;
    }
    if (!tinted && !(tiled && sprite.atlas)) return { image: img.bitmap, sx, sy, sw, sh };
    let canvas = this.tinted.get(sprite.key);
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(sw));
      canvas.height = Math.max(1, Math.round(sh));
      const c = canvas.getContext("2d");
      c.imageSmoothingEnabled = false;
      c.drawImage(img.bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      if (tinted) {
        c.globalCompositeOperation = "multiply";
        c.fillStyle = rgba(sprite.color[0], sprite.color[1], sprite.color[2], 1);
        c.fillRect(0, 0, canvas.width, canvas.height);
        c.globalCompositeOperation = "destination-in";
        c.drawImage(img.bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      }
      this.tinted.set(sprite.key, canvas);
    }
    return { canvas };
  }

  fontString(cmd) {
    const font = this.fonts[cmd.font];
    return `${cmd.size}px ${font ? font.family : DEFAULT_FONT}`;
  }

  measure(str, cmd) {
    this.ctx.font = this.fontString(cmd);
    return this.ctx.measureText(str).width;
  }

  wrap(str, cmd) {
    const lines = [];
    for (const paragraph of String(str).split("\n")) {
      if (cmd.maxWidth <= 0) {
        lines.push(paragraph);
        continue;
      }
      let line = "";
      for (const word of paragraph.split(" ")) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && this.measure(candidate, cmd) > cmd.maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  drawText(ctx, cmd) {
    const lines = this.wrap(cmd.str, cmd);
    ctx.font = this.fontString(cmd);
    ctx.fillStyle = cmd.color;
    ctx.textBaseline = "alphabetic";
    const metrics = ctx.measureText("Mg");
    const ascent = metrics.fontBoundingBoxAscent ?? cmd.size * 0.8;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 0);
    this.applyLocal(ctx, cmd, widest, lines.length * cmd.size);
    let lineY = ascent / 2;
    for (const line of lines) {
      const width = ctx.measureText(line).width;
      let offset = 0;
      if (cmd.maxWidth > 0) {
        if (cmd.align === 1) offset = cmd.maxWidth / 2 - width / 2;
        else if (cmd.align === 2) offset = cmd.maxWidth - width;
      } else if (cmd.align === 1) offset = -width / 2;
      else if (cmd.align === 2) offset = -width;
      ctx.fillText(line, offset, lineY);
      lineY += cmd.size;
    }
  }
}

function rgba(r, g, b, a) {
  const c = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgba(${c(r)},${c(g)},${c(b)},${Math.max(0, Math.min(1, a ?? 1))})`;
}

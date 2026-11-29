export class Audio {
  constructor(archive, warn) {
    this.archive = archive;
    this.warn = warn;
    this.ctx = null;
    this.buffers = new Map();
    this.groups = new Map();
    this.sounds = new Map();
    this.nextId = 0;
  }

  unlock() {
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Context();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  group(name) {
    let group = this.groups.get(name);
    if (!group) {
      group = { volume: 1, pitch: 1, gain: null };
      this.groups.set(name, group);
    }
    if (!group.gain && this.ctx) {
      group.gain = this.ctx.createGain();
      group.gain.gain.value = group.volume;
      group.gain.connect(this.ctx.destination);
    }
    return group;
  }

  buffer(path) {
    let promise = this.buffers.get(path);
    if (promise) return promise;
    const data = this.archive.bytesOf(path);
    if (!data) {
      this.warn(`sound not found: ${path}`);
      promise = Promise.resolve(null);
    } else {
      const copy = data.slice().buffer;
      promise = this.ctx.decodeAudioData(copy).catch(() => {
        this.warn(`this browser cannot decode ${path}; convert it to .mp3 or .wav`);
        return null;
      });
    }
    this.buffers.set(path, promise);
    return promise;
  }

  play(path, volume, pitch, groupName, loop) {
    const id = ++this.nextId;
    if (!this.ctx) return id;
    const sound = {
      path, volume: volume ?? 1, pitch: pitch ?? 1, group: groupName || "default", loop: !!loop,
      source: null, gain: null, paused: false, stopped: false, offset: 0, startedAt: 0, buffer: null,
    };
    this.sounds.set(id, sound);
    this.buffer(path).then((buffer) => {
      if (!buffer || sound.stopped) {
        this.sounds.delete(id);
        return;
      }
      sound.buffer = buffer;
      if (!sound.paused) this.start(id, sound);
    });
    return id;
  }

  start(id, sound) {
    const group = this.group(sound.group);
    const source = this.ctx.createBufferSource();
    source.buffer = sound.buffer;
    source.loop = sound.loop;
    source.playbackRate.value = sound.pitch * group.pitch;
    const gain = this.ctx.createGain();
    gain.gain.value = sound.volume;
    source.connect(gain).connect(group.gain);
    source.onended = () => {
      if (!sound.paused && !sound.loop) this.sounds.delete(id);
    };
    sound.startedAt = this.ctx.currentTime - sound.offset / (sound.pitch * group.pitch);
    source.start(0, sound.offset % sound.buffer.duration);
    sound.source = source;
    sound.gain = gain;
  }

  stop(id) {
    const sound = this.sounds.get(id);
    if (!sound) return;
    sound.stopped = true;
    if (sound.source) sound.source.stop();
    this.sounds.delete(id);
  }

  pause(id) {
    const sound = this.sounds.get(id);
    if (!sound || sound.paused) return;
    sound.paused = true;
    if (sound.source) {
      const group = this.group(sound.group);
      sound.offset = (this.ctx.currentTime - sound.startedAt) * sound.pitch * group.pitch;
      sound.source.onended = null;
      sound.source.stop();
      sound.source = null;
    }
  }

  unpause(id) {
    const sound = this.sounds.get(id);
    if (!sound || !sound.paused) return;
    sound.paused = false;
    if (sound.buffer) this.start(id, sound);
  }

  getVolume(id) {
    const sound = this.sounds.get(id);
    return sound ? sound.volume : 0;
  }

  setVolume(id, volume) {
    const sound = this.sounds.get(id);
    if (!sound) return;
    sound.volume = volume;
    if (sound.gain) sound.gain.gain.value = volume;
  }

  getPitch(id) {
    const sound = this.sounds.get(id);
    return sound ? sound.pitch : 0;
  }

  setPitch(id, pitch) {
    const sound = this.sounds.get(id);
    if (!sound) return;
    sound.pitch = pitch;
    if (sound.source) sound.source.playbackRate.value = pitch * this.group(sound.group).pitch;
  }

  getGroupVolume(name) {
    return this.group(name).volume;
  }

  setGroupVolume(name, volume) {
    const group = this.group(name);
    group.volume = volume;
    if (group.gain) group.gain.gain.value = volume;
  }

  getGroupPitch(name) {
    return this.group(name).pitch;
  }

  setGroupPitch(name, pitch) {
    const group = this.group(name);
    group.pitch = pitch;
    for (const sound of this.sounds.values()) {
      if (sound.group === name && sound.source) sound.source.playbackRate.value = sound.pitch * pitch;
    }
  }
}

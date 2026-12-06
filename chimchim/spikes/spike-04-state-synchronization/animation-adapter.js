"use strict";
// Renderer helpers and Playback traced to spikes/spike-03-animation-renderer/script.js.
// SPIKE-04 adds an instance-scoped subscription at Playback.emit, before any UI mounting.
const Spike04Animation = (() => {
const WIDTH = 360;
const HEIGHT = 640;
const assets = {
  S01: { name: "Váy đỏ", file: "s01-char-01-base-working-v01.png", size: [192, 320], bounds: [36, 57, 175, 305], core: [44, 57, 147, 304] },
  S02: { name: "Taekwondo", file: "s02-char-01-taekwondo-working-v01.png", size: [192, 320], bounds: [4, 57, 184, 305], core: [55, 58, 128, 304] },
  S03: { name: "Việt Đức", file: "s03-char-01-viet-duc-working-v01.png", size: [192, 320], bounds: [18, 58, 167, 305], core: [55, 59, 131, 304] },
  S04: { name: "Quái vật Hóa Sinh", file: "s04-mon-01-base-working-v01.png", size: [224, 224], bounds: [29, 12, 209, 219], core: [43, 41, 173, 188] },
  S05: { name: "Dormitory", file: "s05-env-01-dormitory-working-v01.png", size: [360, 640] },
  S06: { name: "VinUni", file: "s06-env-02-vinuni-working-v01.png", size: [360, 640] },
};
const scenes = {
  selection: {
    title: "Chọn trang phục",
    background: "S05",
    regions: [
      ["Tiêu đề", [30, 24, 300, 42], "safe"],
      ["Âm thanh", [304, 78, 40, 30], "safe"],
      ["Váy đỏ", [24, 526, 98, 36], "safe", "S01"],
      ["Taekwondo", [131, 526, 98, 36], "safe", "S02"],
      ["Việt Đức", [238, 526, 98, 36], "safe", "S03"],
      ["Xác nhận", [105, 576, 150, 36], "safe"],
    ],
  },
  battle: {
    title: "Đấu trường",
    background: "S06",
    regions: [
      ["HP người chơi", [18, 34, 134, 24], "hud", 5],
      ["HP quái vật", [208, 34, 134, 24], "hud", 3],
      ["Timer", [148, 76, 64, 32], "hud"],
      ["Âm thanh", [302, 76, 40, 32], "safe"],
      ["Thoại quái vật", [174, 185, 164, 72], "dialogue"],
      ["Thoại người chơi", [22, 270, 164, 62], "dialogue"],
      ["Hiệu ứng dự trữ", [123, 392, 105, 93], "reserve"],
      ["Đáp án A", [18, 546, 154, 46], "safe"],
      ["Đáp án B", [188, 546, 154, 46], "safe"],
      ["Vùng overlay", [36, 125, 288, 395], "reserve"],
    ],
  },
};
const colors = { frame: "#f9cb87", visible: "#75f0bd", ground: "#ffe293", anchors: "#ffcc8c", safe: "#8fd8ff", dialogue: "#f3afff", hud: "#ffb798", reserve: "#baaeea" };
function playerDefaults(id, inBattle) {
  const [left, top, right, bottom] = assets[id].core;
  return {
    x: inBattle ? 78 : 180, y: inBattle ? 520 : 480,
    ax: (left + right) / 2, ay: bottom, scale: inBattle ? 112 / (bottom - top) : 1.10,
  };
}

function sceneDefaults(name) {
  const inBattle = name === "battle";
  return {
    players: Object.fromEntries(["S01", "S02", "S03"].map((id) => [id, playerDefaults(id, inBattle)])),
    monster: { x: 282, y: 520, ax: 108, ay: 188, scale: 1.07, float: 10 },
  };
}

function projected(bounds, position, offset) {
  const [l, t, r, b] = bounds;
  const { x, y, ax, ay, scale } = position;
  return [x + (l - ax) * scale, y - offset + (t - ay) * scale, (r - l) * scale, (b - t) * scale];
}

function createActor(id, role, position) {
  const asset = assets[id];
  const offset = position.float ?? 0;
  return {
    id, role, position, offset,
    frame: projected([0, 0, ...asset.size], position, offset),
    core: projected(asset.core, position, offset),
    bounds: projected(asset.bounds, position, offset),
  };
}

function drawShadow(ctx, actor) {
  const { x, y } = actor.position;
  ctx.fillStyle = "rgba(29, 25, 36, 0.30)";
  ctx.beginPath();
  ctx.ellipse(x, y, actor.core[2] * 0.42, Math.max(3, actor.core[2] * 0.08), 0, 0, 2 * Math.PI);
  ctx.fill();
}

function drawBox(ctx, box, color, label, fill = false) {
  const [x, y, w, h] = box;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  if (fill) {
    ctx.fillStyle = "#19242d";
    ctx.fillRect(x, y, w, h);
  }
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (label) {
    ctx.font = "bold 10px system-ui";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#151923";
    ctx.fillRect(x + 2, y + 2, Math.min(ctx.measureText(label).width + 8, w - 4), 14);
    ctx.fillStyle = color;
    ctx.fillText(label, x + 5, y + 4, w - 8);
  }
}

function drawGuides(ctx, actors, scene, costume, toggles) {
  for (const [label, box, group, detail] of (scenes[scene]?.regions ?? [])) {
    if (!(group === "reserve" ? toggles.safe : toggles[group])) continue;
    const selected = detail === costume;
    const color = selected ? colors.visible : colors[group];
    drawBox(ctx, box, color, label, group === "hud" || selected);
    if (typeof detail === "number") {
      const [x, y, width, height] = box;
      for (let i = 1; i < detail; i++) {
        const tick = x + (width * i) / detail;
        ctx.fillStyle = color;
        ctx.fillRect(tick, y + height - 6, 1, 6);
      }
    }
  }
  for (const actor of actors) {
    const { x, y } = actor.position;
    if (toggles.ground) {
      const width = scene === "battle" ? 175 : WIDTH;
      const left = scene === "selection" || actor.role === "player" ? 0 : WIDTH - width;
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = colors.ground;
      ctx.beginPath();
      ctx.moveTo(left, y + 0.5);
      ctx.lineTo(left + width, y + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (toggles.frame) drawBox(ctx, actor.frame, colors.frame, `${actor.id} frame`);
    if (toggles.visible) drawBox(ctx, actor.core, colors.visible, `${actor.id} lõi`);
    if (toggles.anchors) {
      ctx.strokeStyle = colors.anchors;
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - actor.offset);
      ctx.stroke();
      if (actor.offset) ctx.strokeRect(x - 2, y - actor.offset - 2, 4, 4);
    }
  }
}


const SHEET_NAME = "diagnostic-sprite-sheet.png";
const MANIFEST_URL = "/fixtures/diagnostic-animation-manifest.json";
const MAX_LOOPS_PER_UPDATE = 32;
const MAX_HISTORY = 100;
const PNG_BYTES = [137, 80, 78, 71, 13, 10, 26, 10];

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function parseManifest(json) {
  const manifest = JSON.parse(json);
  check(manifest?.schemaVersion === "0.1", "Phiên bản manifest không được hỗ trợ");
  check(nonempty(manifest.assetId), "Thiếu assetId");
  check(manifest.image === SHEET_NAME, "Tên ảnh fixture nằm ngoài phạm vi được phép");
  check(Array.isArray(manifest.animations) && manifest.animations.length, "Thiếu danh sách clip");
  return manifest;
}

function prepareClip(clip) {
  let total = 0;
  const starts = clip.frames.map((frame) => {
    const start = total;
    total += frame.durationMs;
    return start;
  });
  check(total <= Number.MAX_SAFE_INTEGER, "Tổng duration vượt phạm vi chính xác");
  return { ...clip, starts, total, cues: [...clip.cues].sort((a, b) => a.atMs - b.atMs) };
}

function validateManifest(json, width, height) {
  const manifest = parseManifest(json);
  const ids = new Set();
  const animations = manifest.animations.map((clip) => {
    check(nonempty(clip?.id) && !ids.has(clip.id), "ID clip thiếu hoặc trùng");
    ids.add(clip.id);
    const loop = clip.playbackMode === "loop";
    check(loop || clip.playbackMode === "one-shot", "Chế độ phát không hợp lệ");
    check(loop ? clip.completionBehavior === undefined : ["clear", "hold-last"].includes(clip.completionBehavior),
      "Chính sách hoàn tất không hợp lệ");
    check(Number.isFinite(clip.displayScale) && clip.displayScale > 0, "Scale không hợp lệ");
    check(Array.isArray(clip.frames) && clip.frames.length, "Clip không có frame");
    check(Array.isArray(clip.cues), "Danh sách cue không hợp lệ");
    for (const [index, frame] of clip.frames.entries()) {
      const rect = frame?.rect ?? {};
      const { x, y, width: w, height: h } = rect;
      check([x, y, w, h].every(Number.isSafeInteger) && x >= 0 && y >= 0 && w > 0 && h > 0 &&
        x + w <= width && y + h <= height, `Frame ${index} có rect ngoài ảnh hoặc không hợp lệ`);
      check(Number.isFinite(frame.durationMs) && frame.durationMs >= 1, `Frame ${index} có duration không hợp lệ`);
      const anchor = frame.anchor ?? {};
      check(Number.isFinite(anchor.x) && anchor.x >= 0 && anchor.x <= w &&
        Number.isFinite(anchor.y) && anchor.y >= 0 && anchor.y <= h, `Frame ${index} có anchor ngoài biên`);
    }
    const prepared = prepareClip(clip);
    const cueIds = new Set();
    for (const cue of clip.cues) {
      check(nonempty(cue?.id) && !cueIds.has(cue.id), "ID cue thiếu hoặc trùng");
      check(Number.isFinite(cue.atMs) && cue.atMs >= 0 &&
        (loop ? cue.atMs < prepared.total : cue.atMs <= prepared.total), "Cue nằm ngoài timeline");
      cueIds.add(cue.id);
    }
    return prepared;
  });
  return { ...manifest, animations };
}

function loopIteration(elapsed, total) {
  const iteration = Math.floor(elapsed / total);
  // Correct quotient rounding by comparing against the same absolute boundaries as cues.
  if (elapsed < iteration * total) return iteration - 1;
  return elapsed >= (iteration + 1) * total ? iteration + 1 : iteration;
}

function frameAt(clip, elapsed) {
  if (clip.playbackMode === "one-shot" && elapsed >= clip.total) {
    return clip.completionBehavior === "hold-last" ? clip.frames.length - 1 : null;
  }
  const cycleStart = clip.playbackMode === "loop" ? loopIteration(elapsed, clip.total) * clip.total : 0;
  for (let index = clip.starts.length - 1; index >= 0; index--) {
    if (elapsed >= cycleStart + clip.starts[index]) return index;
  }
  return 0;
}

class Playback {
  constructor() {
    this.history = [];
    this.counter = 0;
    this.speed = 1;
    this.clip = null;
  }

  reset(clip = this.clip) {
    this.clip = clip;
    this.id = ++this.counter;
    this.elapsed = 0;
    this.emittedThrough = -Infinity;
    this.backlog = 0;
    this.completions = 0;
    this.state = "stopped";
    this.clock = null;
  }

  emit(type, atMs, iteration, cue) {
    this.history.push({ type, atMs, iteration, cue, instance: this.id, clip: this.clip.id });
    if (this.history.length > MAX_HISTORY) this.history.shift();
  }

  resume(now) {
    if (this.backlog || this.state === "complete" || this.state === "playing") return;
    this.state = "playing";
    this.clock = now;
    this.advance(0);
  }

  restart(now) {
    this.reset();
    this.resume(now);
  }

  tick(now, instance = this.id) {
    if (instance !== this.id || this.state !== "playing") return;
    const delta = Math.max(0, now - this.clock) * this.speed;
    this.clock = Math.max(this.clock, now);
    this.advance(delta);
  }

  pause(now) {
    this.tick(now);
    if (this.state !== "complete") this.state = "paused";
    this.clock = null;
  }

  advance(delta) {
    if (this.state === "complete" || this.backlog) return;
    const { clip } = this;
    const looping = clip.playbackMode === "loop";
    const requested = this.elapsed + delta;
    const limit = looping ? (loopIteration(this.elapsed, clip.total) + MAX_LOOPS_PER_UPDATE) * clip.total : clip.total;
    const target = Math.min(requested, limit);
    const first = looping && this.emittedThrough >= 0 ? loopIteration(this.emittedThrough, clip.total) : 0;
    const last = looping ? loopIteration(target, clip.total) : 0;
    for (let iteration = first; iteration <= last; iteration++) {
      for (const cue of clip.cues) {
        const timestamp = iteration * clip.total + cue.atMs;
        if (timestamp > this.emittedThrough && timestamp <= target) this.emit("cue", timestamp, iteration, cue.id);
      }
    }
    this.emittedThrough = Math.max(target, this.emittedThrough);
    this.elapsed = target;
    if (!looping && target === clip.total) {
      this.state = "complete";
      this.clock = null;
      if (this.completions === 0) {
        this.completions++;
        this.emit("complete", target, 0);
      }
    } else if (looping && requested > target) {
      this.backlog = requested - target;
      this.state = "paused";
      this.clock = null;
    }
  }

  drain() {
    const remaining = this.backlog;
    if (!remaining) return;
    this.backlog = 0;
    this.advance(remaining);
  }

  step(direction, useEvents) {
    if (this.backlog) return;
    const { clip } = this;
    const index = frameAt(clip, this.elapsed) ?? clip.frames.length - 1;
    const iteration = clip.playbackMode === "loop" ? loopIteration(this.elapsed, clip.total) : 0;
    const next = Math.max(0, Math.min(clip.frames.length - 1, index + direction));
    const target = iteration * clip.total + clip.starts[next];
    this.state = "paused";
    this.clock = null;
    if (useEvents && direction > 0 && target > this.elapsed) this.advance(target - this.elapsed);
    else {
      this.elapsed = target;
      this.emittedThrough = Math.max(this.emittedThrough, target);
    }
  }
}

function createRenderLoop(request, cancel, update) {
  let pending = null;
  let revision = 0;
  return {
    get count() { return pending === null ? 0 : 1; },
    start() {
      if (pending !== null) return;
      const active = ++revision;
      pending = request((now) => {
        if (active !== revision) return;
        pending = null;
        if (update(now)) this.start();
      });
    },
    stop() {
      revision++;
      if (pending !== null) cancel(pending);
      pending = null;
    },
  };
}

function frameDestination(frame, position) {
  const { width, height } = frame.rect;
  const { x, y, ax, ay, scale, float } = position;
  return [x - ax * scale, y - ay * scale - float, width * scale, height * scale];
}

function fixtureActor(frame, position, bounds, shadowActor) {
  const actorPosition = { ...position, ax: position.ax ?? frame.anchor.x, ay: position.ay ?? frame.anchor.y };
  const frameBox = frameDestination(frame, actorPosition);
  return {
    id: "Fixture", role: shadowActor.role, image: "fixture", source: frame.rect,
    position: actorPosition, offset: actorPosition.float, frame: frameBox,
    core: projected(bounds, actorPosition, actorPosition.float), shadow: shadowActor,
  };
}

function paintScene(ctx, images, scene, actors, shadows, showBackground) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#38333a";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const background = scenes[scene]?.background;
  if (showBackground && background) ctx.drawImage(images[background], 0, 0, WIDTH, HEIGHT);
  for (const actor of shadows) drawShadow(ctx, actor);
  for (const actor of actors) {
    if (actor.source) {
      const { x, y, width, height } = actor.source;
      ctx.drawImage(images[actor.image], x, y, width, height, ...actor.frame);
    } else {
      ctx.drawImage(images[actor.id], ...actor.frame);
    }
  }
}

function defaultActors(scene, costume) {
  if (scene === "isolated") return [];
  const layout = sceneDefaults(scene);
  const actors = [createActor(costume, "player", layout.players[costume])];
  if (scene === "battle") actors.push(createActor("S04", "monster", layout.monster));
  return actors;
}

async function getResponse(url, options, fetchResource = fetch) {
  const response = await fetchResource(url, options);
  check(response.ok, `Không tải được ${url} (HTTP ${response.status})`);
  return response;
}

async function readPng(url, fetchResource = fetch) {
  const response = await getResponse(url, { cache: "no-store", redirect: "error" }, fetchResource);
  const bytes = new Uint8Array(await response.arrayBuffer());
  check(PNG_BYTES.every((byte, index) => bytes[index] === byte), `Tài nguyên không có chữ ký PNG: ${url}`);
  return createImageBitmap(new Blob([bytes], { type: "image/png" }));
}



function createAnimationAdapter(clip, faults = {}) {
  const listeners = new Set();
  let owner = null;
  let playing = false;
  const playback = new class extends Playback {
    emit(type, atMs, iteration, cue) {
      super.emit(type, atMs, iteration, cue);
      if (!owner || (type === "cue" && faults.missingCue && cue === "edge") ||
          (type === "complete" && faults.missingCompletion)) return;
      publish(type === "cue" ? "ANIMATION_CUE" : "ANIMATION_COMPLETED", {
        animationId: this.clip.id, animationAtMs: atMs, iteration, cueId: cue,
      });
    }
  }();

  function publish(type, payload = {}) {
    const event = { ...owner, type, payload };
    for (const callback of [...listeners]) callback({ ...event, payload: { ...payload } });
  }

  return {
    subscribe(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    start(ids) {
      playback.reset(clip);
      owner = { ...ids, playbackId: playback.id };
      playing = false;
      return playback.id;
    },
    play(now) {
      if (faults.playbackError || !clip) {
        publish("ANIMATION_FAILED", { reason: clip ? "playback-rejected" : "asset-unavailable" });
        return;
      }
      playing = true;
      playback.resume(now);
    },
    tick(now) { if (playing) playback.tick(now); },
    pause(now) { if (playing) playback.pause(now); },
    resume(now) { if (playing) playback.resume(now); },
    cancel() { playing = false; owner = null; },
    sample() {
      if (!playing) return null;
      const index = frameAt(clip, playback.elapsed);
      return index === null ? null : { frame: clip.frames[index], index, elapsed: playback.elapsed };
    },
  };
}

async function loadFixture() {
  const response = await getResponse(MANIFEST_URL, { cache: "no-store", redirect: "error" });
  const raw = await response.text();
  parseManifest(raw);
  const sheet = await readPng("/fixtures/" + SHEET_NAME);
  const clip = validateManifest(raw, sheet.width, sheet.height).animations.find(({ id }) => id === "one-shot-hold");
  check(clip, "Thiếu one-shot-hold");
  return { sheet, clip };
}

return { WIDTH, HEIGHT, assets, defaultActors, drawGuides, paintScene, fixtureActor, readPng,
  createRenderLoop, createAnimationAdapter, validateManifest, loadFixture };

})();
if (typeof module !== "undefined") module.exports = Spike04Animation;

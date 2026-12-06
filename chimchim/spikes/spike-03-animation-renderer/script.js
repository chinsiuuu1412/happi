"use strict";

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

function retimeConstantClip(clip, fps) {
  const frames = clip.frames.map((frame) => ({ ...frame, durationMs: 1000 / fps }));
  const total = frames.reduce((sum, frame) => sum + frame.durationMs, 0);
  const cues = clip.cues.map((cue) => ({ ...cue, atMs: cue.atMs * total / clip.total }));
  return { ...clip, frames, cues };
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

function runDeterministicTests(raw) {
  const { animations: [constant, variable, clear, hold] } = validateManifest(raw, 280, 80);
  const cases = [];
  const run = (id, input, expected, perform) => {
    try {
      const actual = perform();
      cases.push({ id, input, expected, actual, status: JSON.stringify(actual) === JSON.stringify(expected) ? "PASS" : "FAIL" });
    } catch (error) {
      cases.push({ id, input, expected, actual: error.message, status: "FAIL" });
    }
  };
  const controller = (clip = variable) => {
    const player = new Playback();
    player.reset(clip);
    return player;
  };
  const eventNames = (player) => player.history.map((event) => event.cue ?? event.type);
  const rejects = (change) => {
    const value = JSON.parse(raw);
    change(value);
    try { validateManifest(JSON.stringify(value), 280, 80); return false; }
    catch { return true; }
  };

  run("D01", "variable t=0", 0, () => frameAt(variable, 0));
  run("D02", "variable t=79", 0, () => frameAt(variable, 79));
  run("D03", "variable t=80", 1, () => frameAt(variable, 80));
  run("D04", "variable t=81", 1, () => frameAt(variable, 81));
  run("D05", "t=199,200,399,400,499; constant t=99,100", [1, 2, 2, 3, 3, 0, 1], () =>
    [...[199, 200, 399, 400, 499].map((t) => frameAt(variable, t)), frameAt(constant, 99), frameAt(constant, 100)]);
  run("D06", "loop t=500,580", [0, 1], () => [frameAt(variable, 500), frameAt(variable, 580)]);
  run("D07", "clear at 499 and 500", [3, null, "complete", 1], () => {
    const player = controller(clear);
    player.advance(500);
    return [frameAt(clear, 499), frameAt(clear, player.elapsed), player.state, player.completions];
  });
  run("D08", "hold at 500 then +700", [3, 500, 1], () => {
    const player = controller(hold);
    player.advance(500);
    player.advance(700);
    return [frameAt(hold, player.elapsed), player.elapsed, player.completions];
  });
  run("D09", "pause clock at 90 then callback at 340", [90, "paused", 1], () => {
    const player = controller();
    player.resume(0);
    player.pause(90);
    player.tick(340);
    return [player.elapsed, player.state, frameAt(variable, player.elapsed)];
  });
  run("D10", "resume at 1000 after t=90; callback at 1020", [110, 1, 3], () => {
    const player = controller();
    player.resume(0);
    player.pause(90);
    player.resume(1000);
    player.tick(1020);
    return [player.elapsed, frameAt(variable, player.elapsed), player.history.length];
  });
  run("D11", "reset after advancing 90 ms", [0, "stopped", 0], () => {
    const player = controller();
    player.advance(90);
    player.reset();
    return [player.elapsed, player.state, frameAt(variable, player.elapsed)];
  });
  run("D12", "restart twice after completing hold clip", [true, 0, "playing", 0], () => {
    const player = controller(hold);
    player.advance(500);
    const first = player.id;
    player.restart(600);
    player.restart(700);
    return [player.id !== first, player.elapsed, player.state, player.completions];
  });
  run("D13", "switch variable loop → clear during play", ["one-shot-clear", 0, "stopped"], () => {
    const player = controller();
    player.resume(0);
    player.tick(180);
    player.reset(clear);
    return [player.clip.id, player.elapsed, player.state];
  });
  run("D14", "advance 79 then 1 ms, equal timestamps", ["begin", "edge-a", "edge-b"], () => {
    const player = controller();
    player.advance(79);
    player.advance(1);
    return eventNames(player);
  });
  run("D15", "same callback timestamp three times", ["begin", "edge-a", "edge-b"], () => {
    const player = controller();
    player.resume(0);
    for (let i = 0; i < 3; i++) player.tick(80);
    return eventNames(player);
  });
  run("D16", "cross two complete loops at t=1000", [[0, 0], [1, 500], [2, 1000]], () => {
    const player = controller();
    player.advance(1000);
    return player.history.filter((event) => event.cue === "begin").map((event) => [event.iteration, event.atMs]);
  });
  run("D17", "reach end then pause/resume/advance", ["edge", "terminal", "complete"], () => {
    const player = controller(hold);
    player.advance(500);
    player.pause(800);
    player.resume(1000);
    player.advance(500);
    return eventNames(player);
  });
  run("D18", "callback jumps from t=0 to t=410", [3, "begin", "edge-a", "edge-b"], () => {
    const player = controller();
    player.resume(0);
    player.tick(410);
    return [frameAt(variable, player.elapsed), ...eventNames(player)];
  });
  run("D19", "callback crosses one-shot terminal (t=850)", [500, 1, "terminal", "complete"], () => {
    const player = controller(hold);
    player.resume(0);
    player.tick(850);
    return [player.elapsed, player.completions, ...eventNames(player).slice(-2)];
  });
  run("D20", "malformed JSON and 13 invalid fields", Array(14).fill(true), () => {
    let invalidJSON = false;
    try { validateManifest("{", 280, 80); } catch { invalidJSON = true; }
    return [invalidJSON, ...[
      (m) => { m.schemaVersion = "2"; },
      (m) => { delete m.assetId; },
      (m) => { m.image = "../outside.png"; },
      (m) => { m.animations.push(m.animations[0]); },
      (m) => { m.animations[0].frames = []; },
      (m) => { m.animations[0].frames[0].durationMs = 0; },
      (m) => { m.animations[0].playbackMode = "bounce"; },
      (m) => { m.animations[0].frames[0].anchor.x = -1; },
      (m) => { m.animations[0].displayScale = 0; },
      (m) => { m.animations[0].displayScale = Infinity; },
      (m) => { m.animations[0].cues[1].id = m.animations[0].cues[0].id; },
      (m) => { m.animations[0].cues[1].atMs = 400; },
      (m) => { m.animations[2].completionBehavior = "repeat"; }
    ].map(rejects)];
  });
  run("D21", "real rects plus negative x, zero width, out-of-sheet bottom", [4, true, true, true], () =>
    [variable.frames.length, ...[
      (m) => { m.animations[0].frames[0].rect.x = -1; },
      (m) => { m.animations[0].frames[0].rect.width = 0; },
      (m) => { m.animations[0].frames[2].rect.height = 81; }
    ].map(rejects)]);
  run("D22", "four anchors, scale=1.5 and float=10", [[78, 510], [78, 510], [78, 510], [78, 510]], () =>
    variable.frames.map((frame) => {
      const { x: ax, y: ay } = frame.anchor;
      const [x, y] = frameDestination(frame, { x: 78, y: 520, ax, ay, scale: 1.5, float: 10 });
      return [x + ax * 1.5, y + ay * 1.5];
    }));
  run("D23", "callback from cancelled instance", [0, 0, 0], () => {
    const player = controller(hold);
    player.resume(0);
    const cancelled = player.id;
    player.reset(clear);
    player.resume(100);
    player.tick(1000, cancelled);
    return [player.elapsed, player.history.length, player.completions];
  });
  run("D24", "start twice, stop, start, invoke stale callback, then active callback", [1, 1, 1, 0, 1], () => {
    const callbacks = [];
    let updates = 0;
    const loop = createRenderLoop((fn) => callbacks.push(fn), () => {}, () => { updates++; return false; });
    loop.start();
    loop.start();
    const initially = callbacks.length;
    loop.stop();
    loop.start();
    const restarted = loop.count;
    callbacks[0](20);
    const stale = loop.count;
    callbacks[1](25);
    return [initially, restarted, stale, loop.count, updates];
  });
  run("D25", "seek 40 loop durations; process 32 then drain remainder", [16000, 4000, "paused", 20000, 0, 1], () => {
    const player = controller();
    player.advance(20000);
    const first = [player.elapsed, player.backlog, player.state];
    player.drain();
    return [...first, player.elapsed, player.backlog, player.history.filter((event) => event.atMs === 16000).length];
  });
  run("D26", "silent step then event-enabled step and backwards seek", [80, 200, 80, 0, "paused"], () => {
    const player = controller();
    player.step(1, false);
    const first = player.elapsed;
    player.step(1, true);
    const second = player.elapsed;
    player.step(-1, false);
    return [first, second, player.elapsed, player.history.length, player.state];
  });
  run("D27", "optional cue event on forward frame step", [80, "begin", "edge-a", "edge-b"], () => {
    const player = controller();
    player.step(1, true);
    return [player.elapsed, ...eventNames(player)];
  });
  for (const [id, fps, iteration] of [["D28", 12, 5], ["D29", 23, 7]]) {
    run(id, `${fps} FPS, either side of loop ${iteration} and at its start`,
      [3, 0, 0, iteration, true, 1], () => {
        const clip = prepareClip(retimeConstantClip(constant, fps));
        const boundary = iteration * clip.total;
        const player = controller(clip);
        player.resume(0);
        player.tick(boundary - 0.001);
        const early = player.history.some((event) => event.iteration === iteration);
        player.tick(boundary);
        player.tick(boundary);
        return [frameAt(clip, boundary - 0.001), frameAt(clip, boundary), frameAt(clip, boundary + 0.001),
          loopIteration(player.elapsed, clip.total), !early,
          player.history.filter((event) => event.iteration === iteration && event.cue === "begin").length];
      });
  }
  run("D30", "step back after hold, resume same instance, retain one completion",
    ["paused", 200, 2, "complete", 500, 1, "edge,terminal,complete"], () => {
      const player = controller(hold);
      player.advance(500);
      player.step(-1, false);
      const stepped = [player.state, player.elapsed, frameAt(hold, player.elapsed)];
      player.resume(900);
      player.tick(1200);
      return [...stepped, player.state, player.elapsed, player.completions, eventNames(player).join(",")];
    });
  return cases;
}

function summaryOf(cases) {
  return cases.map(({ id, input, expected, actual, status }) =>
    `${id} ${status} · ${input}\n  Kỳ vọng ${JSON.stringify(expected)}\n  Thực tế ${JSON.stringify(actual)}`).join("\n");
}

if (typeof module !== "undefined") {
  module.exports = {
    validateManifest, Playback, frameAt, frameDestination, defaultActors, paintScene,
    drawGuides, runDeterministicTests, getResponse, readPng,
  };
}

function scanBounds(ctx, x, y, width, height, threshold = 1) {
  const data = ctx.getImageData(x, y, width, height).data;
  let left = width, top = height, right = 0, bottom = 0;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      if (data[(row * width + col) * 4 + 3] < threshold) continue;
      left = Math.min(left, col);
      top = Math.min(top, row);
      right = Math.max(right, col + 1);
      bottom = Math.max(bottom, row + 1);
    }
  }
  return right ? [left, top, right, bottom] : [0, 0, 0, 0];
}

async function runCanvasTests(images, sheet, manifest, staticContext) {
  const cases = [];
  const run = async (id, input, expected, perform) => {
    let actual;
    let status;
    try {
      actual = await perform();
      status = JSON.stringify(actual) === JSON.stringify(expected) ? "PASS" : "FAIL";
    } catch (error) {
      actual = error.message;
      status = "FAIL";
    }
    cases.push({ id, input, expected, actual, status });
  };
  const test = document.createElement("canvas");
  test.width = WIDTH;
  test.height = HEIGHT;
  const ctx = test.getContext("2d", { willReadFrequently: true });
  const fixtureFrames = manifest.animations[0].frames;
  const markers = [[246, 130, 112], [126, 217, 176], [134, 173, 255], [255, 210, 127]];

  await run("B01", "PNG signature, browser decode and manifest clip count", [280, 80, 4], () =>
    [sheet.width, sheet.height, manifest.animations.length]);
  for (const [index, frame] of fixtureFrames.entries()) {
    await run(`B0${index + 2}`, `real Canvas source rect ${index}, integer 2×`, [markers[index], [42, 76 - 8 * index, 78, 120], true], () => {
      const { x, y, width, height } = frame.rect;
      const { x: ax, y: ay } = frame.anchor;
      const dest = frameDestination(frame, { x: 60, y: 120, ax, ay, scale: 2, float: 0 });
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sheet, x, y, width, height, ...dest);
      const color = Array.from(ctx.getImageData(44, 111, 1, 1).data).slice(0, 3);
      const bounds = scanBounds(ctx, 0, 0, WIDTH, HEIGHT);
      let doubled = true;
      for (let row = bounds[1]; row < bounds[3]; row += 2) {
        for (let col = bounds[0]; col < bounds[2]; col += 2) {
          const data = ctx.getImageData(col, row, 2, 2).data;
          doubled &&= [4, 8, 12].every((offset) => [0, 1, 2, 3].every((c) => data[c] === data[offset + c]));
        }
      }
      return [color, bounds, doubled];
    });
  }
  await run("B06", "missing PNG response and bad PNG signature", [true, true], async () => {
    const rejects = async (request) => {
      try { await readPng("/fixtures/missing.png", request); return false; }
      catch { return true; }
    };
    return Promise.all([
      rejects(async () => new Response("", { status: 404 })),
      rejects(async () => new Response("invalid image bytes")),
    ]);
  });

  for (const [sceneIndex, scene] of ["selection", "battle"].entries()) {
    for (const [costumeIndex, costume] of ["S01", "S02", "S03"].entries()) {
      await run(`S0${1 + sceneIndex * 3 + costumeIndex}`, `${scene}/${costume} static raster, reference paint calls`, [0, 360, 640], () => {
        const actors = defaultActors(scene, costume);
        paintScene(ctx, images, scene, actors, actors, true);
        const reference = staticContext;
        reference.imageSmoothingEnabled = false;
        reference.drawImage(images[scene === "selection" ? "S05" : "S06"], 0, 0, WIDTH, HEIGHT);
        for (const actor of actors) drawShadow(reference, actor);
        for (const actor of actors) reference.drawImage(images[actor.id], ...actor.frame);
        const lhs = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
        const rhs = reference.getImageData(0, 0, WIDTH, HEIGHT).data;
        let different = 0;
        for (let i = 0; i < lhs.length; i += 4) {
          if (lhs[i] !== rhs[i] || lhs[i + 1] !== rhs[i + 1] || lhs[i + 2] !== rhs[i + 2] || lhs[i + 3] !== rhs[i + 3]) different++;
        }
        return [different, test.width, test.height];
      });
    }
  }
  await run("S07", "fixture at Battle monster position, float +10, independent shadow", [[282, 510], [282, 500], [282, 520]], () => {
    const [, monster] = defaultActors("battle", "S01");
    const frame = fixtureFrames[0];
    const actor = fixtureActor(frame, { ...monster.position, ax: null, ay: null, scale: 1 }, [0, 0, 56, 64], monster);
    const lift = fixtureActor(frame, { ...actor.position, float: actor.offset + 10 }, [0, 0, 56, 64], monster);
    const anchor = (projected) => [projected.frame[0] + projected.position.ax, projected.frame[1] + projected.position.ay];
    return [anchor(actor), anchor(lift), [lift.shadow.position.x, lift.shadow.position.y]];
  });
  return cases;
}

function mount() {
  const $ = (id) => document.getElementById(id);
  const canvas = $("scene-canvas");
  const context = canvas.getContext("2d", { alpha: false });
  const layer = document.createElement("canvas");
  layer.width = WIDTH;
  layer.height = HEIGHT;
  const raster = layer.getContext("2d", { alpha: false });
  const images = {};
  const frameBounds = new Map();
  const playback = new Playback();
  const toggles = {};
  let manifest, raw, spatial;
  let scene = "selection", costume = "S01", display = "static";
  let loaded = false;
  let observation = null;
  let lastFrameTime = null;
  let cadence = [];
  let lastReport = -Infinity;
  const clock = () => performance.now();
  const loop = createRenderLoop(requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), (now) => {
    if (lastFrameTime !== null) {
      const duration = now - lastFrameTime;
      if (duration > 0) cadence.push(duration);
      if (cadence.length > 120) cadence.shift();
      if (observation && duration > 0) observation.samples.push(duration);
    }
    lastFrameTime = now;
    playback.tick(now);
    return render(now);
  });
  const fmt = (number) => Number(number.toFixed(2));
  const boxText = (box) => box.map(fmt).join(", ");
  const activeFixture = () => Boolean(manifest && (scene === "isolated" || display !== "static"));
  const staticActors = () => defaultActors(scene, costume);

  function baseShadow() {
    if (scene !== "isolated") return staticActors()[display === "monster" ? 1 : 0];
    const position = { x: 180, y: 405, ax: 0, ay: 0, scale: 1.5 };
    return { position, role: "player", core: [0, 0, 40, 0] };
  }

  function resetSpatial() {
    const base = baseShadow();
    spatial = { x: base.position.x, y: base.position.y, float: base.position.float ?? 0,
      scale: (playback.clip?.displayScale ?? 1) * (scene === "isolated" ? 1.5 : 1), ax: null, ay: null };
    for (const [id, key] of spatialFields) $(id).value = spatial[key] ?? "";
  }

  function sceneActors() {
    const originals = staticActors();
    if (!activeFixture()) return { actors: originals, shadows: originals };
    const shadow = baseShadow();
    const sourceShadows = scene === "isolated" ? [shadow] : originals;
    const movedShadow = { ...shadow, position: { ...shadow.position, x: spatial.x, y: spatial.y } };
    const shadows = sourceShadows.map((actor) => actor.role === shadow.role ? movedShadow : actor);
    const index = frameAt(playback.clip, playback.elapsed);
    const frame = index === null ? null : playback.clip.frames[index];
    const bounds = frame ? frameBounds.get([frame.rect.x, frame.rect.y, frame.rect.width, frame.rect.height].join(",")) : null;
    const fixture = frame ? fixtureActor(frame, spatial, bounds, movedShadow) : null;
    const slots = scene === "isolated" ? [shadow] : originals;
    const actors = slots.map((actor) => actor.role === shadow.role ? fixture : actor).filter(Boolean);
    return { actors, shadows, fixture, index };
  }

  function layoutSize() {
    const bounds = canvas.getBoundingClientRect();
    return { css: [fmt(bounds.width), fmt(bounds.height)], dpr: window.devicePixelRatio || 1 };
  }

  function fpsFor(samples) {
    return samples.length ? fmt(1000 / (samples.reduce((sum, value) => sum + value, 0) / samples.length)) : null;
  }

  function render(now = clock()) {
    if (!loaded) return false;
    const plan = sceneActors();
    paintScene(raster, images, scene, plan.actors, toggles.shadows ? plan.shadows : [], toggles.background);
    context.imageSmoothingEnabled = false;
    context.drawImage(layer, 0, 0);
    drawGuides(context, plan.actors, scene, costume, toggles);
    const shouldAnimate = activeFixture() && playback.state === "playing" && !document.hidden;
    if (now - lastReport >= 90 || !shouldAnimate || observation?.deadline <= now) {
      lastReport = now;
      const { css, dpr } = layoutSize();
      const clip = playback.clip;
      const fps = shouldAnimate ? fpsFor(cadence) : null;
      const index = plan.index ?? (activeFixture() ? frameAt(clip, playback.elapsed) : null);
      const frame = index === null ? null : clip.frames[index];
      const playingInfo = clip ? [
        `Clip ${clip.id} · instance ${playback.id} · ${playback.state}`,
        `Frame ${index === null ? "—" : index} / ${clip.frames.length} · duration ${frame ? fmt(frame.durationMs) : "—"} ms`,
        `Elapsed ${fmt(playback.elapsed)} ms / ${fmt(clip.total)} ms · vòng ${clip.playbackMode === "loop" ? loopIteration(playback.elapsed, clip.total) : 0}`,
        `Completion của instance ${playback.completions} · thời gian còn chờ ${fmt(playback.backlog)} ms`,
      ] : [];
      $("measurements").textContent = [
        `[MEASURED] Backing ${canvas.width} × ${canvas.height} · CSS ${css.join(" × ")} · DPR ${dpr}`,
        `[MEASURED] FPS làm tròn ${fps ?? "—"} · callback render đang hoạt động ${shouldAnimate ? 1 : 0}`,
        ...playingInfo,
        ...plan.actors.map((actor) => `[CALCULATED] ${actor.id}: neo đất (${actor.position.x}, ${actor.position.y}), neo frame (${actor.position.ax}, ${actor.position.ay}), scale ${fmt(actor.position.scale)}, nổi ${actor.offset}, đích (${boxText(actor.frame)})`),
      ].join("\n");
      $("events").textContent = playback.history.slice(-30).map((event) =>
        `#${event.instance} ${event.clip} · vòng ${event.iteration} · ${fmt(event.atMs)} ms · ${event.cue ?? "completion"}`).join("\n");
      $("drain").disabled = playback.backlog <= 0;
    }
    if (observation && now >= observation.deadline) finishObservation(now);
    return shouldAnimate;
  }

  function stopObservation(reason) {
    if (!observation) return;
    observation = null;
    $("performance").textContent = `Đã ngừng đo: ${reason}.`;
  }

  function finishObservation(now) {
    const { samples, start, scene: observedScene } = observation;
    observation = null;
    const { css, dpr } = layoutSize();
    const sorted = [...samples].sort((a, b) => a - b);
    const percentile = (fraction) => sorted.length ? fmt(sorted[Math.ceil(sorted.length * fraction) - 1]) : "—";
    const record = {
      scene: observedScene, browser: navigator.userAgent, backing: [canvas.width, canvas.height], css, dpr,
      durationMs: fmt(now - start), intervals: sorted.length, fps: fpsFor(sorted), medianMs: percentile(0.5),
      p95Ms: percentile(0.95), maxMs: percentile(1), intervalsOver33Ms: sorted.filter((value) => value > 33.33).length,
    };
    $("performance").textContent = JSON.stringify(record, null, 2);
  }

  function update() {
    const shouldAnimate = render();
    if (shouldAnimate) loop.start();
    else {
      loop.stop();
      cadence = [];
      lastFrameTime = null;
    }
  }

  function pause() {
    if (playback.clip && playback.state === "playing") playback.pause(clock());
    loop.stop();
    cadence = [];
    lastFrameTime = null;
  }

  function sync() {
    $("scene-title").textContent = scenes[scene]?.title ?? "Kiểm tra cô lập";
    $("surface-size").textContent = "360 × 640 raster";
    canvas.setAttribute("aria-label", `${$("scene-title").textContent} · ${activeFixture() ? "Fixture hình học" : "Cảnh tĩnh"}`);
    $("costume-select").disabled = scene === "isolated";
    $("display-select").disabled = !manifest || scene === "isolated";
    $("display-select").options[2].disabled = scene !== "battle";
    $("display-select").value = display;
    $("spatial-controls").disabled = !activeFixture();
    $("playback-controls").disabled = !manifest;
    $("observe").disabled = !manifest;
    $("clip-fps").disabled = $("clip-select").value !== "loop-constant";
    if (playback.clip) {
      const minWidth = Math.min(...playback.clip.frames.map((frame) => frame.rect.width));
      const minHeight = Math.min(...playback.clip.frames.map((frame) => frame.rect.height));
      $("anchor-x").max = minWidth;
      $("anchor-y").max = minHeight;
    }
  }

  function rebuildClip() {
    pause();
    const source = manifest.animations.find((clip) => clip.id === $("clip-select").value);
    const mode = $("mode-select").value;
    const playbackMode = mode === "manifest" ? source.playbackMode : mode === "loop" ? "loop" : "one-shot";
    const completionBehavior = playbackMode === "loop" ? undefined : mode === "manifest" ? source.completionBehavior : mode;
    const cues = source.cues.filter((cue) => playbackMode !== "loop" || cue.atMs < source.total);
    const clip = { ...source, cues, playbackMode, completionBehavior };
    playback.reset(prepareClip(source.id === "loop-constant" ? retimeConstantClip(clip, $("clip-fps").valueAsNumber) : clip));
    resetSpatial();
    sync();
    update();
  }

  function revealFixture() {
    if (!activeFixture()) {
      display = "player";
      resetSpatial();
      sync();
    }
  }

  const spatialFields = [["scale", "scale"], ["scene-x", "x"], ["scene-y", "y"],
    ["anchor-x", "ax"], ["anchor-y", "ay"], ["float", "float"]];

  for (const input of document.querySelectorAll("[data-toggle]")) {
    toggles[input.dataset.toggle] = input.checked;
    input.addEventListener("change", () => {
      toggles[input.dataset.toggle] = input.checked;
      update();
    });
  }
  for (const [id, key] of spatialFields) {
    $(id).addEventListener("input", () => {
      const input = $(id);
      if (!input.validity.valid) return;
      spatial[key] = input.value === "" ? null : input.valueAsNumber;
      update();
    });
  }
  function onChange(id, change) {
    $(id).addEventListener("change", () => {
      stopObservation("điều khiển thay đổi");
      change();
    });
  }
  onChange("scene-select", () => {
    pause();
    scene = $("scene-select").value;
    if (scene !== "battle" && display === "monster") display = "player";
    resetSpatial();
    sync();
    update();
  });
  onChange("costume-select", () => {
    costume = $("costume-select").value;
    update();
  });
  onChange("display-select", () => {
    pause();
    display = $("display-select").value;
    resetSpatial();
    sync();
    update();
  });
  onChange("clip-select", rebuildClip);
  onChange("mode-select", rebuildClip);
  onChange("clip-fps", () => {
    if ($("clip-fps").validity.valid) rebuildClip();
    else $("clip-fps").value = String(1000 / playback.clip.frames[0].durationMs);
  });
  onChange("speed", () => {
    const speed = $("speed");
    if (!speed.validity.valid) {
      speed.value = String(playback.speed);
      return;
    }
    playback.tick(clock());
    playback.speed = speed.valueAsNumber;
    update();
  });
  $("show-events").addEventListener("change", () => { $("events").hidden = !$("show-events").checked; });
  $("reset-spatial").addEventListener("click", () => { resetSpatial(); update(); });
  function playbackAction(id, action) {
    $(id).addEventListener("click", () => {
      stopObservation("thao tác phát thay đổi");
      revealFixture();
      action();
      update();
    });
  }
  playbackAction("play", () => {
    if (playback.state === "complete") playback.restart(clock());
    else playback.resume(clock());
  });
  playbackAction("pause", pause);
  playbackAction("resume", () => playback.resume(clock()));
  playbackAction("reset", () => { pause(); playback.reset(); });
  playbackAction("restart", () => { pause(); playback.restart(clock()); });
  playbackAction("previous", () => { pause(); playback.step(-1, false); });
  playbackAction("next", () => { pause(); playback.step(1, $("step-events").checked); });
  playbackAction("advance", () => {
    if (!$("elapsed-step").validity.valid) return;
    pause();
    playback.advance($("elapsed-step").valueAsNumber);
  });
  playbackAction("drain", () => playback.drain());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopObservation("tab bị ẩn");
      pause();
      update();
    }
  });
  window.addEventListener("pagehide", () => {
    stopObservation("trang bị ẩn");
    pause();
  });
  new ResizeObserver(update).observe(canvas);
  $("observe").addEventListener("click", () => {
    if (document.hidden) return;
    pause();
    revealFixture();
    if ($("clip-select").value !== "loop-constant" || $("mode-select").value !== "manifest") {
      $("clip-select").value = "loop-constant";
      $("mode-select").value = "manifest";
      rebuildClip();
    }
    const now = clock();
    observation = { start: now, deadline: now + 10000, samples: [], scene };
    $("performance").textContent = "Đang đo trong 10 giây…";
    playback.restart(now);
    update();
  });
  $("run-tests").addEventListener("click", async () => {
    stopObservation("bắt đầu bộ kiểm thử");
    pause();
    update();
    $("run-tests").disabled = true;
    try {
      const reference = document.createElement("canvas");
      reference.width = WIDTH;
      reference.height = HEIGHT;
      const cases = runDeterministicTests(raw);
      cases.push(...await runCanvasTests(images, images.fixture, manifest, reference.getContext("2d", { willReadFrequently: true })));
      $("results").textContent = `${cases.filter((test) => test.status === "PASS").length}/${cases.length} PASS\n\n${summaryOf(cases)}`;
    } catch (error) {
      $("results").textContent = error.message;
    } finally {
      $("run-tests").disabled = false;
    }
  });

  async function load() {
    try {
      await Promise.all(Object.entries(assets).map(async ([id, asset]) => {
        const image = await readPng(`/assets/${asset.file}`);
        check(image.width === asset.size[0] && image.height === asset.size[1], `Kích thước sai: ${asset.file}`);
        images[id] = image;
      }));
      loaded = true;
      sync();
      update();
    } catch (error) {
      $("status").dataset.error = "";
      $("status").textContent = error.message;
      return;
    }
    try {
      const response = await getResponse(MANIFEST_URL, { cache: "no-store", redirect: "error" });
      raw = await response.text();
      const spec = parseManifest(raw);
      const imageURL = new URL(spec.image, new URL(MANIFEST_URL, location.origin));
      const sheet = await readPng(imageURL.href);
      const validated = validateManifest(raw, sheet.width, sheet.height);
      images.fixture = sheet;
      const probe = document.createElement("canvas");
      probe.width = sheet.width;
      probe.height = sheet.height;
      const reader = probe.getContext("2d", { willReadFrequently: true });
      reader.drawImage(sheet, 0, 0);
      for (const clip of validated.animations) for (const { rect } of clip.frames) {
        const { x, y, width, height } = rect;
        const key = `${x},${y},${width},${height}`;
        if (!frameBounds.has(key)) frameBounds.set(key, scanBounds(reader, x, y, width, height));
      }
      manifest = validated;
      for (const clip of manifest.animations) $("clip-select").add(new Option(clip.id, clip.id));
      rebuildClip();
      $("status").textContent = "Đã tải 6 ảnh v01 và fixture hình học";
      $("run-tests").disabled = false;
    } catch (error) {
      $("status").dataset.error = "";
      $("status").textContent = `Cảnh tĩnh sẵn sàng · fixture lỗi: ${error.message}`;
    }
  }
  load();
}

if (typeof document !== "undefined") mount();


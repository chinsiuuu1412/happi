import {
  Playback, createRenderLoop, defaultActors, drawGuides, fixtureActor, frameAt,
  getResponse, paintScene, readPng, scanBounds, scenes, validateManifest,
} from "/renderer.js";

const byId = (id) => document.getElementById(id);
const scene = byId("scene");
const native = byId("native");
const ctx = scene.getContext("2d", { alpha: false });
const nativeCtx = native.getContext("2d");
const playback = new Playback();
const clock = () => performance.now();
const references = {
  S01: defaultActors("selection", "S01")[0],
  S02: defaultActors("selection", "S02")[0],
};
const specs = {
  taekwondo: { id: "CH-AN01-TAEKWONDO", stem: "ch-an01-taekwondo-selection-idle-v01", url: "/assets/taekwondo-v01", ay: 296, scale: 1.1 },
  red: { id: "CH-AN01", stem: "ch-an01-red-dress-selection-idle-v02", url: "/assets/red-dress-v02", ay: 304, scale: 0.94 },
};
const variants = {};
const modes = ["static", "taekwondo", "red", "diagnostic"];
const callbackTimes = [];
const presentations = [];
let images, presentation;
let mode = "static";

function record(list, value) {
  list.push(value);
  if (list.length > 600) list.shift();
}

const loop = createRenderLoop(
  requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), (now) => {
    record(callbackTimes, now);
    playback.tick(now);
    render();
    return playback.state === "playing";
  },
);

function render() {
  const animated = mode !== "static";
  const variant = variants[mode === "red" ? "red" : "taekwondo"];
  const reference = references[mode === "red" ? "S01" : "S02"];
  const index = animated ? frameAt(variant.clip, playback.elapsed) : null;
  const actor = animated ? fixtureActor(variant.clip.frames[index], {
    ...reference.position, ax: null, ay: null, scale: variant.clip.displayScale, float: 0,
  }, variant.visible[index], reference) : reference;
  if (animated) images.fixture = variant.sheet;
  paintScene(ctx, images, "selection", [actor], [reference], true);
  if (mode === "diagnostic" || byId("guides").checked) {
    drawGuides(ctx, [actor], "selection", reference.id,
      { safe: true, ground: true, frame: true, visible: true, anchors: true });
  }
  native.hidden = mode !== "diagnostic" && !byId("inspect").checked;
  if (!native.hidden) {
    nativeCtx.clearRect(0, 0, 192, 320);
    nativeCtx.imageSmoothingEnabled = false;
    if (animated) {
      const { x, y, width, height } = variant.clip.frames[index].rect;
      nativeCtx.drawImage(variant.sheet, x, y, width, height, 0, 0, width, height);
    } else {
      nativeCtx.drawImage(images.S02, 0, 0);
    }
  }
  if (!presentation || presentation.mode !== mode || presentation.index !== index) {
    presentation = { mode, index, at: clock() };
    record(presentations, presentation);
  }
  byId("frame").value = animated
    ? `F0${index + 1} · ${Math.floor(playback.elapsed)} ms · ${playback.state} · 6,25 FPS cấu hình · ×${variant.clip.displayScale}`
    : "S02 v01 · tĩnh · ×1,10";
}

function stop() {
  playback.pause(clock());
  loop.stop();
}

function setMode(next) {
  if (mode === next) return;
  stop();
  mode = next;
  playback.reset(variants[next === "red" ? "red" : "taekwondo"].clip);
  for (const key of modes) byId(key).setAttribute("aria-pressed", String(key === next));
  byId("playback").disabled = next === "static";
  render();
}

function bind() {
  for (const key of modes) byId(key).onclick = () => setMode(key);
  byId("play").onclick = () => { playback.resume(clock()); loop.start(); render(); };
  byId("pause").onclick = () => { stop(); render(); };
  byId("restart").onclick = () => {
    loop.stop();
    presentation = null;
    playback.restart(clock());
    loop.start();
    render();
  };
  const step = (direction) => { stop(); playback.step(direction, false); render(); };
  byId("previous").onclick = () => step(-1);
  byId("next").onclick = () => step(1);
  byId("guides").onchange = render;
  byId("inspect").onchange = render;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playback.state === "playing") { stop(); render(); }
  });
}

export function validateVariant(raw, width, height, key) {
  const spec = specs[key];
  const parsed = validateManifest(raw, width, height);
  const clip = parsed.animations[0];
  if (width !== 1152 || height !== 320 || parsed.assetId !== spec.id ||
      parsed.image !== spec.stem + ".png" || parsed.animations.length !== 1 ||
      clip.id !== spec.id || clip.playbackMode !== "loop" || clip.displayScale !== spec.scale ||
      clip.cues.length || clip.frames.length !== 6 ||
      clip.frames.some(({ rect, durationMs, anchor }, i) =>
        rect.x !== 192 * i || rect.y !== 0 || rect.width !== 192 || rect.height !== 320 ||
        durationMs !== 160 || anchor.x !== 96 || anchor.y !== spec.ay)) {
    throw new Error("Sheet và manifest không khớp biến thể đã duyệt.");
  }
  return clip;
}

async function readVariant(key) {
  const { url } = specs[key];
  const [sheet, response] = await Promise.all([readPng(url + ".png"), getResponse(url + ".json")]);
  const clip = validateVariant(await response.text(), sheet.width, sheet.height, key);
  const probe = document.createElement("canvas");
  probe.width = sheet.width;
  probe.height = sheet.height;
  const reader = probe.getContext("2d", { willReadFrequently: true });
  reader.drawImage(sheet, 0, 0);
  const visible = clip.frames.map(({ rect }) => scanBounds(reader, rect.x, rect.y, rect.width, rect.height));
  return { sheet, clip, visible };
}

export function snapshot() {
  return {
    mode, presentation, elapsed: playback.elapsed, state: playback.state, pending: loop.count,
    callbackTimes: [...callbackTimes], presentations: [...presentations],
    uiRegions: scenes.selection.regions.map(([, rect]) => [...rect]),
  };
}

async function load() {
  const [background, staticSprite, taekwondo, red] = await Promise.all([
    readPng("/assets/dormitory.png"), readPng("/assets/s02.png"), readVariant("taekwondo"), readVariant("red"),
  ]);
  if (background.width !== 360 || background.height !== 640 ||
      staticSprite.width !== 192 || staticSprite.height !== 320) throw new Error("Kích thước nền hoặc S02 sai.");
  images = { S05: background, S02: staticSprite };
  Object.assign(variants, { taekwondo, red });
  playback.reset(taekwondo.clip);
  bind();
  render();
  for (const key of modes) byId(key).disabled = false;
  byId("status").textContent = "Đã tải S02 v01, Taekwondo v01 và Red Dress v02.";
}

load().catch((error) => { byId("status").textContent = "Lỗi tải mẫu: " + error.message; });

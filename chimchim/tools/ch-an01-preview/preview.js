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
const reference = defaultActors("selection", "S01")[0];
const sheetWidth = 1152;
const frameWidth = 192;
const frameHeight = 320;
let clip, images, bounds, nativeFrames;
const variants = new Map();
const frameTimes = { v01: 125, v02: 160 };
const stem = "ch-an01-red-dress-selection-idle";
let mode = "static";
let presentation;

const loop = createRenderLoop(
  requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), (now) => {
    playback.tick(now);
    render(now);
    return playback.state === "playing" && mode === "animated";
  },
);

function actorFor(index) {
  return fixtureActor(clip.frames[index], {
    ...reference.position, ax: null, ay: null, scale: clip.displayScale, float: 0,
  }, bounds[index], reference);
}

function render(now = clock()) {
  if (!clip) return;
  const index = frameAt(clip, playback.elapsed);
  const animated = mode === "animated";
  const actor = animated ? actorFor(index) : reference;
  if (!presentation || presentation.mode !== mode || presentation.index !== index) {
    presentation = { mode, index, at: now };
  }
  paintScene(ctx, images, "selection", [actor], [reference], true);
  if (byId("guides").checked) {
    drawGuides(ctx, [actor], "selection", "S01", { safe: true, ground: true, frame: true, visible: true, anchors: true });
  }
  if (!native.hidden) {
    nativeCtx.clearRect(0, 0, frameWidth, frameHeight);
    nativeCtx.imageSmoothingEnabled = false;
    nativeCtx.drawImage(animated ? nativeFrames[index] : images.S01, 0, 0);
  }
  byId("frame").value = animated
    ? `F0${index + 1} · ${Math.round(playback.elapsed)} ms · ${playback.state} · ${1000 / clip.frames[0].durationMs} FPS cấu hình`
    : "S01 v01 · frame tĩnh";
}

function setMode(next) {
  if (mode === next) return;
  playback.pause(clock());
  loop.stop();
  mode = next;
  byId("static").setAttribute("aria-pressed", String(mode === "static"));
  byId("animated").setAttribute("aria-pressed", String(mode === "animated"));
  byId("playback").disabled = mode === "static";
  render();
}

function bind() {
  byId("static").onclick = () => setMode("static");
  byId("animated").onclick = () => setMode("animated");
  byId("variant").onchange = () => {
    selectVariant(byId("variant").value);
    render();
  };
  byId("play").onclick = () => { playback.resume(clock()); loop.start(); render(); };
  byId("pause").onclick = () => { playback.pause(clock()); loop.stop(); render(); };
  byId("restart").onclick = () => { loop.stop(); playback.restart(clock()); loop.start(); render(); };
  const step = (direction) => {
    playback.pause(clock());
    loop.stop();
    playback.step(direction, false);
    render();
  };
  byId("previous").onclick = () => step(-1);
  byId("next").onclick = () => step(1);
  byId("guides").onchange = () => render();
  byId("inspect").onchange = () => { native.hidden = !byId("inspect").checked; render(); };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "animated") {
      playback.pause(clock());
      loop.stop();
      render();
    }
  });
}

function selectVariant(version) {
  const selected = variants.get(version);
  loop.stop();
  ({ clip, bounds, nativeFrames } = selected);
  images.fixture = selected.sheet;
  playback.reset(clip);
  presentation = null;
}

async function readVariant(version, duration) {
  const [sheet, response] = await Promise.all([
    readPng(`/assets/ch-an01-${version}.png`),
    getResponse(`/assets/ch-an01-${version}.json`, { cache: "no-store" }),
  ]);
  if (sheet.width !== sheetWidth || sheet.height !== frameHeight) throw new Error("Kích thước sheet ngoài phạm vi mẫu");
  const parsed = validateManifest(await response.text(), sheet.width, sheet.height);
  const selected = parsed.animations[0];
  if (parsed.assetId !== "CH-AN01" || parsed.image !== `${stem}-${version}.png` ||
    parsed.animations.length !== 1 || selected.id !== "CH-AN01" ||
    selected.playbackMode !== "loop" || selected.displayScale !== 0.94 || selected.cues.length ||
    selected.frames.length !== 6 || selected.frames.some(({ rect, anchor, durationMs }, i) =>
      rect.x !== i * frameWidth || rect.y !== 0 || rect.width !== frameWidth || rect.height !== frameHeight ||
      anchor.x !== 96 || anchor.y !== 304 || durationMs !== duration)) throw new Error("Manifest ngoài phạm vi CH-AN01 đã duyệt");
  const probe = document.createElement("canvas");
  probe.width = sheet.width;
  probe.height = sheet.height;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  probeCtx.drawImage(sheet, 0, 0);
  return {
    clip: selected, sheet,
    bounds: selected.frames.map(({ rect }) => scanBounds(probeCtx, rect.x, rect.y, rect.width, rect.height)),
    nativeFrames: await Promise.all(selected.frames.map(({ rect }) =>
      createImageBitmap(sheet, rect.x, rect.y, rect.width, rect.height))),
  };
}

async function load() {
  for (const id of ["static", "animated", "variant"]) byId(id).disabled = true;
  const [background, staticSprite] = await Promise.all([
    readPng("/assets/dormitory.png"), readPng("/assets/s01.png"),
    ...Object.entries(frameTimes).map(async ([version, duration]) => {
      variants.set(version, await readVariant(version, duration));
    }),
  ]);
  if (background.width !== scene.width || background.height !== scene.height ||
    staticSprite.width !== frameWidth || staticSprite.height !== frameHeight) throw new Error("Kích thước ảnh ngoài phạm vi mẫu");
  images = { S05: background, S01: staticSprite };
  selectVariant(byId("variant").value);
  bind();
  render();
  for (const id of ["static", "animated", "variant"]) byId(id).disabled = false;
  byId("status").textContent = "Đã tải S01, S05 và hai phiên bản CH-AN01.";
}

// Read-only timing and geometry access for browser verification.
export function snapshot() {
  if (!presentation) return null;
  return {
    ...presentation, elapsed: playback.elapsed, state: playback.state, pending: loop.count,
    actors: clip.frames.map((_, index) => ({ frame: actorFor(index).frame, bounds: actorFor(index).core })),
    uiRegions: scenes.selection.regions.map(([, rect]) => [...rect]),
  };
}

load().catch((error) => { byId("status").textContent = `Lỗi tải mẫu: ${error.message}`; });

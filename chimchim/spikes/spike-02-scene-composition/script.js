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
const $ = (id) => document.getElementById(id);
const canvas = $("scene-canvas");
const display = canvas.getContext("2d", { alpha: false });
const world = document.createElement("canvas");
const raster = world.getContext("2d", { alpha: false });
const probe = document.createElement("canvas");
const probeContext = probe.getContext("2d", { willReadFrequently: true });
const images = {};
let ready = false;
let scene = "selection";
let costume = "S01";
let grid = WIDTH;
let layouts;
const toggles = {};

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

const positionFields = [
  ["scale", "Scale", 0.05, 4, "any"],
  ["x", "Vị trí X", 0, WIDTH, 1],
  ["y", "Vị trí Y", 0, HEIGHT, 1],
  ["ax", "Neo X trên frame", 0, 224, 0.5],
  ["ay", "Neo Y trên frame", 0, 320, 0.5],
];

function buildPositionControls() {
  for (const role of ["player", "monster"]) {
    const fieldset = document.createElement("fieldset");
    fieldset.id = `${role}-fields`;
    fieldset.className = "positions";
    const legend = document.createElement("legend");
    legend.textContent = role === "player" ? "Nhân vật" : "Quái vật";
    fieldset.append(legend);
    const fields = role === "player" ? positionFields : [...positionFields, ["float", "Độ nổi tĩnh", 0, 40, 1]];
    for (const [key, title, min, max, step] of fields) {
      const label = document.createElement("label");
      label.textContent = title;
      const input = document.createElement("input");
      Object.assign(input, { type: "number", id: `${role}-${key}`, min, max, step, required: true });
      input.addEventListener("input", () => {
        if (input.validity.valid && Number.isFinite(input.valueAsNumber)) {
          activePosition(role)[key] = input.valueAsNumber;
          render();
        }
      });
      input.addEventListener("change", () => {
        if (!input.validity.valid) syncControls();
      });
      label.append(input);
      fieldset.append(label);
    }
    $("position-controls").append(fieldset);
  }
}

function activePosition(role) {
  return role === "player" ? layouts[scene].players[costume] : layouts[scene].monster;
}

function syncControls() {
  $("scene-select").value = scene;
  $("costume-select").value = costume;
  $("grid-select").value = grid;
  $("monster-fields").hidden = scene !== "battle";
  $("scene-title").textContent = scenes[scene].title;
  const notes = [];
  if (scene === "battle") notes.push("Hình đứng Selection làm mẫu tĩnh cho Battle. Giữ nguyên hướng ảnh.");
  if (costume === "S02") notes.push("S02 v01: quan sát viền ấm quanh chân trên nền thật.");
  $("scene-note").textContent = notes.join(" ");
  for (const role of ["player", "monster"]) {
    const asset = assets[role === "player" ? costume : "S04"];
    $(`${role}-ax`).max = asset.size[0];
    $(`${role}-ay`).max = asset.size[1];
    for (const [key, value] of Object.entries(activePosition(role))) {
      $(`${role}-${key}`).value = key === "scale" ? Number(value.toFixed(6)) : value;
    }
  }
}

function resetAll() {
  scene = "selection";
  costume = "S01";
  grid = WIDTH;
  layouts = { selection: sceneDefaults("selection"), battle: sceneDefaults("battle") };
  for (const input of $("controls").querySelectorAll("[data-toggle]")) {
    input.checked = input.defaultChecked;
    toggles[input.dataset.toggle] = input.checked;
  }
  syncControls();
  render();
}

function projected(bounds, position, offset) {
  const [l, t, r, b] = bounds;
  const { x, y, ax, ay, scale } = position;
  return [x + (l - ax) * scale, y - offset + (t - ay) * scale, (r - l) * scale, (b - t) * scale];
}

function createActor(id, role) {
  const position = activePosition(role);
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

function drawGuides(ctx, actors) {
  for (const [label, box, group, detail] of scenes[scene].regions) {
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

function visibleRasterBounds(actor) {
  const factor = grid / WIDTH;
  probeContext.setTransform(1, 0, 0, 1, 0, 0);
  probeContext.clearRect(0, 0, probe.width, probe.height);
  probeContext.setTransform(factor, 0, 0, factor, 0, 0);
  probeContext.imageSmoothingEnabled = false;
  probeContext.drawImage(images[actor.id], ...actor.frame);
  const pixels = probeContext.getImageData(0, 0, probe.width, probe.height).data;
  let l = probe.width, t = probe.height, r = 0, b = 0;
  for (let y = 0; y < probe.height; y++) {
    for (let x = 0; x < probe.width; x++) {
      if (pixels[(y * probe.width + x) * 4 + 3] < 128) continue;
      l = Math.min(l, x);
      t = Math.min(t, y);
      r = Math.max(r, x + 1);
      b = Math.max(b, y + 1);
    }
  }
  return r > l ? [l / factor, t / factor, (r - l) / factor, (b - t) / factor] : null;
}

const fmt = (v) => Number(v.toFixed(2));
const boxText = (box) => box ? `(${box.map(fmt).join(", ")})` : "không thấy lõi";
const intersects = ([x, y, w, h], [a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b;

function actorReport(actor) {
  const { x, y, ax, ay, scale } = actor.position;
  const [left, top, width, height] = actor.bounds;
  const clipping = left < 0 || top < 0 || left + width > WIDTH || top + height > HEIGHT;
  const measured = actor.measured;
  const overlaps = scenes[scene].regions
    .filter(([, box, category]) => category !== "reserve" && intersects(actor.core, box))
    .map(([label]) => label);
  return [
    `[MEASURED] ${actor.id} v01 · ${assets[actor.id].size.join(" × ")} px`,
    `  Bounds nguồn A > 0: ${assets[actor.id].bounds.join(", ")} · A ≥ 128: ${assets[actor.id].core.join(", ")}`,
    `[PROPOSED] Scale ${Number(scale.toFixed(6))} · neo frame (${ax}, ${ay}) · đất (${x}, ${y}) · nổi ${actor.offset}`,
    `[CALCULATED] Neo ảnh (${x}, ${y - actor.offset}) · frame ${boxText(actor.frame)} · lõi chiếu ${boxText(actor.core)}`,
    `  Chiều cao lõi chiếu ${fmt(actor.core[3])} logical px · clipping tiềm năng ${clipping ? "có" : "không"}`,
    `  Giao guide bằng bbox lõi: ${overlaps.join(", ") || "không"}`,
    `[MEASURED] Lõi sau raster ${boxText(measured)}${measured ? ` · cao ${fmt(measured[3])} logical px` : ""}`,
  ].join("\n");
}

function render() {
  if (!ready) return;
  const inBattle = scene === "battle";
  const background = scenes[scene].background;
  const factor = grid / WIDTH;
  const rasterHeight = HEIGHT * factor;
  if (world.width !== grid || world.height !== rasterHeight) {
    world.width = probe.width = grid;
    world.height = probe.height = rasterHeight;
  }
  const actors = [createActor(costume, "player")];
  if (inBattle) actors.push(createActor("S04", "monster"));
  raster.setTransform(factor, 0, 0, factor, 0, 0);
  raster.imageSmoothingEnabled = false;
  raster.fillStyle = "#38333a";
  raster.fillRect(0, 0, WIDTH, HEIGHT);
  if (toggles.background) raster.drawImage(images[background], 0, 0, WIDTH, HEIGHT);
  if (toggles.shadows) for (const actor of actors) drawShadow(raster, actor);
  for (const actor of actors) raster.drawImage(images[actor.id], ...actor.frame);

  const css = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const unit = Math.max(1, Math.round(css.width * dpr / 9));
  if (canvas.width !== 9 * unit || canvas.height !== 16 * unit) {
    canvas.width = 9 * unit;
    canvas.height = 16 * unit;
  }
  display.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  display.imageSmoothingEnabled = false;
  display.drawImage(world, 0, 0, WIDTH, HEIGHT);
  drawGuides(display, actors);
  for (const actor of actors) actor.measured = visibleRasterBounds(actor);
  $("surface-size").textContent = `${grid} × ${rasterHeight} raster`;
  canvas.setAttribute("aria-label", `${scenes[scene].title} · ${assets[costume].name} · lưới ${grid} × ${rasterHeight}`);

  const ratio = inBattle
    ? `\n[CALCULATED] Tỷ lệ quái vật/người chơi từ lõi chiếu: ${fmt(actors[1].core[3] / actors[0].core[3])}\n`
    : "";
  const measuredRatio = inBattle && actors.every((actor) => actor.measured)
    ? `[CALCULATED] Tỷ lệ từ lõi đo sau raster: ${fmt(actors[1].measured[3] / actors[0].measured[3])}\n`
    : "";
  $("measurements").textContent = [
    `${scenes[scene].title} · ${assets[costume].name} · nền ${background} v01`,
    `[PROPOSED] Logic ${WIDTH} × ${HEIGHT} · lưới ${grid} × ${rasterHeight}`,
    `[MEASURED] Backing ${canvas.width} × ${canvas.height} · CSS ${fmt(css.width)} × ${fmt(css.height)} · DPR ${dpr}`,
    "",
    actors.map(actorReport).join("\n\n"),
    ratio + measuredRatio,
    "[VISUAL OBSERVATION] Đối chiếu viền, tương phản và hướng ảnh bằng cảnh xem trước.",
    "[NOT TESTED] Silhouette cuối, khoảng hở animation và các thông số production.",
  ].join("\n");
}

function loadAsset(asset) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth === asset.size[0] && img.naturalHeight === asset.size[1]) resolve(img);
      else reject(new Error(`Kích thước không khớp: ${asset.file}`));
    };
    img.onerror = () => reject(new Error(`Không tải được: ${asset.file}`));
    img.src = `/assets/${asset.file}`;
  });
}

buildPositionControls();
resetAll();
for (const [id, setValue] of [
  ["scene-select", (value) => { scene = value; }],
  ["costume-select", (value) => { costume = value; }],
  ["grid-select", (value) => { grid = Number(value); }],
]) {
  $(id).addEventListener("change", (event) => {
    setValue(event.currentTarget.value);
    syncControls();
    render();
  });
}
for (const input of $("controls").querySelectorAll("[data-toggle]")) {
  input.addEventListener("change", () => {
    toggles[input.dataset.toggle] = input.checked;
    render();
  });
}
$("controls").addEventListener("submit", (event) => event.preventDefault());
$("reset-all").addEventListener("click", resetAll);
$("reset-scene").addEventListener("click", () => {
  layouts[scene] = sceneDefaults(scene);
  syncControls();
  render();
});
$("copy-measurements").disabled = true;
$("copy-measurements").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("measurements").textContent);
    $("copy-status").textContent = "Đã sao chép số đo.";
  } catch {
    $("copy-status").textContent = "Clipboard chưa sẵn sàng. Có thể chọn và sao chép từ bảng số đo.";
    const range = document.createRange();
    range.selectNodeContents($("measurements"));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  }
});
new ResizeObserver(render).observe(canvas);
window.addEventListener("resize", render);
Promise.all(Object.entries(assets).map(async ([id, asset]) => {
  images[id] = await loadAsset(asset);
})).then(() => {
  ready = true;
  $("status").textContent = "Đã tải 6 ảnh v01";
  $("copy-measurements").disabled = false;
  render();
}).catch((error) => {
  $("status").dataset.error = "";
  $("status").textContent = error.message;
});

"use strict";
(() => {
// Approved static composition traced to SPIKE-04 animation-adapter.js.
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



const $ = (id) => document.getElementById(id);
const visible = $("scene");
const game = visible.getContext("2d", { alpha: false });
const recording = document.createElement("canvas");
recording.width = 720;
recording.height = 1280;
const capture = recording.getContext("2d", { alpha: false });
const images = {};
const audio = Spike05Audio.create();
const preview = $("preview");
const consentWords = { pending: "Chưa chọn", allowed: "Đã cho phép ghi cục bộ", refused: "Đã chọn tiếp tục không ghi" };
let loaded = false, capturing = false, marker = null, raf = null, activeBlob = null, url = null, download = null;
let downloadStatus = "Chưa yêu cầu tải";

function markerTimes(duration) {
  return [1, duration / 2, duration - 1];
}

function draw() {
  if (!loaded) return;
  const scene = $("scene-select").value;
  const actors = defaultActors(scene, $("costume").value);
  paintScene(game, images, scene, actors, actors, true);
  if (marker) {
    const elapsed = (performance.now() - marker.at) / 1000;
    const active = marker.times.findIndex((time) => elapsed >= time && elapsed < time + 0.32);
    game.fillStyle = "#18293b";
    game.fillRect(15, 576, 330, 38);
    game.fillStyle = "#f7eee0";
    game.fillRect(22, 601, 316, 2);
    game.fillStyle = "#45deb0";
    game.fillRect(22 + Math.round(Math.min(1, elapsed / marker.duration) * 298), 596, 18, 12);
    if (active !== -1) {
      game.fillStyle = ["#ff6745", "#ffe261", "#52dafa"][active];
      game.fillRect(22, 581, 308, 10);
    }
  }
  capture.imageSmoothingEnabled = false;
  capture.drawImage(visible, 0, 0, recording.width, recording.height);
}

function animate() {
  raf = null;
  draw();
  if (capturing) raf = requestAnimationFrame(animate);
}

function resetPreview() {
  preview.pause();
  preview.removeAttribute("src");
  preview.load();
  if (url) URL.revokeObjectURL(url);
  url = activeBlob = null;
  preview.hidden = true;
}

const controller = Spike05Recording.create({
  canvas: recording, audio, onUpdate: update,
  onStart(duration, at) {
    marker = { duration, at, times: markerTimes(duration) };
    marker.times.forEach((time, index) => audio.tone([440, 660, 880][index], time));
    if (raf === null) animate();
  },
  onStop() {
    marker = null;
    audio.stopTones();
  },
});

function update(state = controller.snapshot()) {
  capturing = state.phase === "STARTING" || state.phase === "RECORDING";
  if (capturing && raf === null) raf = requestAnimationFrame(animate);
  if (!capturing && raf !== null) {
    cancelAnimationFrame(raf);
    raf = null;
    draw();
  }
  $("consent").textContent = consentWords[state.permission];
  $("record-status").textContent = state.error ? state.phase + " · " + state.error : state.phase;
  $("rec-indicator").hidden = state.phase !== "RECORDING";
  $("allow").disabled = $("refuse").disabled = state.busy;
  $("start").disabled = !loaded || state.busy || Boolean(state.output) ||
    state.permission !== "allowed" || audio.state() !== "running";
  $("stop").disabled = state.phase !== "RECORDING";
  $("discard").disabled = !(state.busy || state.output || state.error);
  $("download").disabled = !state.output?.verifiedPlayback || Boolean(download);
  $("duration").options[2].disabled = !state.shortPassed;
  $("enable-audio").disabled = state.busy || audio.state() === "running";
  $("tone").disabled = state.busy || audio.state() !== "running";
  $("audio-off").disabled = state.busy || audio.state() === "off";
  if ((state.output?.blob ?? null) !== activeBlob) {
    resetPreview();
    if (state.output) {
      activeBlob = state.output.blob;
      url = URL.createObjectURL(activeBlob);
      preview.src = url;
      preview.hidden = false;
    }
  }
  $("preview-status").textContent = state.output && state.error ? "Lỗi phát lại · " + state.error
    : state.output?.verifiedPlayback ? "Đã kiểm tra phát lại · " + state.output.container
    : activeBlob ? "Bấm Play để kiểm tra chuyển động và âm thanh trước khi tải." : "Chưa có bản ghi.";
  $("report").textContent = JSON.stringify({
    ...state.report, audioContext: audio.state(), muted: $("mute").checked,
    videoMetadata: activeBlob && preview.videoWidth ? { width: preview.videoWidth, height: preview.videoHeight,
      duration: Number.isFinite(preview.duration) ? preview.duration : null } : null,
    retainedPreviewURL: Boolean(url), downloadStatus,
    capabilities: state.report.capabilities ?? Spike05Recording.capabilities(recording),
  }, null, 2);
}

preview.addEventListener("timeupdate", () => {
  if (activeBlob && !preview.paused && !preview.seeking && preview.currentTime > 0.04 &&
      !controller.snapshot().output?.verifiedPlayback) {
    controller.verifyPlayback({ width: preview.videoWidth, height: preview.videoHeight, duration: preview.duration });
  }
});
preview.addEventListener("loadedmetadata", () => update());
preview.addEventListener("error", () => {
  if (activeBlob && preview.currentSrc === url) controller.playbackError(preview.error?.message || "Không giải mã được video");
});
$("download").addEventListener("click", () => {
  const output = controller.snapshot().output;
  if (!output?.verifiedPlayback || download) return;
  const localURL = URL.createObjectURL(output.blob);
  const link = document.createElement("a");
  link.href = localURL;
  link.download = "chimchim-spike-05a-test." + output.container;
  document.body.append(link);
  link.click();
  link.remove();
  downloadStatus = "Đã gửi yêu cầu tải cho trình duyệt";
  download = { localURL, timer: setTimeout(() => {
    URL.revokeObjectURL(localURL);
    download = null;
    update();
  }, 10000) };
  update();
});
$("allow").addEventListener("click", () => controller.consent("allowed"));
$("refuse").addEventListener("click", () => controller.consent("refused"));
$("detect").addEventListener("click", () => {
  for (const option of Array.from($("mime").options).slice(1)) {
    const supported = Spike05Recording.capabilities(recording).mime[option.value];
    option.textContent = option.value + (supported === true ? " · API hỗ trợ" : supported === false ? " · API từ chối" : " · chưa rõ");
  }
  update();
});
$("start").addEventListener("click", () => {
  if (!loaded) return;
  downloadStatus = "Chưa yêu cầu tải";
  draw();
  controller.start({ seconds: Number($("duration").value), mime: $("mime").value });
});
$("stop").addEventListener("click", () => controller.stop());
$("discard").addEventListener("click", () => { controller.clear(); $("duration").value = "5"; });
$("enable-audio").addEventListener("click", async () => {
  try { await audio.enable(); $("status").textContent = "Audio thử đã bật"; }
  catch (error) { $("status").textContent = error.message; }
  update();
});
$("audio-off").addEventListener("click", async () => { await audio.close(); update(); });
$("tone").addEventListener("click", () => audio.tone());
$("mute").addEventListener("change", () => { audio.mute($("mute").checked); update(); });
for (const id of ["scene-select", "costume"]) $(id).addEventListener("change", () => {
  $("scene-title").textContent = scenes[$("scene-select").value].title;
  draw();
});
for (const mime of Spike05Recording.MIMES) $("mime").add(new Option(mime, mime));
$("test").addEventListener("click", async () => {
  $("tests").textContent = "Đang chạy…";
  $("tests").textContent = Spike05Tests.format(await Spike05Tests.run());
});
document.addEventListener("visibilitychange", () => { if (document.hidden) controller.stop(); });
window.addEventListener("pagehide", () => {
  controller.clear();
  if (download) {
    clearTimeout(download.timer);
    URL.revokeObjectURL(download.localURL);
    download = null;
  }
  audio.close().catch(() => {});
});
window.addEventListener("pageshow", (event) => { if (event.persisted) { draw(); update(); } });

Promise.all(Object.entries(assets).map(([id, asset]) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => {
    if (image.naturalWidth !== asset.size[0] || image.naturalHeight !== asset.size[1]) reject(Error("Sai kích thước " + id));
    else { images[id] = image; resolve(); }
  };
  image.onerror = () => reject(Error("Thiếu hình " + id));
  image.src = "/assets/" + asset.file;
}))).then(() => {
  loaded = true;
  $("status").textContent = "Sáu ảnh v01 đã sẵn sàng";
  draw();
  $("detect").click();
}).catch((error) => { $("status").textContent = error.message; });
update();

})();

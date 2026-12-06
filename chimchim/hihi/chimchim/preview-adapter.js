import { Playback, createRenderLoop, defaultActors, fixtureActor, frameAt, getResponse,
  paintScene, readPng, scanBounds, validateManifest } from "./renderer.js";
import { createEffects, paintCurtain } from "./vfx.js";
import { createBattlePresentation } from "./battle-presentation.js";
import { createGameAudio } from "./game-audio.js";
import { CARD_FONT, cardCanvas, loadCardFonts, paintLetter, setCardBackground } from "./birthday-card.js";

export const costumes = [
  ["S01", "Váy đỏ", "selection-red-dress"],
  ["S02", "Taekwondo", "selection-taekwondo"],
  ["S03", "Đồng phục Việt Đức", "selection-viet-duc"],
];
export const copy = {
  opening1: "Chào mừng đến với",
  opening2: "Hành trình của sinh viên năm nhất ngành Y",
  journey: "Bắt đầu hành trình của bạn nhé",
  tutorial: "Đọc câu hỏi rồi chọn một trong hai đáp án. Bạn có 10 giây để trả lời.",
  defeat: "Bạn chưa đủ tư cách để làm Bác sĩ. Hãy bắt đầu lại hành trình của mình",
  victory: "Chúc mừng, Bạn đã đủ tư cách để trở thành sinh viên năm 2 ngành Y",
  victoryNote: "Còn lâu mới làm bác sĩ được nhé",
  surprise: "Sau đây là bất ngờ nhỏ dành cho bạn",
};
const questions = {
  Q1: ["Bạn đã bao giờ trốn tiết chưa?", "Chưa", "Rồi"],
  sub: ["Bạn đã học bù chưa?", "Rồi", "Chưa"],
  Q2: ["Game chơi vui không?", "Vui", "Chán"],
  Q3: ["Người làm ra game này đẹp trai không?", "Rất đẹp trai", "Xàm à?"],
};
const { REQUEST, MIMES, capabilities, containerOf } = Spike05Recording;
const ENVELOPE_MS = 1750;
const LETTER_REVEAL_MS = 650;
const environmentPatches = {
  S05: { x: [[104, 123, 16, 54], [246, 123, 18, 52]] },
  S06: { x: [[0, 219, 15, 22], [346, 220, 14, 23]], y: [[164, 565, 30, 11], [167, 599, 23, 10]] },
};
const clock = Spike05BGame.createClock(() => performance.now());

function wrapLines(ctx, value, width) {
  const lines = [""];
  for (const word of value.split(" ")) {
    const line = lines.at(-1);
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

function label(ctx, value, x, y, w, h, size = 14, color = "#fff1db", fill = "#26374c") {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.font = "bold " + size + "px " + CARD_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapLines(ctx, value, w - 14);
  ctx.fillStyle = color;
  lines.forEach((line, index) => ctx.fillText(line, x + w / 2,
    y + h / 2 + (index - (lines.length - 1) / 2) * (size + 3), w - 10));
}

function drawContinueButton(ctx, y, width) {
  const x = (360 - width) / 2;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, width - 2, 42, 3);
  ctx.fillStyle = "#633d35";
  ctx.fill();
  ctx.fillStyle = "#3f2733";
  ctx.fillRect(x + 3, y + 39, width - 6, 3);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e5b66c";
  ctx.stroke();
  ctx.font = "bold 13px " + CARD_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff1db";
  ctx.fillText("Tiếp tục", 180, y + 22);
}

function drawCaptureIntro(ctx, fullText, visibleText, showCaret) {
  const y = 218, lineHeight = 27;
  ctx.save();
  ctx.font = "bold 22px " + CARD_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#1b1323";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 2;
  const lines = wrapLines(ctx, fullText, 280);
  let remaining = visibleText.length;
  for (const [index, line] of lines.entries()) {
    const center = y + (index + .5) * lineHeight;
    const text = line.slice(0, Math.max(0, remaining));
    const isLast = index === lines.length - 1;
    ctx.fillStyle = "#fff1db";
    if (showCaret && isLast) {
      const halfCaret = ctx.measureText(" ▸").width / 2;
      ctx.fillText(text, 180 - halfCaret, center);
      ctx.fillStyle = "#e5b66c";
      ctx.fillText(" ▸", 180 + ctx.measureText(text).width / 2, center);
    } else if (text) ctx.fillText(text, 180, center);
    remaining -= line.length + 1;
  }
  ctx.restore();
  ctx.save();
  drawContinueButton(ctx, y + lines.length * lineHeight + 14, 84);
  ctx.restore();
}

function drawCaptureTutorial(ctx) {
  const x = 29, y = 160, width = 302, padding = 17, gap = 11;
  ctx.save();
  ctx.font = "15px " + CARD_FONT;
  const lines = wrapLines(ctx, copy.tutorial, width - 2 * padding);
  const buttonY = y + padding + 24 + gap + lines.length * 20 + gap;
  const height = buttonY + 44 + padding - y;
  ctx.fillStyle = "rgba(20, 14, 26, .6)";
  ctx.fillRect(x - 3, y + 8, width + 6, height + 8);
  ctx.fillStyle = "#633d35";
  ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
  ctx.fillStyle = "#fff1db";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "#e5b66c";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + .5, y + .5, width - 1, height - 1);
  ctx.strokeRect(x + 2.5, y + 2.5, width - 5, height - 5);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#301f25";
  ctx.font = "bold 19px " + CARD_FONT;
  ctx.fillText("Hướng dẫn trận đầu", 180, y + padding + 12);
  ctx.font = "15px " + CARD_FONT;
  lines.forEach((line, index) => ctx.fillText(line, 180, y + padding + 24 + gap + (index + .5) * 20));
  drawContinueButton(ctx, buttonY, width - 2 * padding);
  ctx.restore();
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export function createPreview(canvas, update) {
  const images = {}, ornaments = {}, clips = new Map(), idle = new Playback();
  const effects = createEffects();
  const presentation = createBattlePresentation(Playback);
  const battleClips = new Map();
  let heroReactionAt = -Infinity, monsterReactionAt = -Infinity, monsterVictoryAt = 0;
  const mask = document.createElement("canvas");
  mask.width = 360;
  mask.height = 640;
  const maskCtx = mask.getContext("2d", { willReadFrequently: true });
  let resolutionId = 0;
  const backdrop = document.createElement("canvas");
  backdrop.width = 360;
  backdrop.height = 640;
  const bg = backdrop.getContext("2d", { alpha: false });
  const game = canvas.getContext("2d", { alpha: false });
  const capture = document.createElement("canvas");
  capture.width = REQUEST.width;
  capture.height = REQUEST.height;
  const captureCtx = capture.getContext("2d", { alpha: false });
  const audio = createGameAudio();
  let audioAssets;
  let muted = false, stage = "loading", paused = false, costume = "S01", transition = null;
  let entered = 0, revealed = false, firstFight = true, player = 5, monster = 3;
  let question, phase, answers = [], answer = "", result, deadline = 0, endAt = 0;
  let loadError = "", loadToken = 0, audioEnable = null;
  let letterOpenedAt = -Infinity, battleAttemptId = 0;
  let finalCardAt = null, cardReady = false, captureTrack = null;
  let cardImage, cardImageReveal;
  try { muted = localStorage.getItem("chimchim-mute") === "true"; } catch {}
  audio.mute(muted);

  function enableAudio() {
    const attempt = audio.enable().catch(() => {});
    audio.load(audioAssets);
    audioEnable = attempt;
    void attempt.then(() => { if (audioEnable === attempt) audioEnable = null; });
    return audioEnable;
  }

  async function open({ owned, wire, ended, markStartup }) {
    const caps = capabilities(capture);
    if (!caps.canvasCapture || !caps.audioContext || !caps.mediaStream || !caps.recorder) {
      throw Error("Trình duyệt hiện tại chưa hỗ trợ ghi hình trò chơi");
    }
    if (audio.state() !== "running") await (audioEnable ?? enableAudio());
    if (owned.metrics().released) return;
    markStartup("audioReadyMs");
    const sound = audio.capture();
    owned.attachAudio(sound);
    const tracks = capture.captureStream(REQUEST.fps).getVideoTracks();
    owned.attachVideo(tracks);
    captureTrack = tracks[0] ?? null;
    const track = captureTrack;
    owned.own(() => { if (captureTrack === track) captureTrack = null; });
    if (tracks.length !== 1) throw Error("Không tạo được video track");
    owned.listen(tracks[0], "ended", ended);
    owned.listen(sound.track, "ended", ended);
    const stream = new MediaStream([tracks[0], sound.track]);
    const { videoBitsPerSecond, audioBitsPerSecond } = REQUEST;
    const probe = document.createElement("video");
    for (const mimeType of [...MIMES.filter(mime => caps.mime[mime] !== false && probe.canPlayType(mime)), ""]) {
      let recorder;
      try {
        recorder = new MediaRecorder(stream, { videoBitsPerSecond, audioBitsPerSecond,
          ...(mimeType && { mimeType }) });
      } catch { continue; }
      wire(recorder);
      drawCapture("opening1");
      recorder.start(500);
      markStartup("startCalledMs");
      tracks[0].requestFrame?.();
      return;
    }
    throw Error("Không có định dạng ghi hình phù hợp");
  }

  async function inspect(blob, owned) {
    const container = await containerOf(blob);
    if (!container || (blob.type && blob.type.split(";")[0] !== "video/" + container) ||
        owned.metrics().released) throw Error("Không xác minh được bản ghi");
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const url = URL.createObjectURL(blob);
      video.muted = true;
      video.playsInline = true;
      let finished = false;
      const timer = setTimeout(() => finish(Error("Quá hạn xác minh phát lại")), 3200);
      owned.own(() => finish(Error("Đã hủy kiểm tra bản ghi")));
      function finish(error) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        const width = video.videoWidth, height = video.videoHeight;
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
        if (error || width !== capture.width || height !== capture.height) {
          reject(error ?? Error("Sai kích thước video"));
          return;
        }
        resolve({ container, mime: blob.type, width, height, bytes: blob.size });
      }
      video.addEventListener("error", () => finish(Error("Không phát được bản ghi")), { once: true });
      video.addEventListener("timeupdate", () => { if (video.currentTime > .02) finish(); });
      video.src = url;
      video.play().catch(finish);
    });
  }

  const media = Spike05BLifecycle.create({
    open, inspect, onChange: () => refresh(),
    startEvent: "OPENING_READY", finishEvent: "CARD_FRAME_READY", completionReason: "card",
    limits: { ...Spike05BResources.LIMITS, maxMediaMs: 120000, maxWallMs: 240000, maxBytes: 48 * 1024 * 1024 },
  });
  const sendMedia = (type, extra = {}) => media.emit({
    type, activeMs: clock.now(), battleAttemptId: battleAttemptId || null, ...extra,
  });
  function mark(ctx, name, x, y, size) {
    if (ornaments[name]) ctx.drawImage(ornaments[name], x, y, size, size);
  }

  function drawEnvelope(ctx, progress) {
    const x = 54, y = 242, w = 252, h = 163;
    ctx.fillStyle = "#742f43";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fff8e9";
    const lift = 90 * Math.max(0, (progress - .26) / .74);
    ctx.fillRect(x + 27, y + 16 - lift, w - 54, 112);
    ctx.fillStyle = "#eed5b2";
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w / 2, y + h * .57); ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f5e4c8";
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y);
    ctx.lineTo(x + w / 2, y + h * .57 * Math.cos(Math.PI * Math.min(1, progress * 2.65)));
    ctx.closePath(); ctx.fill();
    if (progress < .14) {
      ctx.fillStyle = "#8c3e52";
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * .55, 13, 0, Math.PI * 2); ctx.fill();
    }
    label(ctx, progress > 0 ? "Đang mở phong bì" : "Mở phong bì", 82, 433, 196, 32);
  }

  function drawCapture(captureStage = stage) {
    captureCtx.imageSmoothingEnabled = false;
    const source = captureStage === "opening1" && stage === "recording-start" ? images.opening : canvas;
    captureCtx.drawImage(source, 0, 0, capture.width, capture.height);
    captureCtx.save();
    captureCtx.scale(2, 2);
    if (["opening1", "opening2", "journey", "surprise"].includes(captureStage)) {
      const line = captureStage === stage ? snapshot().line : reduced.matches ? copy[captureStage] : "";
      drawCaptureIntro(captureCtx, copy[captureStage], line, line === copy[captureStage]);
    } else if (captureStage === "tutorial") {
      drawCaptureTutorial(captureCtx);
    } else if (["envelope", "unseal"].includes(captureStage)) {
      drawEnvelope(captureCtx, captureStage === "unseal" ? snapshot().envelopeProgress : 0);
    } else if (captureStage === "card") {
      const reveal = snapshot().letterReveal;
      if (cardImageReveal !== reveal) {
        if (cardImage) paintLetter(cardImage, reveal);
        else cardImage = cardCanvas({ reveal });
        cardImageReveal = reveal;
      }
      captureCtx.imageSmoothingEnabled = true;
      captureCtx.drawImage(cardImage, 18, 115, 324, 405);
    } else if (captureStage === "battle") {
      for (const [x, current, max, color] of [[18, player, 5, "#e99575"], [208, monster, 3, "#b6a0e2"]]) {
        captureCtx.fillStyle = "#251d2a";
        captureCtx.fillRect(x, 34, 134, 24);
        const w = (126 - (max - 1) * 2) / max;
        for (let i = 0; i < max; i++) {
          captureCtx.fillStyle = i < current ? color : "#7b6775";
          captureCtx.fillRect(x + 4 + i * (w + 2), 38, w, 16);
        }
      }
      const view = snapshot();
      if (view.line) {
        label(captureCtx, view.line, 174, 185, 164, 72, 13, "#301f25", "#fff1db");
        mark(captureCtx, "dialogue", 175, 186, 15);
      }
      if (view.answer) {
        label(captureCtx, view.answer, 22, 270, 164, 62, 13, "#301f25", "#fff1db");
        mark(captureCtx, "dialogue", 23, 271, 15);
      }
      if (view.seconds !== null) {
        label(captureCtx, String(view.seconds), 148, 76, 64, 32, 16, "#fff1db",
          view.seconds <= 3 ? "#a53e4a" : "#26374c");
        view.answers.forEach((name, index) => {
          const x = 18 + index * 170;
          label(captureCtx, name, x, 546, 154, 46);
          mark(captureCtx, "button", x + 1, 547, 9);
        });
      }
    } else if (captureStage === "selection") {
      label(captureCtx, "Chọn trang phục", 30, 24, 300, 42, 17);
      costumes.forEach(([id, name], index) => {
        const x = 24 + index * 107;
        label(captureCtx, name, x, 526, 98, 36,
          12, id === costume ? "#301f25" : "#fff1db", id === costume ? "#e5b66c" : "#633d35");
        mark(captureCtx, "button", x + 1, 527, 9);
        if (id === costume) mark(captureCtx, "selected", x + 86, 515, 16);
      });
      label(captureCtx, "Hoàn thành", 105, 576, 150, 36);
      mark(captureCtx, "button", 106, 577, 9);
    } else if (["start", "defeat", "ko", "victory", "victory-wait"].includes(stage)) {
      const line = stage === "start" ? "START!" : stage === "ko" ? "K.O." : stage === "victory-wait" ? copy.victory : snapshot().line;
      label(captureCtx, line, 38, 200, 284, 114, 16);
      if (stage === "defeat") {
        label(captureCtx, "Chơi lại", 44, 336, 126, 36);
        label(captureCtx, "Thoát", 190, 336, 126, 36);
      }
      if (stage.startsWith("victory")) label(captureCtx, copy.victoryNote, 38, 314, 284, 50);
    }
    if (transition && stage !== "consent" && transition.next !== "consent") {
      const progress = Math.min(1, Math.max(0, (clock.now() - transition.at) / 750));
      paintCurtain(captureCtx, progress, transition.circle);
    }
    captureCtx.restore();
  }

  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("vi") : null;
  const segments = text => segmenter ? Array.from(segmenter.segment(text), item => item.segment) : Array.from(text);
  const textFrames = Object.fromEntries(["opening1", "opening2", "journey", "surprise"]
    .map(key => [key, segments(copy[key])]));
  const snapshot = () => {
    const letters = textFrames[stage];
    const count = revealed || reduced.matches ? letters?.length : Math.floor((clock.now() - entered) / 40);
    const seconds = stage === "battle" && phase === "answers" ? Math.max(0, Math.ceil((deadline - clock.now()) / 1000)) : null;
    const battleLine = phase === "special" ? result?.special :
      phase === "question" ? segments(questions[question][0]).slice(0, Math.floor((clock.now() - entered) / 40)).join("") :
      phase === "answers" ? questions[question][0] : "";
    return { stage, paused, costume, transition: transition ? Math.min(1, (clock.now() - transition.at) / 750) : null,
      circle: transition?.circle,
      envelopeProgress: stage === "unseal" ? Math.min(1, (clock.now() - entered) / ENVELOPE_MS) : 0,
      letterReveal: reduced.matches ? 3 : Math.min(3, 1 + Math.floor(2 * (clock.now() - letterOpenedAt) / LETTER_REVEAL_MS)),
      muted, player, monster, loadError, cardReady, media: media.snapshot(),
      line: letters ? letters.slice(0, count).join("") : stage === "battle" ? battleLine : copy[stage] ?? "",
      revealing: Boolean(letters && count < letters.length), answers, seconds, answer: phase === "response" && stage === "battle" ? answer : "" };
  };

  function animatedActor(base, resource, index, floating = 0) {
    const { clip, bounds } = resource;
    return fixtureActor(clip.frames[index], { ...base.position, ax: null, ay: null,
      float: floating, scale: clip.displayScale }, bounds[index], base);
  }

  function monsterActor(base, now, sample) {
    const idle = clips.get("monster");
    let resource = idle, elapsed = now;
    if (sample?.resource === clips.get("MON-AN04") && sample?.resource) {
      resource = sample.resource;
      elapsed = sample.elapsed;
    } else if (["ko", "defeat"].includes(stage)) {
      resource = clips.get("MON-AN07");
      elapsed = now - monsterVictoryAt;
    } else if (stage === "battle" && now - monsterReactionAt < clips.get("MON-AN05").clip.total) {
      resource = clips.get("MON-AN05");
      elapsed = now - monsterReactionAt;
    } else if (stage === "battle" && phase === "special") {
      resource = clips.get("MON-AN03");
      elapsed = now - (endAt - 2500);
    } else if (stage === "battle" && ["question", "answers"].includes(phase)) {
      resource = clips.get("MON-AN02");
      elapsed = now - entered;
    }
    const index = frameAt(resource.clip, reduced.matches && resource.clip.playbackMode === "loop" ? 0 : elapsed);
    const offset = base.offset + (reduced.matches ? 0 : Math.round(2 * Math.sin(now / 650)));
    return { actor: animatedActor(base, resource, index, offset), sheet: resource.sheet };
  }

  function sceneImages(key, now) {
    if (reduced.matches) return images;
    const source = images[key];
    bg.imageSmoothingEnabled = false;
    bg.drawImage(source, 0, 0);
    for (const [axis, regions] of Object.entries(environmentPatches[key])) {
      regions.forEach(([x, y, w, h], index) => {
        const period = key === "S05" ? 4600 : axis === "x" ? 5400 : 3600;
        const step = Math.round(Math.sin(now * 2 * Math.PI / period + index * 1.5));
        if (!step) return;
        bg.save();
        bg.beginPath();
        bg.rect(x + 2, y + 2, w - 4, h - 4);
        bg.clip();
        bg.drawImage(source, x, y, w, h, x + (axis === "x" ? step : 0),
          y + (axis === "y" ? step : 0), w, h);
        bg.restore();
      });
    }
    if (key === "S05") {
      bg.fillStyle = "#fff0b6";
      [[145, 286], [176, 275], [219, 290], [161, 313], [207, 319]].forEach(([x, y], index) => {
        const wave = now / 1000 + index;
        bg.globalAlpha = .16 + .12 * Math.sin(wave);
        bg.fillRect(x + Math.round(2 * Math.sin(wave)), y - Math.round(3 * Math.sin(wave * .7)), 1, 1);
      });
      bg.globalAlpha = 1;
    }
    if (key === "S06" && images.cloud) {
      bg.save();
      bg.beginPath();
      bg.rect(0, 108, 360, 48);
      bg.clip();
      const x = Math.round(24 + 26 * (1 + Math.sin(now / 7500)));
      bg.drawImage(images.cloud, x, 117);
      bg.restore();
    }
    return { ...images, [key]: backdrop };
  }

  function monsterPixels() {
    const { actor: { frame, source }, sheet } = monsterActor(defaultActors("battle", costume)[1], clock.now());
    maskCtx.clearRect(0, 0, mask.width, mask.height);
    maskCtx.imageSmoothingEnabled = false;
    maskCtx.drawImage(sheet, source.x, source.y, source.width, source.height, ...frame);
    const { data } = maskCtx.getImageData(0, 0, 360, 640);
    const pixels = [];
    for (let y = 344; y < 557; y += 8) {
      for (let x = 202; x < 360; x += 8) {
        const i = (y * 360 + x) * 4;
        if (data[i + 3] >= 128) pixels.push([x, y, `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`]);
        if (pixels.length === 96) return pixels;
      }
    }
    return pixels;
  }
  function react(now, monsterHit, counter = false) {
    effects.start("reaction", now, {
      x: monsterHit ? 282 : 78, y: monsterHit ? 447 : 463, direction: monsterHit ? -1 : 1,
      owner: `${resolutionId}:${counter ? "counter" : "resolve"}`,
    });
  }
  function enter(next) {
    const previous = stage;
    stage = next;
    entered = clock.now();
    revealed = false;
    if (next !== "battle") presentation.cancel();
    if (next === "ko") monsterVictoryAt = entered;
    effects.enter(next, next === "ko" || next === "victory");
    if (next === "victory" && !reduced.matches) {
      effects.start("dissolve", entered, { pixels: monsterPixels() });
      effects.start("fireworks", entered);
      effects.start("confetti", entered);
    }
    if (next === "card" && previous === "unseal") {
      letterOpenedAt = entered;
      effects.start("birthday", entered, { x: 180, y: 126 });
    }
    if (next === "selection") resetIdle();
    if (next === "start") battleAttemptId++;
    if (next === "opening1") audio.startMusic();
    if (next === "card" && previous === "unseal") {
      finalCardAt = null;
      cardReady = false;
      cardImageReveal = undefined;
    }
  }
  function go(next, circle = false) {
    if (transition) return;
    if (reduced.matches) enter(next);
    else transition = { next, circle, at: clock.now(), swapped: false };
  }
  function resetIdle() {
    idle.reset(clips.get(costume)?.clip);
    idle.resume(clock.now());
  }
  function resetBattle() {
    presentation.cancel();
    heroReactionAt = monsterReactionAt = -Infinity;
    player = 5;
    monster = 3;
    question = "Q1";
    phase = null;
    answer = "";
  }
  function nextQuestion(id, now) {
    question = id;
    phase = "question";
    entered = now;
    const [, yes, no] = questions[id];
    answers = Math.random() < .5 ? [yes, no] : [no, yes];
  }
  function lock(index, now) {
    if (phase !== "answers") return;
    const timeout = now >= deadline;
    if (!timeout && ![0, 1].includes(index)) return;
    resolutionId++;
    if (!timeout) audio.play("answer-confirmation");
    answer = timeout ? "" : answers[index];
    const good = answer === questions[question][1];
    result = { good, next: good ? ({ Q1: "Q2", sub: "Q2", Q2: "Q3", Q3: "Q3" })[question] : question,
      special: !good && question === "Q1" && !timeout ? "Chưa đủ đạo đức làm bác sĩ" :
        !good && question === "sub" ? "Bạn không nên làm Bác sĩ" : "",
      counter: !good && question === "sub" };
    if (!good && question === "Q1" && !timeout) result.next = "sub";
    if (result.counter) result.next = "Q2";
    phase = timeout ? "resolve" : "response";
    endAt = now + (timeout ? 360 : 1000);
    if (timeout) startPresentation(now, false);
  }

  function tick() {
    const now = clock.now(), age = now - entered;
    if (!paused && transition) {
      const t = transition;
      if (!t.swapped && (reduced.matches || now - t.at >= 375)) {
        t.swapped = true;
        enter(t.next);
      }
      if (reduced.matches || now - t.at >= 750) transition = null;
    }
    if (!paused && !transition) {
      if (stage === "recording-start" && !["ARMED", "STARTING"].includes(media.snapshot().phase)) {
        enter("opening1");
      } else if (stage === "arena") {
        enter(firstFight ? "tutorial" : "start");
        if (firstFight) sendMedia("MARK", { name: "tutorial" });
      } else if (stage === "start" && age >= 1000) {
        enter("battle");
        nextQuestion("Q1", now);
      } else if (stage === "battle") tickBattle(now);
      else if (stage === "ko" && age >= 1500) enter("defeat");
      else if (stage === "victory" && age >= 4500) enter("surprise");
      else if (stage === "unseal" && age >= ENVELOPE_MS) enter("card");
    }
    draw(now);
    const mediaPhase = media.snapshot().phase;
    const recording = mediaPhase === "RECORDING";
    if (recording && !paused && stage !== "export") drawCapture();
    if (!paused && stage === "card" && !cardReady && snapshot().letterReveal === 3) {
      if (recording && finalCardAt === null) {
        captureTrack?.requestFrame?.();
        finalCardAt = now;
      }
      if (mediaPhase !== "PAUSED" && (!recording || now - finalCardAt >= 300)) {
        cardReady = true;
        if (recording) sendMedia("CARD_FRAME_READY", { name: "card" });
      }
    }
    render();
    return !document.hidden && !paused && (transition || effects.pending(now) ||
      (stage === "card" && !cardReady) || ["opening1", "opening2", "selection", "journey",
      "recording-start", "arena", "tutorial", "start", "battle", "ko", "victory", "surprise", "unseal"].includes(stage));
  }

  function startPresentation(now, hero, counter = false) {
    const id = resolutionId;
    const currentPhase = phase;
    const key = "battle-0" + (7 - monster);
    const resource = hero ? battleClips.get(costume)?.get(key) : clips.get("MON-AN04");
    const valid = () => stage === "battle" && resolutionId === id && currentPhase === phase;
    presentation.start(now, { resource, hero, reduced: reduced.matches,
      impactDelay: hero ? 0 : 360,
      onRelease: hero ? undefined : at => {
        if (!valid()) return;
        effects.start("magic", at, { x: 276, y: 408, direction: -1, owner: id });
      },
      onCue(at) {
        if (!valid()) return;
        if (hero) effects.start("arcadeImpact", at, { x: 282, y: 437, owner: id });
        if (hero) { monster--; monsterReactionAt = at; }
        else { player--; heroReactionAt = at; }
        if (hero) {
          audio.play({ "battle-04": "arcade-action-01", "battle-05": "arcade-action-02",
            "battle-06": "arcade-finisher" }[key]);
        }
        react(at, hero, counter);
      },
      onComplete(at) {
        if (!valid()) return;
        if (!counter && result.special) {
          phase = "special";
          endAt = at + 2500;
        } else complete(at);
      },
    });
  }

  function tickBattle(now) {
    if (phase === "question" && (reduced.matches || now - entered >= segments(questions[question][0]).length * 40)) {
      phase = "answers";
      deadline = now + 10000;
    } else if (phase === "answers") {
      if (now >= deadline) lock(-1, now);
    } else if (phase === "response" && now >= endAt) {
      phase = "resolve";
      startPresentation(now, result.good);
    } else if (phase === "resolve" || phase === "counter") {
      presentation.tick(now);
    } else if (phase === "special" && now >= endAt) {
      if (result.counter && player > 0) {
        phase = "counter";
        startPresentation(now, true, true);
      } else complete(now);
    }
  }

  function complete(now) {
    if (player === 0) { enter("ko"); sendMedia("MARK", { name: "defeat" }); }
    else if (monster === 0) { enter("victory"); sendMedia("MARK", { name: "victory" }); }
    else nextQuestion(result.next, now);
  }

  function draw(now) {
    if (!images.S05 || !images.S06 || !clips.has("monster")) return;
    if (stage === "selection") {
      const [base] = defaultActors("selection", costume);
      const resource = clips.get(costume);
      if (!reduced.matches && !paused) idle.tick(now);
      const index = reduced.matches ? 0 : frameAt(resource.clip, idle.elapsed);
      const actor = animatedActor(base, resource, index);
      paintScene(game, { ...sceneImages("S05", now), fixture: resource.sheet }, "selection", [actor], [base], true);
    } else if (["arena", "tutorial", "start", "battle", "ko", "defeat", "victory", "victory-wait"].includes(stage)) {
      const actors = defaultActors("battle", costume);
      const victory = stage.startsWith("victory");
      const dissolve = effects.progress("dissolve", now);
      const sample = presentation.sample(now);
      const wardrobe = battleClips.get(costume);
      const terminal = victory ? "battle-09" : ["ko", "defeat"].includes(stage) ? "battle-08" : null;
      const reaction = wardrobe?.get("battle-07");
      const reacting = reaction && now - heroReactionAt < reaction.clip.total;
      const alternate = terminal ? wardrobe?.get(terminal) : reacting ? reaction : null;
      const pose = (phase === "resolve" && !result?.good ? null : sample?.resource) ??
        alternate ?? wardrobe?.get("battle-03");
      const base = actors[0];
      const advance = sample?.advance ?? 0;
      const playerBase = { ...base, position: { ...base.position, x: base.position.x + advance },
        core: [base.core[0] + advance, ...base.core.slice(1)] };
      const elapsed = sample?.resource && sample.resource === pose ? sample?.elapsed ?? 0 :
        terminal ? now - entered : reacting && alternate && alternate === pose ? now - heroReactionAt : now;
      const frame = pose ? frameAt(pose.clip, reduced.matches && pose.clip.playbackMode === "loop" ? 0 : elapsed) : null;
      const hero = pose && frame !== null ? { ...animatedActor(playerBase, pose, frame), image: "hero" } : base;
      const opponent = victory ? null : monsterActor(actors[1], now, sample);
      const visible = opponent ? [hero, opponent.actor] : [hero];
      const shadows = victory && (reduced.matches || dissolve >= .8) ? [playerBase] : [playerBase, actors[1]];
      paintScene(game, { ...sceneImages("S06", now), fixture: opponent?.sheet, hero: pose?.sheet },
        "battle", visible, shadows, true);
      if (victory && !reduced.matches && dissolve < 1) {
        const tile = 12;
        for (let y = 310; y < 590; y += tile) {
          for (let x = 160; x < 360; x += tile) {
            if (((x * 13 + y * 41) % 101) / 101 >= dissolve) {
              game.drawImage(mask, x, y, tile, tile, x, y, tile, tile);
            }
          }
        }
      }
    } else if (["opening1", "opening2"].includes(stage) && images.opening) {
      game.drawImage(images.opening, 0, 0, 360, 640);
    } else {
      game.fillStyle = "#39283d";
      game.fillRect(0, 0, 360, 640);
    }
    effects.draw(game, now, reduced.matches, stage);
  }

  const loop = createRenderLoop(requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), tick);
  function render() {
    const view = snapshot();
    audio.setVideoPreview(view.stage === "export" && Boolean(view.media.output));
    update(view);
  }
  function refresh() {
    render();
    if (!paused && !document.hidden) loop.start();
  }
  function pause(hidden = false) {
    if (paused || stage === "loading") return;
    paused = true;
    if (!cardReady) finalCardAt = null;
    clock.pause();
    if (stage === "selection") idle.pause(clock.now());
    audio.pause();
    sendMedia(hidden ? "HIDDEN" : "PAUSE");
    loop.stop();
  }
  function resume() {
    if (document.hidden || !paused) return;
    paused = false;
    clock.resume();
    if (stage === "selection") idle.resume(clock.now());
    audio.resume();
    sendMedia("RESUME");
    void enableAudio();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause(true);
      sendMedia("HIDDEN");
    } else sendMedia("VISIBLE");
    refresh();
  });
  addEventListener("pagehide", () => { sendMedia("RESET"); loop.stop(); void audio.close(); });
  addEventListener("pageshow", event => { if (event.persisted) location.reload(); });

  async function load() {
    const token = ++loadToken;
    loadError = "";
    enter("loading");
    refresh();
    try {
      const registry = await (await getResponse(new URL("assets/art-registry.json", document.baseURI))).json();
      if (registry.version !== 1) throw Error("Unsupported art registry version");
      const assets = registry.assets;
      audioAssets = registry.audio;
      audio.load(audioAssets);
      const loadClip = async (id, asset) => {
        const [sheet, response] = await Promise.all([readPng(asset.image), getResponse(asset.manifest)]);
        const manifest = validateManifest((await response.text()).replace(/^\uFEFF/, ""), sheet.width, sheet.height);
        const clip = manifest.animations.find(item => item.id === asset.animationId);
        if (manifest.assetId !== asset.animationId || !clip || !asset.image.endsWith("/" + manifest.image)) {
          throw Error("Animation manifest does not match " + id);
        }
        const probe = document.createElement("canvas");
        probe.width = sheet.width;
        probe.height = sheet.height;
        const ctx = probe.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(sheet, 0, 0);
        const resource = { sheet, clip, bounds: clip.frames.map(({ rect: r }) => scanBounds(ctx, r.x, r.y, r.width, r.height)) };
        clips.set(id, resource);
        return resource;
      };
      await Promise.all([
        loadCardFonts(),
        readPng(assets.card.image).then(setCardBackground),
        ...["dialogue", "button", "selected"].map(async id => { ornaments[id] = await readPng(assets[id].image); }),
        ...["S01", "S02", "S03", "S04", "S05", "S06", "opening"].map(async id => {
          images[id] = await readPng(assets[id].image);
        }),
        ...costumes.map(([id, , key]) => loadClip(id, assets[key])),
        loadClip("monster", assets["monster-idle"]),
        ...["02", "03", "04", "05", "07"].map(number => {
          const key = "mon-an" + number;
          return loadClip(key.toUpperCase(), assets[key]);
        }),
        readPng(assets["vinuni-cloud"].image).then(image => { images.cloud = image; }),
        ...Object.entries(assets).filter(([id]) => /^battle-0[3-9]-/.test(id)).map(async ([id, asset]) => {
          const slot = { "red-dress": "S01", taekwondo: "S02", "viet-duc": "S03" }[asset.costume];
          if (!battleClips.has(slot)) battleClips.set(slot, new Map());
          battleClips.get(slot).set(id.slice(0, 9), await loadClip(id, asset));
        }),
      ]);
      for (const [costumeId] of costumes) {
        if (battleClips.get(costumeId)?.size !== 7) throw Error("Incomplete Battle wardrobe " + costumeId);
      }
      if (token !== loadToken) return;
      enter("consent");
    } catch (error) {
      if (token === loadToken) loadError = error.message;
    }
    refresh();
  }
  function act(type, value) {
    if (type === "mute") {
      muted = !muted;
      audio.mute(muted);
      try { localStorage.setItem("chimchim-mute", String(muted)); } catch {}
      if (!muted) void enableAudio();
    } else if (type === "pause") pause();
    else if (type === "resume") resume();
    else if (type === "stop") sendMedia("MANUAL_STOP");
    else if (type === "delete") sendMedia("DISCARD");
    else if (type === "downloaded") sendMedia("DOWNLOADED");
    else if (!paused && !transition) {
      if (type === "load" && stage === "loading") void load();
      if (type === "select" && stage === "selection" && clips.has(value) && costume !== value) {
        costume = value;
        audio.play("costume-selection");
        effects.start("costume", clock.now(), { x: 180, y: 475 });
        resetIdle();
      }
      if (type === "consent" && stage === "consent" && typeof value === "boolean") {
        void enableAudio();
        sendMedia(value ? "ALLOW" : "DECLINE");
        if (value) {
          enter("recording-start");
          refresh();
          sendMedia("OPENING_READY", { name: "opening" });
        } else enter("opening1");
      }
      if (type === "answer" && stage === "battle") lock(value, clock.now());
      if (type === "retry" && stage === "defeat") { audio.play("ui-click"); resetBattle(); go("start", true); }
      if (type === "exit" && stage === "defeat") { audio.play("ui-click"); go("selection", true); }
      if (type === "replay" && cardReady && ["card", "export"].includes(stage)) {
        audio.play("ui-click");
        sendMedia("RESET");
        costume = "S01";
        firstFight = true;
        battleAttemptId = 0;
        resetBattle();
        go("consent");
      }
      if (type === "continue" && (stage !== "card" || cardReady)) {
        if (["opening1", "opening2", "selection", "journey", "tutorial", "surprise", "envelope", "card", "export"].includes(stage)) {
          void enableAudio();
          audio.startMusic();
          audio.play("ui-click");
        }
        if (snapshot().revealing) revealed = true;
        else if (stage === "journey") {
          resetBattle();
          go(firstFight ? "arena" : "start", true);
        } else if (stage === "tutorial") { firstFight = false; enter("start"); }
        else {
          const next = { opening1: "opening2", opening2: "selection", selection: "journey",
            surprise: "envelope", envelope: "unseal", card: "export", export: "card" }[stage];
          if (next) {
            if (stage === "envelope") enter(next);
            else go(next, ["opening2", "selection", "surprise"].includes(stage));
          }
        }
      }
    }
    refresh();
  }
  clock.start();
  return { act, snapshot, start: load };
}






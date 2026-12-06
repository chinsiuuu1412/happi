"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const R = Spike05Recording;
  const { assets, defaultActors, paintScene, fixtureActor, readPng, loadFixture, createAnimationAdapter } = Spike04Animation;
  const picture = $("scene");
  const ctx = picture.getContext("2d", { alpha: false });
  const capture = document.createElement("canvas");
  capture.width = R.REQUEST.width;
  capture.height = R.REQUEST.height;
  const videoContext = capture.getContext("2d", { alpha: false });
  const output = Spike05BResources.createLocalOutput($("preview"));
  const audio = Spike05Audio.create();
  const images = {};
  const COLORS = { SELECT: "#8eaff5", ARENA_WAIT: "#46758d", TUTORIAL: "#4fdcb0", BATTLE: "#65c1f0",
    DEFEAT: "#f56f67", VICTORY: "#ffcf62", VICTORY_HOLD: "#ffac54", AFTER: "#c9b5fb" };
  const LABELS = { SELECT: "Chọn trang phục", ARENA_WAIT: "Đấu trường", TUTORIAL: "Hướng dẫn trận đầu",
    BATTLE: "Đấu trường", DEFEAT: "K.O. · Thử lại", VICTORY: "Chiến thắng", VICTORY_HOLD: "Chúc mừng!",
    AFTER: "Hết hành trình chẩn đoán" };
  let stage = "SELECT", firstArena = true, arenaPresented = false, attempt = 0, stageAt = 0, lockVictory = false;
  let clip, animation, game, loaded = false, refFrame = null, png = null, downloadURL = null, downloadTimer = null;
  let previewEnd = "", outputStatus = "", confirmation, lastStatus = 0;
  let lastTransition = "", enablingAudio = null;

  async function prepareRecorder({ owned, wire, ended, markStartup }) {
    const caps = R.capabilities(capture);
    if (!caps.canvasCapture || !caps.recorder || !caps.mediaStream || !caps.audioContext) {
      throw Error("Canvas capture, Web Audio hoặc MediaRecorder không khả dụng");
    }
    if (audio.state() !== "running") await enableAudio();
    if (owned.metrics().released) return;
    markStartup("audioReadyMs");
    const sound = audio.capture();
    owned.attachAudio(sound);
    const tracks = capture.captureStream(R.REQUEST.fps).getVideoTracks();
    owned.attachVideo(tracks);
    if (tracks.length !== 1 || sound.track.kind !== "audio") throw Error("Cần đúng một video track và một audio game track");
    const video = tracks[0];
    owned.listen(video, "ended", ended);
    owned.listen(sound.track, "ended", ended);
    const stream = new MediaStream([video, sound.track]);
    const { videoBitsPerSecond, audioBitsPerSecond } = R.REQUEST;
    const candidates = [...R.MIMES.filter((mime) => caps.mime[mime] !== false), ""];
    let recorder, candidate;
    for (const mime of candidates) {
      try {
        recorder = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond, audioBitsPerSecond });
        candidate = mime;
        break;
      } catch { /* next supported candidate */ }
    }
    if (!recorder) throw Error("Không có MIME khởi tạo được");
    const track = video.getSettings();
    wire(recorder, { requestedMime: candidate || "browser default", reportedFps: track.frameRate,
      requestedFps: R.REQUEST.fps, requestedVideoBps: videoBitsPerSecond, requestedAudioBps: audioBitsPerSecond,
      reportedVideoBps: recorder.videoBitsPerSecond, reportedAudioBps: recorder.audioBitsPerSecond,
      inputKinds: stream.getTracks().map(({ kind }) => kind) });
    recorder.start(500);
    markStartup("startCalledMs");
    videoContext.drawImage(picture, 0, 0, capture.width, capture.height);
    video.requestFrame?.();
  }

  async function inspect(blob, owned) {
    const container = await R.containerOf(blob);
    if (!container || (blob.type && blob.type.split(";")[0] !== "video/" + container)) throw Error("Container đầu ra không hợp lệ");
    if (owned.metrics().released) throw Error("Đã hủy kiểm preview");
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const url = URL.createObjectURL(blob);
      video.preload = "auto";
      video.muted = true;
      video.playsInline = true;
      const time = setTimeout(() => finish(Error("Quá hạn xác minh playback")), 3200);
      const decoded = (_, metadata) => {
        if (metadata.mediaTime > 0 || video.currentTime > 0.02) finish();
        else video.requestVideoFrameCallback(decoded);
      };
      const progress = () => { if (video.currentTime > 0.02) finish(); };
      const error = () => finish(Error("Không giải mã được bản ghi"));
      let finished = false;
      owned.own(() => finish(Error("Đã hủy kiểm preview")));
      function finish(failure) {
        if (finished) return;
        finished = true;
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null;
        const details = { container, mime: blob.type, width: video.videoWidth, height: video.videoHeight, duration,
          bytes: blob.size, effectiveBps: duration ? Math.round(blob.size * 8 / duration) : null };
        clearTimeout(time);
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
        if (failure) reject(failure);
        else if (details.width !== R.REQUEST.width || details.height !== R.REQUEST.height) reject(Error("Kích thước video không đúng"));
        else resolve(details);
      }
      video.addEventListener("error", error, { once: true });
      if (typeof video.requestVideoFrameCallback === "function") video.requestVideoFrameCallback(decoded);
      else video.addEventListener("timeupdate", progress);
      video.src = url;
      video.play().catch(() => finish(Error("Browser không phát được bản ghi")));
    });
  }

  const coordinator = Spike05BLifecycle.create({
    open: prepareRecorder, inspect, onChange() { if (game) update(); },
  });
  function send(type, extra = {}) {
    const { journeyId } = coordinator.snapshot();
    coordinator.emit({ type, journeyId, activeMs: game.snapshot().active, battleAttemptId: attempt, ...extra });
  }
  function tone(hz) { audio.tone(hz); }
  function setStage(value) { stage = value; stageAt = game.snapshot().active; }

  function newGame() {
    animation = createAnimationAdapter(clip);
    game = Spike05BGame.createGame({
      read: () => performance.now(), animation,
      onAudio(cue) {
        if (cue.cueId !== "outcome") return;
        tone(660);
      },
      onTransition(change) {
        lastTransition = change.event.type;
        if (stage !== "BATTLE") return;
        if (change.phase === "DEFEAT") {
          setStage("DEFEAT");
          send("MARK", { name: "defeat" });
          tone(330);
        } else if (change.phase === "SUCCESS") {
          setStage("VICTORY");
          send("MARK", { name: "victory" });
          tone(880);
        }
      },
    });
  }

  function draw(state) {
    const scene = stage === "SELECT" ? "selection" : "battle";
    const original = defaultActors(scene, $("costume").value);
    const sample = animation.sample();
    const actors = [...original];
    if (sample && stage === "BATTLE" && actors.length > 1) {
      const actor = original[1];
      const { anchor } = sample.frame;
      actors[1] = fixtureActor(sample.frame, { ...actor.position, ax: null, ay: null, scale: 1, float: actor.offset },
        [anchor.x - 9, anchor.y - 22 - sample.index * 4, anchor.x + 9, anchor.y], actor);
    }
    paintScene(ctx, images, scene, actors, original, true);
    const age = Math.max(0, state.active - stageAt);
    if (stage === "VICTORY" || stage === "VICTORY_HOLD") {
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 ? "#ffca61" : "#a1f8dc";
        ctx.fillRect(20 + (i * 53) % 315, 110 + (Math.floor(age / 14) + i * 37) % 230, 5, 5);
      }
    }
    ctx.fillStyle = COLORS[stage];
    ctx.fillRect(12, 556, 336, 48);
    ctx.fillStyle = "#141926";
    ctx.fillRect(23, 592, Math.min(310, 1 + (Math.floor(age / 12) % 310)), 3);
    ctx.font = "bold 17px system-ui";
    ctx.fillText(LABELS[stage], 24, 581);
    if (stage === "BATTLE") {
      ctx.font = "12px system-ui";
      ctx.fillText("Vòng chẩn đoán " + state.roundNumber, 223, 580);
    }
    videoContext.imageSmoothingEnabled = false;
    videoContext.drawImage(picture, 0, 0, capture.width, capture.height);
    $("scene-title").textContent = LABELS[stage];
  }

  function progressStage(state) {
    const media = coordinator.snapshot();
    if (stage === "ARENA_WAIT" && arenaPresented && !state.paused &&
        !["ARMED", "STARTING", "CONSENT_PENDING"].includes(media.phase)) {
      if (firstArena) {
        firstArena = false;
        setStage("TUTORIAL");
        send("MARK", { name: "tutorial" });
        tone(440);
      } else setStage("BATTLE");
    }
    if (state.paused) return;
    if (stage === "VICTORY" && state.active - stageAt >= 2200) {
      setStage("VICTORY_HOLD");
      send("MARK", { name: "victory-message" });
    }
    if (stage === "VICTORY_HOLD" && state.active - stageAt >= 2000 && !lockVictory) {
      lockVictory = true;
      send("VICTORY_HOLD_DONE");
    }
    if (stage === "VICTORY_HOLD" && lockVictory && !coordinator.snapshot().live) {
      setStage("AFTER");
      stopFrame();
    }
  }

  function stopFrame() {
    if (refFrame !== null) cancelAnimationFrame(refFrame);
    refFrame = null;
  }

  function frame(at) {
    refFrame = null;
    game.pump();
    const state = game.snapshot();
    progressStage(state);
    draw(state);
    if (stage === "AFTER" || at - lastStatus >= 120) { lastStatus = at; update(); }
    if (!state.paused && stage !== "AFTER" || coordinator.snapshot().live) {
      refFrame = requestAnimationFrame(frame);
    }
  }

  function kick() {
    if (!loaded || refFrame !== null) return;
    refFrame = requestAnimationFrame(frame);
  }

  function update() {
    const s = game.snapshot();
    const m = coordinator.snapshot();
    const result = m.output;
    $("permission").textContent = m.permission;
    $("record-status").textContent = m.phase + (m.reason ? " · " + m.reason : "");
    $("rec").hidden = m.phase !== "RECORDING";
    $("allow").disabled = $("decline").disabled = !loaded || m.phase !== "CONSENT_PENDING";
    $("enter").disabled = !loaded || s.paused || stage !== "SELECT" || m.permission === "pending";
    $("costume").disabled = stage !== "SELECT";
    $("tutorial").disabled = s.paused || stage !== "TUTORIAL";
    $("round").disabled = s.paused || stage !== "BATTLE" || !["READY", "NEXT_ROUND"].includes(s.phase);
    $("reveal").disabled = s.paused || stage !== "BATTLE" || s.phase !== "QUESTION_REVEAL";
    $("answer-a").disabled = $("answer-b").disabled = s.paused || stage !== "BATTLE" || s.phase !== "AWAITING_ANSWER";
    $("retry").disabled = $("selection").disabled = s.paused || stage !== "DEFEAT";
    $("pause").disabled = s.paused || stage === "AFTER";
    $("resume").disabled = !s.paused || m.hidden;
    $("stop").disabled = !m.live || m.phase === "FINALIZING";
    $("discard").disabled = !m.live && !result && m.phase !== "ARMED";
    $("fault").disabled = $("guard").disabled = !m.live || m.phase === "FINALIZING";
    $("download").disabled = !result || Boolean(previewEnd) || Boolean(downloadURL);
    $("png").disabled = !loaded;
    $("download-png").disabled = !png || Boolean(downloadURL);
    output.show(result?.blob ?? null);
    $("output-status").textContent = [
      result ? (result.partial ? "Bản ghi một phần · " + m.reason : "Bản ghi hoàn tất") : "",
      previewEnd, outputStatus,
    ].filter(Boolean).join(" · ");
    $("report").textContent = JSON.stringify({
      stage, game: s.phase, paused: s.paused, journeyId: m.journeyId, gameSessionId: s.sessionId,
      attempt, roundId: s.roundId, playbackId: s.playbackId, lastTransition, recordingId: m.recordingId,
      generation: m.generation, recorder: m.native, stops: m.stops, mediaMs: Math.round(m.mediaMs),
      activeMs: Math.round(s.active), remainingMs: s.remaining === null ? null : Math.ceil(s.remaining),
      resources: m.resources, final: m.metrics, output: result?.details ?? null, png: png ? { bytes: png.size, width: 1080, height: 1350 } : null,
      recordingLog: m.log, audioContext: audio.state(), mute: $("mute").checked,
    }, null, 2);
  }

  function enableAudio() {
    if (!enablingAudio) enablingAudio = audio.enable().finally(() => { enablingAudio = null; });
    return enablingAudio;
  }

  async function soundReady() {
    const journeyId = coordinator.snapshot().journeyId;
    try { await enableAudio(); }
    catch (issue) {
      if (coordinator.snapshot().journeyId === journeyId) outputStatus = "Audio thử không khả dụng · " + issue.message;
    }
    if (coordinator.snapshot().journeyId === journeyId) update();
  }

  function setPause(paused, viaVisibility = false) {
    if (!game) return;
    game.act(viaVisibility ? (paused ? "VISIBILITY_HIDDEN" : "VISIBILITY_SHOWN") :
      (paused ? "PAUSE_REQUESTED" : "RESUME_REQUESTED"), { explicit: !viaVisibility });
    send(viaVisibility ? (paused ? "HIDDEN" : "VISIBLE") : (paused ? "PAUSE" : "RESUME"));
    audio.mute(game.snapshot().paused || $("mute").checked);
    if (paused) audio.stopTones();
    draw(game.snapshot());
    update();
    kick();
  }

  function confirm(title, description, run) {
    confirmation = run;
    $("confirm-title").textContent = title;
    $("confirm-text").textContent = description;
    const dialog = $("confirm");
    dialog.returnValue = "cancel";
    dialog.showModal();
  }

  function retry(selection) {
    game.act("RETRY");
    send("MARK", { name: selection ? "selection-return" : "retry" });
    setStage("SELECT");
    if (selection) { draw(game.snapshot()); update(); }
    else enterArena();
  }

  function reset() {
    stopFrame();
    send("RESET");
    game.dispose();
    audio.stopTones();
    audio.mute($("mute").checked);
    firstArena = true;
    arenaPresented = false;
    attempt = 0;
    lockVictory = false;
    lastTransition = "";
    previewEnd = outputStatus = "";
    png = null;
    $("costume").value = "S01";
    newGame();
    if (document.hidden) setPause(true, true);
    setStage("SELECT");
    draw(game.snapshot());
    update();
    kick();
  }

  function downloadLocal(blob, filename) {
    if (downloadURL) return false;
    downloadURL = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadURL;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    downloadTimer = setTimeout(revokeDownload, 10000);
    return true;
  }

  function revokeDownload() {
    if (downloadTimer !== null) clearTimeout(downloadTimer);
    if (downloadURL) URL.revokeObjectURL(downloadURL);
    downloadURL = downloadTimer = null;
    if (game) update();
  }

  $("confirm").addEventListener("close", () => {
    const run = confirmation;
    confirmation = null;
    if ($("confirm").returnValue === "confirm" && run) run();
  });
  $("allow").addEventListener("click", () => { send("ALLOW"); soundReady(); });
  $("decline").addEventListener("click", () => send("DECLINE"));
  function enterArena() {
    if (stage !== "SELECT" || game.snapshot().paused || coordinator.snapshot().permission === "pending") return;
    soundReady();
    attempt++;
    arenaPresented = false;
    setStage("ARENA_WAIT");
    draw(game.snapshot());
    $("enter").disabled = true;
    const expected = coordinator.snapshot().journeyId;
    requestAnimationFrame(() => {
      if (stage !== "ARENA_WAIT" || coordinator.snapshot().journeyId !== expected) return;
      arenaPresented = true;
      if (firstArena) send("ARENA_READY");
      else { send("MARK", { name: "arena-reentry" }); setStage("BATTLE"); }
      update();
      kick();
    });
  }
  $("enter").addEventListener("click", enterArena);
  $("tutorial").addEventListener("click", () => { if (stage === "TUTORIAL") { setStage("BATTLE"); update(); } });
  $("round").addEventListener("click", () => { game.act("ROUND_STARTED"); update(); });
  $("reveal").addEventListener("click", () => { game.act("QUESTION_REVEALED"); update(); });
  for (const option of ["A", "B"]) $("answer-" + option.toLowerCase()).addEventListener("click", () => {
    game.act("ANSWER_SUBMITTED", { option }); update();
  });
  $("retry").addEventListener("click", () => retry(false));
  $("selection").addEventListener("click", () => retry(true));
  $("pause").addEventListener("click", () => setPause(true));
  $("resume").addEventListener("click", () => setPause(false));
  $("mute").addEventListener("change", () => { audio.mute(game.snapshot().paused || $("mute").checked); update(); });
  $("costume").addEventListener("change", () => draw(game.snapshot()));
  $("stop").addEventListener("click", () => confirm("Dừng và giữ bản ghi?", "Video sẽ kết thúc tại đây và chỉ có thể tải nếu phát lại hợp lệ.", () => send("MANUAL_STOP")));
  $("discard").addEventListener("click", () => confirm("Xóa bản ghi?", "Xóa bản ghi cục bộ và log tương ứng. Hành trình đang chơi vẫn tiếp tục.", () => {
    previewEnd = outputStatus = "";
    send("DISCARD");
  }));
  $("replay").addEventListener("click", () => {
    const media = coordinator.snapshot();
    if (media.live || (media.output && !media.downloadAsked)) {
      confirm("Bắt đầu hành trình mới?", "Bản ghi đang xử lý hoặc chưa yêu cầu tải sẽ bị bỏ nếu xác nhận.", reset);
    } else reset();
  });
  $("fault").addEventListener("click", () => {
    const media = coordinator.snapshot();
    coordinator.emit({ type: "NATIVE_ERROR", token: media.generation, reason: "Lỗi ghi mô phỏng" });
  });
  $("guard").addEventListener("click", () => send("GUARD", { reason: "diagnostic-guard" }));
  $("preview").addEventListener("error", () => {
    if (!output.matches($("preview").currentSrc)) return;
    previewEnd = "Preview lỗi trên trình duyệt";
    update();
  });
  $("download").addEventListener("click", () => {
    const result = coordinator.snapshot().output;
    if (result && !previewEnd && downloadLocal(result.blob, "chimchim-spike-05b-" +
      (result.partial ? "partial." : "test.") + result.details.container)) {
      outputStatus = "Đã gửi yêu cầu tải video";
      send("DOWNLOADED");
    }
  });
  $("png").addEventListener("click", () => {
    const source = document.createElement("canvas");
    source.width = 1080;
    source.height = 1350;
    const paint = source.getContext("2d");
    paint.fillStyle = "#edf1f5";
    paint.fillRect(0, 0, 1080, 1350);
    paint.fillStyle = "#23324c";
    paint.fillRect(72, 240, 936, 640);
    paint.fillStyle = "#fdf4df";
    paint.font = "bold 58px system-ui";
    paint.fillText("PNG chẩn đoán SPIKE-05B", 112, 485);
    const owner = coordinator.snapshot().journeyId;
    source.toBlob((image) => {
      if (coordinator.snapshot().journeyId !== owner) return;
      png = image;
      outputStatus = image ? "PNG chẩn đoán 1080 × 1350 sẵn sàng" : "Không tạo được PNG";
      update();
    }, "image/png");
  });
  $("download-png").addEventListener("click", () => {
    if (png && downloadLocal(png, "chimchim-spike-05b-diagnostic.png")) {
      outputStatus = "Đã gửi yêu cầu tải PNG";
      update();
    }
  });
  $("test").addEventListener("click", async () => {
    $("tests").textContent = "Đang chạy…";
    $("tests").textContent = Spike05BTests.format(await Spike05BTests.run());
  });
  document.addEventListener("visibilitychange", () => { if (loaded) setPause(document.hidden, true); });
  window.addEventListener("pagehide", () => {
    if (!loaded) return;
    stopFrame();
    send("RESET");
    revokeDownload();
    audio.close().catch(() => {});
  });
  window.addEventListener("pageshow", (event) => { if (event.persisted && loaded) reset(); });

  async function load() {
    try {
      await Promise.all(Object.entries(assets).map(async ([id, info]) => {
        const image = await readPng("/assets/" + info.file);
        if (image.width !== info.size[0] || image.height !== info.size[1]) throw Error("Sai kích thước " + id);
        images[id] = image;
      }));
      const fixture = await loadFixture();
      images.fixture = fixture.sheet;
      clip = fixture.clip;
      newGame();
      $("status").textContent = "Sáu ảnh v01 và fixture đã sẵn sàng";
      loaded = true;
      $("controls").disabled = false;
      if (document.hidden) setPause(true, true);
      draw(game.snapshot());
      update();
      kick();
    } catch (issue) { $("status").textContent = "Không thể tải prototype · " + issue.message; }
  }

  load();
})();

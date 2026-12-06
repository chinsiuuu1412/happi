"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const { WIDTH, HEIGHT, assets, defaultActors, drawGuides, paintScene, fixtureActor,
    readPng, createRenderLoop, createAnimationAdapter, loadFixture } = Spike04Animation;
  const images = {};
  const canvas = $("scene");
  const ctx = canvas.getContext("2d", { alpha: false });
  const surface = document.createElement("canvas");
  surface.width = WIDTH;
  surface.height = HEIGHT;
  const raster = surface.getContext("2d", { alpha: false });
  const guides = { background: true, shadows: true, frame: false, visible: true,
    ground: true, anchors: true, safe: true, dialogue: true, hud: true };
  const faults = {};
  let game, animation, clip, previous, simulationTime = 0;
  let clockMode = $("clock-mode").value;
  const read = () => clockMode === "manual" ? simulationTime : performance.now();

  function renderScene() {
    const scene = $("scene-select").value;
    const costume = $("costume").value;
    const originals = defaultActors(scene, costume);
    const sample = animation.sample();
    const actors = [...originals];
    if (sample) {
      const index = scene === "battle" ? 1 : 0;
      const actor = originals[index];
      const { anchor } = sample.frame;
      const bounds = [anchor.x - 9, anchor.y - 22 - sample.index * 4, anchor.x + 9, anchor.y];
      const position = { ...actor.position, ax: null, ay: null, float: actor.offset, scale: 1 };
      actors[index] = fixtureActor(sample.frame, position, bounds, actor);
    }
    paintScene(raster, images, scene, actors, originals, true);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(surface, 0, 0);
    drawGuides(ctx, actors, scene, costume, guides);
    $("scene-title").textContent = scene === "battle" ? "Đấu trường" : "Chọn trang phục";
  }

  let lastReadout = -Infinity;
  const loop = createRenderLoop(requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), () => {
    game.pump();
    render(false);
    return needsLoop();
  });

  function needsLoop() {
    const s = game.snapshot();
    return clockMode === "live" && !s.paused && (s.deadline !== null || s.playbackId !== null);
  }

  function render(force = true) {
    if (!game) return;
    const s = game.snapshot();
    renderScene();
    if (!force && needsLoop() && performance.now() - lastReadout < 85) return;
    lastReadout = performance.now();
    const sample = animation.sample();
    $("state").textContent = [
      s.phase + (s.paused ? " · PAUSED" : "") + (s.hidden ? " · HIDDEN" : ""),
      `Trước đó ${s.previousPhase ?? "—"} · phiên ${s.sessionId} · vòng ${s.roundId ?? "—"}`,
      `Active ${Math.floor(s.active)} ms · còn ${s.remaining === null ? "—" : Math.ceil(s.remaining) + " ms"} · input ${s.deadline === null || s.paused ? "khóa" : "mở"}`,
      `Đáp án ${s.accepted ?? "—"} · resolution ${s.resolutionId ?? "—"} · playback ${s.playbackId ?? "—"}`,
      `Frame ${sample?.index ?? "—"} · animation ${sample ? Math.floor(sample.elapsed) + " ms" : "—"}`,
      `Outcome ${s.outcomes} · cue ${s.cueCount} · completion ${s.completionCount} · fallback ${s.fallbackCount} · từ chối ${s.rejected}`,
    ].join("\n");
    $("events").textContent = game.log().slice(-18).reverse().map((e) =>
      `#${e.eventId} P${e.sessionId}/V${e.roundId ?? "—"} ${Math.round(e.activeAtMs)} ms · ${e.type} ${e.payload.cueId ?? ""} · ${e.accepted ? e.phase : "từ chối"}`).join("\n");
    $("audio").textContent = game.audioLog().slice(-10).reverse().map((e) =>
      `P${e.sessionId}/V${e.roundId} ${Math.round(e.activeAtMs)} ms · ${e.cueId} · ${e.status}`).join("\n");
    $("start").disabled = s.paused || !["READY", "NEXT_ROUND"].includes(s.phase);
    $("reveal").disabled = s.paused || s.phase !== "QUESTION_REVEAL";
    $("answer-a").disabled = $("answer-b").disabled = s.paused || s.phase !== "AWAITING_ANSWER";
    $("pause").disabled = s.paused;
    $("resume").disabled = !s.paused || s.hidden;
    $("retry").disabled = !["SUCCESS", "DEFEAT"].includes(s.phase);
    $("advance").disabled = clockMode !== "manual";
    $("duplicate").disabled = game.log().length === 0;
    $("stale").disabled = !previous;
    $("interrupt").disabled = s.playbackId === null;
  }

  function update() {
    render();
    if (needsLoop()) loop.start();
    else loop.stop();
  }

  function connect() {
    animation = createAnimationAdapter(clip, faults);
    game = Spike04State.createGame({ read, animation });
    game.configureAudio({ available: $("audio-on").checked, muted: $("mute").checked });
    if (document.hidden) game.act("VISIBILITY_HIDDEN");
  }

  function act(type, payload) {
    const snapshot = game.snapshot();
    if (snapshot.roundId !== null) previous = snapshot;
    game.act(type, payload);
    update();
  }

  function inject(source, type, payload) {
    const { sessionId, roundId, resolutionId, playbackId } = source;
    game.dispatch({ sessionId, roundId, resolutionId, playbackId, type, payload });
    update();
  }

  const actions = {
    start: ["ROUND_STARTED"], reveal: ["QUESTION_REVEALED"],
    "answer-a": ["ANSWER_SUBMITTED", { option: "A" }], "answer-b": ["ANSWER_SUBMITTED", { option: "B" }],
    pause: ["PAUSE_REQUESTED"], resume: ["RESUME_REQUESTED", { explicit: true }],
    reset: ["SESSION_RESET"], retry: ["RETRY"],
  };
  for (const [id, args] of Object.entries(actions)) $(id).addEventListener("click", () => act(...args));
  $("clock-mode").addEventListener("change", () => {
    if (!game) return;
    const snapshot = game.snapshot();
    if (snapshot.roundId !== null) previous = snapshot;
    loop.stop();
    clockMode = $("clock-mode").value;
    simulationTime = 0;
    game.act("SESSION_RESET");
    update();
  });
  $("advance").addEventListener("click", () => {
    if (clockMode !== "manual" || !$("step-ms").validity.valid) return;
    simulationTime += $("step-ms").valueAsNumber;
    game.pump();
    update();
  });
  $("duplicate").addEventListener("click", () => {
    const event = game.log().findLast((entry) => entry.accepted &&
      ["ANSWER_SUBMITTED", "ROUND_TIMEOUT", "ANIMATION_CUE", "ANIMATION_COMPLETED"].includes(entry.type));
    if (event) game.dispatch(event);
    update();
  });
  $("stale").addEventListener("click", () => inject({ ...previous, roundId: previous.roundId - 1 }, "ROUND_TIMEOUT"));
  $("interrupt").addEventListener("click", () => inject(game.snapshot(), "ANIMATION_FAILED", { reason: "interrupted" }));
  for (const [id, key] of [["missing-cue", "missingCue"], ["missing-completion", "missingCompletion"], ["playback-error", "playbackError"]]) {
    $(id).addEventListener("change", () => { faults[key] = $(id).checked; });
  }
  for (const id of ["audio-on", "mute"]) $(id).addEventListener("change", () => {
    game?.configureAudio({ available: $("audio-on").checked, muted: $("mute").checked });
    update();
  });
  for (const id of ["scene-select", "costume"]) $(id).addEventListener("change", update);
  document.addEventListener("visibilitychange", () => {
    if (game) act(document.hidden ? "VISIBILITY_HIDDEN" : "VISIBILITY_SHOWN");
  });
  window.addEventListener("pagehide", () => {
    if (game) act("VISIBILITY_HIDDEN");
    loop.stop();
  });
  window.addEventListener("pageshow", () => { if (game && !document.hidden) act("VISIBILITY_SHOWN"); });

  $("test").addEventListener("click", () => {
    const results = Spike04Tests.run(clip);
    $("results").textContent = Spike04Tests.format(results);
  });

  async function load() {
    try {
      await Promise.all(Object.entries(assets).map(async ([id, asset]) => {
        const image = await readPng("/assets/" + asset.file);
        if (image.width !== asset.size[0] || image.height !== asset.size[1]) throw Error("Sai kích thước " + id);
        images[id] = image;
      }));
    } catch (error) {
      $("status").textContent = error.message;
      return;
    }
    try {
      const fixture = await loadFixture();
      images.fixture = fixture.sheet;
      clip = fixture.clip;
      $("test").disabled = false;
      $("status").textContent = "Sáu ảnh v01 và fixture đã sẵn sàng";
    } catch (error) {
      $("status").textContent = "Cảnh tĩnh sẵn sàng · dùng fallback: " + error.message;
    }
    connect();
    $("controls").disabled = false;
    update();
  }
  load();
})();

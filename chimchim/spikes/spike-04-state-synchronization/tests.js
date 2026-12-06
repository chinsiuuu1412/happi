"use strict";

const Spike04Tests = (() => {
  const state = typeof module === "undefined" ? Spike04State : require("./state-machine");
  const render = typeof module === "undefined" ? Spike04Animation : require("./animation-adapter");

  function run(clip) {
    const rows = [];
    function test(id, sequence, expected, execute, options = {}) {
      let raw = 0;
      const animation = render.createAnimationAdapter(options.noClip ? null : clip, options.faults);
      const game = state.createGame({ read: () => raw, animation });
      const snap = game.snapshot;
      const act = game.act;
      const jump = (time) => { raw = time; game.pump(); };
      const ready = () => { act("ROUND_STARTED"); act("QUESTION_REVEALED"); };
      const answer = (option = "A") => act("ANSWER_SUBMITTED", { option });
      const inject = (type, source = snap(), payload = {}, activeAtMs) => game.dispatch({
        type, sessionId: source.sessionId, roundId: source.roundId, resolutionId: source.resolutionId,
        playbackId: source.playbackId, payload, activeAtMs,
      });
      let actual, pass;
      try {
        actual = execute({ game, act, snap, jump, ready, answer, inject, animation, setTime: (time) => { raw = time; } });
        pass = JSON.stringify(actual) === JSON.stringify(expected);
      } catch (error) { actual = error.message; pass = false; }
      finally { game.dispose(); }
      rows.push({ id, sequence, expected, actual, pass });
    }

    test("A01", "READY → start → reveal", ["READY", "QUESTION_REVEAL", "AWAITING_ANSWER"],
      ({ act, snap }) => { const phases = [snap().phase]; act("ROUND_STARTED"); phases.push(snap().phase); act("QUESTION_REVEALED"); return [...phases, snap().phase]; });
    test("A02", "reveal/input/retry in READY", [false, false, false, "READY", 0],
      ({ act, answer, snap }) => [act("QUESTION_REVEALED"), answer(), act("RETRY"), snap().phase, snap().outcomes]);
    test("A03", "snapshot mutation", ["READY", 0], ({ snap }) => { const copy = snap(); copy.phase = "SUCCESS"; copy.outcomes = 9; return [snap().phase, snap().outcomes]; });
    test("A04", "Option B → terminal, then extra input/event/start", ["DEFEAT", false, false, false, 1],
      ({ ready, answer, jump, act, inject, snap }) => { ready(); answer("B"); jump(500); return [snap().phase, answer(), inject("ROUND_TIMEOUT"), act("ROUND_STARTED"), snap().outcomes]; });
    test("B01", "first answer received at 9,999 ms", [true, "A", null, "ANIMATION_PLAYING"],
      ({ ready, setTime, answer, snap }) => { ready(); setTime(9999); return [answer(), snap().accepted, snap().deadline, snap().phase]; });
    for (const [id, time] of [["B02", 10000], ["B03", 10001]]) {
      test(id, "answer at " + time + " ms before explicit timer callback", [false, "TIMEOUT", "ANIMATION_PLAYING"],
        ({ ready, setTime, answer, snap }) => { ready(); setTime(time); return [answer(), snap().accepted, snap().phase]; });
    }
    test("B04", "invalid option, A then B at same timestamp", [false, true, false, "A"],
      ({ ready, answer, snap }) => { ready(); return [answer("X"), answer(), answer("B"), snap().accepted]; });
    test("B05", "timeout callback twice; late older input", [false, false, "TIMEOUT"],
      ({ ready, jump, inject, snap }) => { ready(); const ids = snap(); jump(10000); return [inject("ROUND_TIMEOUT", ids), inject("ANSWER_SUBMITTED", ids, { option: "A" }, 9999), snap().accepted]; });
    test("B06", "early timeout; accepted answer followed by stale timeout", [false, false, "A", 1],
      ({ ready, inject, answer, jump, snap }) => { ready(); const early = inject("ROUND_TIMEOUT"); answer(); jump(10000); return [early, inject("ROUND_TIMEOUT"), snap().accepted, snap().outcomes]; });
    test("B07", "input during pause and during animation", [false, false, 1],
      ({ ready, act, answer, jump, snap }) => { ready(); act("PAUSE_REQUESTED"); const duringPause = answer(); act("RESUME_REQUESTED", { explicit: true }); answer(); const locked = answer("B"); jump(500); return [duringPause, locked, snap().outcomes]; });
    test("B08", "old round input when next round accepts input", [false, true, 2],
      ({ ready, answer, snap, jump, inject }) => { ready(); const old = snap(); answer(); jump(500); ready(); const accepted = inject("ANSWER_SUBMITTED", old, { option: "A" }); answer(); jump(1000); return [accepted, snap().phase === "SUCCESS", snap().outcomes]; });
    test("C01", "subscribe to actual controller and tick one-shot", [["edge", 80], ["terminal", 500], ["complete", 500]],
      ({ ready, answer, jump, animation }) => { const seen = []; animation.subscribe(({ type, payload }) => seen.push([payload.cueId ?? (type === "ANIMATION_COMPLETED" ? "complete" : type), payload.animationAtMs])); ready(); answer(); jump(500); return seen; });
    test("C02", "subscriber identity for cue and completion", [true, true, true, 2],
      ({ ready, answer, jump, animation, snap }) => { const seen = []; animation.subscribe((event) => seen.push(event)); ready(); answer(); const ids = snap(); jump(500); const valid = (key) => seen.every((e) => e[key] === ids[key]); return [valid("sessionId"), valid("roundId"), valid("playbackId"), seen.filter(e => e.payload.iteration === 0 && e.payload.animationId === "one-shot-hold" && e.payload.cueId).length]; });
    test("C03", "resend cue and completion with new event IDs", [false, false, 1, 1],
      ({ game, ready, answer, jump, snap, inject }) => { ready(); answer(); const ids = snap(); jump(80); const cue = inject("ANIMATION_CUE", ids, { animationId: "one-shot-hold", cueId: "edge" }); jump(500); return [cue, inject("ANIMATION_COMPLETED", ids, { animationId: "one-shot-hold" }), snap().outcomes, game.audioLog().length]; });
    test("C04", "foreign playback callback while current clip active", [false, false, 0, "ANIMATION_PLAYING"],
      ({ ready, answer, snap, inject }) => { ready(); answer(); const ids = { ...snap(), playbackId: snap().playbackId + 1 }; const payload = { animationId: "one-shot-hold", cueId: "edge" }; return [inject("ANIMATION_CUE", ids, payload), inject("ANIMATION_COMPLETED", ids, payload), snap().outcomes, snap().phase]; });
    test("C05", "cancel controller and start another clip instance", [true, 0, 1],
      ({ animation }) => { const ids = { sessionId: 1, roundId: 1 }; let completes = 0; animation.subscribe((e) => { if (e.type === "ANIMATION_COMPLETED") completes++; }); const old = animation.start(ids, 0); animation.play(0); animation.cancel(); animation.tick(500); const cancelled = completes; const fresh = animation.start(ids, 500); animation.play(500); animation.tick(1000); return [old !== fresh, cancelled, completes]; });
    test("C06", "unsubscribe then play", 0, ({ animation }) => { let count = 0; const remove = animation.subscribe(() => count++); remove(); animation.start({}, 0); animation.play(0); animation.tick(500); return count; });
    test("D01", "skip from t=0 to t=2,000 without rendering intermediate frames", ["NEXT_ROUND", 1, 1, 0],
      ({ ready, answer, jump, snap }) => { ready(); answer(); jump(2000); const s = snap(); return [s.phase, s.outcomes, s.completionCount, s.fallbackCount]; });
    test("D02", "missing edge cue then completion at 500", ["NEXT_ROUND", 1, 0, 1],
      ({ ready, answer, jump, snap }) => { ready(); answer(); jump(500); const s = snap(); return [s.phase, s.outcomes, s.cueCount, s.fallbackCount]; }, { faults: { missingCue: true } });
    test("D03", "missing completion, watchdog at 1,000", ["OUTCOME_COMMITTED", "NEXT_ROUND", 1, 1],
      ({ ready, answer, jump, snap }) => { ready(); answer(); jump(999); const before = snap().phase; jump(1000); return [before, snap().phase, snap().outcomes, snap().fallbackCount]; }, { faults: { missingCompletion: true } });
    test("D04", "playback rejected synchronously during start", ["NEXT_ROUND", 1, 1],
      ({ ready, answer, snap }) => { ready(); answer(); return [snap().phase, snap().outcomes, snap().fallbackCount]; }, { faults: { playbackError: true } });
    test("D05", "missing fixture clip", ["DEFEAT", 1, 1],
      ({ ready, answer, snap }) => { ready(); answer("B"); return [snap().phase, snap().outcomes, snap().fallbackCount]; }, { noClip: true });
    test("D06", "interruption then old cue and completion", [true, false, false, 1, 1],
      ({ ready, answer, inject, snap }) => { ready(); answer(); const ids = snap(); const failed = inject("ANIMATION_FAILED", ids, { reason: "interrupted" }); const payload = { animationId: "one-shot-hold", cueId: "edge" }; return [failed, inject("ANIMATION_CUE", ids, payload), inject("ANIMATION_COMPLETED", ids, payload), snap().outcomes, snap().fallbackCount]; });
    test("E01", "15 s reveal then 100 ms of answer time", [null, 10000, 9900],
      ({ act, jump, snap }) => { act("ROUND_STARTED"); jump(15000); const reveal = snap().remaining; act("QUESTION_REVEALED"); const start = snap().remaining; jump(15100); return [reveal, start, snap().remaining]; });
    test("E02", "pause 1 ms before deadline, repeat pause/resume", [1, 1, 1, "TIMEOUT"],
      ({ ready, act, jump, snap }) => { ready(); jump(9999); act("PAUSE_REQUESTED"); const before = snap().remaining; jump(50000); act("PAUSE_REQUESTED"); const frozen = snap().remaining; act("RESUME_REQUESTED", { explicit: true }); act("RESUME_REQUESTED", { explicit: true }); const resumed = snap().remaining; jump(50001); return [before, frozen, resumed, snap().accepted]; });
    test("E03", "pause at animation t=79, resume then reach cue", [79, 79, 0, 1, 1],
      ({ ready, answer, act, jump, snap, animation, game }) => { ready(); answer(); jump(79); const before = animation.sample().elapsed; act("PAUSE_REQUESTED"); jump(3000); const frozen = animation.sample().elapsed; const silent = game.audioLog().length; act("RESUME_REQUESTED", { explicit: true }); jump(3001); return [before, frozen, silent, snap().outcomes, game.audioLog().length]; });
    test("E04", "visibility hide, attempted hidden resume, show, explicit resume", [false, true, 9990, false],
      ({ ready, act, jump, snap }) => { ready(); jump(10); act("VISIBILITY_HIDDEN"); const hiddenResume = act("RESUME_REQUESTED", { explicit: true }); jump(9000); act("VISIBILITY_SHOWN"); const paused = snap().paused; const remaining = snap().remaining; act("RESUME_REQUESTED", { explicit: true }); return [hiddenResume, paused, remaining, snap().paused]; });
    test("E05", "pause at exact cue boundary", [true, 1, 1],
      ({ ready, answer, act, setTime, snap, game }) => { ready(); answer(); setTime(80); act("PAUSE_REQUESTED"); return [snap().paused, snap().cueCount, game.audioLog().length]; });
    test("E06", "watchdog preserves remaining time across pause", [1, 0, "NEXT_ROUND", 1],
      ({ ready, answer, jump, act, snap }) => { ready(); answer(); jump(999); act("PAUSE_REQUESTED"); jump(9999); const frozen = snap().fallbackCount; const commit = snap().outcomes; act("RESUME_REQUESTED", { explicit: true }); jump(10000); return [commit, frozen, snap().phase, snap().fallbackCount]; }, { faults: { missingCompletion: true } });
    for (const [id, mode] of [["F01", "countdown"], ["F02", "animation"], ["F03", "pause"]]) {
      test(id, "reset during " + mode + "; old timeout/cue/completion rejected", [true, "READY", false, false, false, 0],
        ({ ready, answer, act, snap, inject, jump }) => { ready(); if (mode === "animation") answer(); if (mode === "pause") act("PAUSE_REQUESTED"); const old = snap(); act("SESSION_RESET"); jump(12000); const p = { animationId: "one-shot-hold", cueId: "edge" }; return [snap().sessionId !== old.sessionId, snap().phase, inject("ROUND_TIMEOUT", old), inject("ANIMATION_CUE", old, p), inject("ANIMATION_COMPLETED", old, p), snap().outcomes]; });
    }
    test("F04", "retry after defeat", [true, "READY", 0],
      ({ ready, answer, jump, act, snap }) => { ready(); answer("B"); jump(500); const old = snap().sessionId; act("RETRY"); return [snap().sessionId !== old, snap().phase, snap().outcomes]; });
    test("G01", "audio request follows current round's edge cue", ["simulated", 80, true, true],
      ({ ready, answer, jump, snap, game }) => { ready(); answer(); jump(80); const [e] = game.audioLog(); return [e.status, e.activeAtMs, e.sessionId === snap().sessionId, e.roundId === snap().roundId]; });
    test("G02", "mute then repeat completion", ["muted", 1, 1],
      ({ game, ready, answer, jump, inject, snap }) => { game.configureAudio({ muted: true }); ready(); answer(); const ids = snap(); jump(500); inject("ANIMATION_COMPLETED", ids, { animationId: "one-shot-hold" }); return [game.audioLog()[0].status, game.audioLog().length, snap().outcomes]; });
    test("G03", "unavailable audio leaves round progression intact", ["unavailable", "NEXT_ROUND", 1],
      ({ ready, answer, jump, snap, game }) => { game.configureAudio({ available: false }); ready(); answer(); jump(500); return [game.audioLog()[0].status, snap().phase, snap().outcomes]; });
    test("G04", "reset before cue and reject obsolete callback", [0, "READY", 0],
      ({ game, ready, answer, jump, act, inject, snap }) => { ready(); answer(); jump(79); const old = snap(); act("SESSION_RESET"); jump(800); inject("ANIMATION_CUE", old, { animationId: "one-shot-hold", cueId: "edge" }); return [game.audioLog().length, snap().phase, snap().outcomes]; });
    return rows;
  }

  function format(rows) {
    return rows.filter(({ pass }) => pass).length + "/" + rows.length + " PASS\n" + rows.map(({ id, sequence, expected, actual, pass }) =>
      id + " " + (pass ? "PASS" : "FAIL") + " · " + sequence + "\n  Kỳ vọng: " + JSON.stringify(expected) + "\n  Thực tế: " + JSON.stringify(actual)).join("\n");
  }
  return { run, format };
})();

if (typeof module !== "undefined") module.exports = Spike04Tests;
if (typeof require !== "undefined" && require.main === module) {
  const raw = require("node:fs").readFileSync(require("node:path").join(__dirname,
    "../spike-03-animation-renderer/fixtures/diagnostic-animation-manifest.json"), "utf8");
  const clip = require("./animation-adapter").validateManifest(raw, 280, 80).animations.find(({ id }) => id === "one-shot-hold");
  const rows = Spike04Tests.run(clip);
  console.log(Spike04Tests.format(rows));
  if (rows.some(({ pass }) => !pass)) process.exitCode = 1;
}

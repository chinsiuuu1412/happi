"use strict";
const Spike05Tests = (() => {
  const api = typeof module === "undefined" ? Spike05Recording : require("./recording-controller");
  const blob = () => new Blob([new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 105, 115, 111, 109])], { type: "video/mp4" });

  function setup(config = {}) {
    const counts = { capture: 0, combined: 0, recorder: 0, stops: 0, release: 0 };
    const fakeTrack = (kind) => ({ kind, readyState: "live", stop() { this.readyState = "ended"; }, getSettings() { return {}; } });
    let video, audioTrack, encoder;
    let clock = 0, nextTimer = 0;
    const timers = new Map();
    const env = {
      AudioContext: function () {},
      MediaStream: function (tracks) { this.tracks = tracks; counts.combined++; },
      setTimeout(fn, delay) { timers.set(++nextTimer, { fn, at: clock + delay }); return nextTimer; },
      clearTimeout(id) { timers.delete(id); },
    };
    class Recorder extends EventTarget {
      static isTypeSupported(mime) { return config.mimes?.includes(mime) ?? true; }
      constructor(stream, settings) {
        super();
        counts.recorder++;
        if (config.initFails) throw Error("mock init");
        encoder = this;
        this.stream = stream;
        this.mimeType = settings.mimeType || "video/mp4";
        this.state = "inactive";
      }
      start() {
        if (config.startFails) throw Error("mock start");
        this.state = "recording";
      }
      stop() { counts.stops++; this.state = "inactive"; }
      emit(type, fields = {}) { this.dispatchEvent(Object.assign(new Event(type), fields)); }
    }
    if (!config.noRecorder) env.MediaRecorder = Recorder;
    const canvas = config.noCapture ? {} : { captureStream() {
      counts.capture++;
      video = fakeTrack("video");
      return { getVideoTracks: () => [video] };
    }};
    const audio = { capture() {
      if (config.noAudio) throw Error("mock no audio");
      audioTrack = fakeTrack("audio");
      return { track: audioTrack, release: () => { counts.release++; audioTrack.stop(); } };
    }};
    const controller = api.create({ canvas, audio, env, now: () => clock });
    const tick = (at) => {
      for (;;) {
        const item = [...timers].filter(([, t]) => t.at <= at).sort((a, b) => a[1].at - b[1].at)[0];
        if (!item) break;
        timers.delete(item[0]); clock = item[1].at; item[1].fn();
      }
      clock = at;
    };
    const begin = () => { controller.consent("allowed"); controller.start(); encoder.emit("start"); };
    const finish = async (data = blob()) => {
      encoder.emit("dataavailable", { data });
      encoder.emit("stop");
      for (let i = 0; i < 100 && controller.snapshot().phase === "FINALIZING"; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
    };
    return { counts, controller, tick, begin, finish, encoder: () => encoder,
      marks: () => [video?.readyState, audioTrack?.readyState] };
  }

  async function run() {
    const rows = [];
    async function test(id, action, expected, check, config) {
      let actual;
      try { actual = await check(setup(config)); }
      catch (error) { actual = error.message; }
      rows.push({ id, action, expected, actual, pass: JSON.stringify(expected) === JSON.stringify(actual) });
    }

    await test("B01", "start without consent", [false, "CONSENT_REQUIRED", 0, 0],
      ({ controller: c, counts }) => [c.start(), c.snapshot().phase, counts.capture, counts.recorder]);
    await test("B02", "refuse and start", [false, "refused", null, 0, 0],
      ({ controller: c, counts }) => { c.consent("refused"); return [c.start(), c.snapshot().permission, c.snapshot().output, counts.capture, counts.combined]; });
    await test("B03", "allow without start", ["READY", 0, 0], ({ controller: c, counts }) => {
      c.consent("allowed"); return [c.snapshot().phase, counts.capture, counts.recorder]; });
    for (const [id, name] of [["A01", "noCapture"], ["A02", "noRecorder"]]) {
      await test(id, name, [false, "UNAVAILABLE", 0], ({ controller: c, counts }) => {
        c.consent("allowed"); return [c.start(), c.snapshot().phase, counts.capture]; }, { [name]: true });
    }
    await test("A03", "explicit MIME rejected", [false, "UNAVAILABLE", 0, 1],
      ({ controller: c, counts }) => { c.consent("allowed"); return [c.start({ mime: "video/webm" }), c.snapshot().phase, counts.recorder, counts.release]; }, { mimes: [] });
    await test("D01", "capture receives one track each", ["video", "audio"], ({ begin, encoder }) => {
      begin(); return encoder().stream.tracks.map((track) => track.kind); });
    await test("D02", "game audio unavailable", [false, "ERROR", 0], ({ controller: c, counts }) => {
      c.consent("allowed"); return [c.start(), c.snapshot().phase, counts.capture]; }, { noAudio: true });
    await test("E01", "duplicate start and stop", [false, true, false, 1, 1],
      ({ begin, controller: c, counts }) => { begin(); return [c.start(), c.stop(), c.stop(), counts.recorder, counts.stops]; });
    await test("E02", "wait for final data then stop event", [null, "PREVIEW_READY", 1, 12],
      async ({ begin, controller: c, finish }) => { begin(); c.stop(); const before = c.snapshot().output; await finish(); return [before, c.snapshot().phase, c.snapshot().report.chunkCount, c.snapshot().output.blob.size]; });
    await test("E03", "empty final Blob", ["ERROR", null, ["ended", "ended"]],
      async ({ begin, controller: c, finish, marks }) => { begin(); c.stop(); await finish(new Blob([])); return [c.snapshot().phase, c.snapshot().output, marks()]; });
    await test("E04", "recorder emits fatal error", ["ERROR", null, ["ended", "ended"]],
      ({ begin, controller: c, encoder, marks }) => { begin(); encoder().emit("error", { error: Error("mock error") }); return [c.snapshot().phase, c.snapshot().output, marks()]; });
    await test("E05", "asynchronous stop after 5 s limit", ["STOPPING", 1],
      ({ begin, controller: c, tick, counts }) => { begin(); tick(5000); return [c.snapshot().phase, counts.stops]; });
    await test("E06", "missing final event times out", ["ERROR", null, ["ended", "ended"]],
      ({ begin, controller: c, tick, marks }) => { begin(); tick(10000); return [c.snapshot().phase, c.snapshot().output, marks()]; });
    await test("E07", "constructor rejects candidates", [false, "UNAVAILABLE", ["ended", "ended"]],
      ({ controller: c, marks }) => { c.consent("allowed"); return [c.start(), c.snapshot().phase, marks()]; }, { initFails: true });
    await test("E08", "start rejects candidates", [false, "UNAVAILABLE", ["ended", "ended"]],
      ({ controller: c, marks }) => { c.consent("allowed"); return [c.start(), c.snapshot().phase, marks()]; }, { startFails: true });
    await test("E09", "recorder stops unexpectedly", ["ERROR", null],
      ({ begin, controller: c, encoder }) => { begin(); encoder().emit("stop"); return [c.snapshot().phase, c.snapshot().output]; });
    await test("F01", "sniff container then mark valid playback", [false, "mp4", true, 96],
      async ({ begin, controller: c, finish }) => { begin(); c.stop(); await finish(); const original = c.snapshot().output; c.verifyPlayback({ width: 720, height: 1280, duration: 1 }); return [original.verifiedPlayback, original.container, c.snapshot().output.verifiedPlayback, c.snapshot().report.playback.estimatedTotalBitsPerSecond]; });
    await test("F02", "wrong container signature", ["ERROR", null], async ({ begin, controller: c, finish }) => {
      begin(); c.stop(); await finish(new Blob(["invalid"], { type: "video/mp4" })); return [c.snapshot().phase, c.snapshot().output]; });
    await test("F03", "playback error leaves download unverified", ["ERROR", false],
      async ({ begin, controller: c, finish }) => { begin(); c.stop(); await finish(); c.playbackError("decode error"); return [c.snapshot().phase, c.snapshot().output.verifiedPlayback]; });
    await test("G01", "discard finalized clip and restart", ["READY", null, true, 2, 1],
      async ({ begin, controller: c, finish, counts }) => { begin(); c.stop(); await finish(); c.clear(); return [c.snapshot().phase, c.snapshot().output, c.start(), counts.recorder, counts.release]; });
    await test("G02", "discard active clip, ignore late data and stop", ["READY", null, 1, ["ended", "ended"]],
      async ({ begin, controller: c, finish, marks, counts }) => { begin(); c.clear(); await finish(); return [c.snapshot().phase, c.snapshot().output, counts.release, marks()]; });
    await test("G03", "30 s requires verified short recording", [false, true],
      async ({ begin, controller: c, finish, tick }) => { c.consent("allowed"); const blocked = c.start({ seconds: 30 }); begin(); tick(5000); await finish(); c.verifyPlayback({ width: 720, height: 1280, duration: 5 }); c.clear(); return [blocked, c.start({ seconds: 30 })]; });
    return rows;
  }

  function format(rows) {
    return rows.filter((row) => row.pass).length + "/" + rows.length + " PASS\n" +
      rows.map(({ id, action, expected, actual, pass }) => `${id} ${pass ? "PASS" : "FAIL"} · ${action}\n  Kỳ vọng ${JSON.stringify(expected)}\n  Thực tế ${JSON.stringify(actual)}`).join("\n");
  }
  return { run, format };
})();
if (typeof module !== "undefined") module.exports = Spike05Tests;
if (typeof require !== "undefined" && require.main === module) {
  Spike05Tests.run().then((rows) => {
    console.log(Spike05Tests.format(rows));
    if (rows.some(({ pass }) => !pass)) process.exitCode = 1;
  });
}

"use strict";

const Spike05BTests = (() => {
  const life = typeof module === "undefined" ? Spike05BLifecycle : require("./lifecycle-controller");
  const resources = typeof module === "undefined" ? Spike05BResources : require("./resource-manager");

  function setup(config = {}) {
    let time = 0, serial = 0;
    const jobs = new Map(), tracks = [], recorders = [];
    const limits = { ...resources.LIMITS, ...config.limits };
    const timers = {
      setTimeout(fn, after) { const id = ++serial; jobs.set(id, { fn, at: time + after }); return id; },
      clearTimeout(id) { jobs.delete(id); },
    };
    function tick(to) {
      for (;;) {
        const task = [...jobs].filter(([, j]) => j.at <= to).sort((a, b) => a[1].at - b[1].at)[0];
        if (!task) break;
        jobs.delete(task[0]); time = task[1].at; task[1].fn();
      }
      time = to;
    }
    const createTrack = () => {
      const track = { readyState: "live", stop() { this.readyState = "ended"; } };
      tracks.push(track);
      return track;
    };
    class Recorder extends EventTarget {
      constructor() {
        super();
        this.state = "inactive";
        this.mimeType = "video/mp4";
        this.stops = this.pauses = this.resumes = 0;
      }
      signal(name, more = {}) { this.dispatchEvent(Object.assign(new Event(name), more)); }
      start() { this.state = "recording"; }
      stop() { this.stops++; this.state = "inactive"; }
      pause() { if (config.pauseError) throw Error("pause blocked"); this.pauses++; this.state = "paused"; }
      resume() { this.resumes++; this.state = "recording"; }
    }
    let confirmInspection;
    const controller = life.create({
      limits, timers, now: () => time,
      open({ owned, wire }) {
        if (config.unavailable) throw Error("Unsupported");
        const audio = createTrack();
        owned.attachAudio({ track: audio, release() { audio.stop(); } });
        owned.attachVideo([createTrack()]);
        const recorder = new Recorder();
        recorders.push(recorder);
        wire(recorder, { test: true });
        recorder.start();
      },
      inspect(blob) {
        if (config.delayedInspect) return new Promise((resolve) => { confirmInspection = resolve; });
        if (config.badOutput) return Promise.reject(Error("Bad playback"));
        return Promise.resolve({ container: "mp4", bytes: blob.size });
      },
    });
    const act = (type, plus = {}) => controller.emit({ type, activeMs: time, battleAttemptId: 1, ...plus });
    const snap = controller.snapshot;
    const rec = () => recorders.at(-1);
    const arm = () => { act("ALLOW"); act("ARENA_READY"); };
    const begin = () => { arm(); rec().signal("start"); };
    const drain = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
    const data = (bytes = "a") => rec().signal("dataavailable", { data: new Blob([bytes]) });
    const finish = async (bytes = "a") => { data(bytes); rec().signal("stop"); await drain(); };
    return { act, snap, begin, arm, rec, recorders, tracks, tick, finish, data, drain, timersLeft: () => jobs.size,
      verify: () => confirmInspection?.({ container: "mp4", bytes: 1 }) };
  }

  async function run() {
    const rows = [];
    async function test(id, event, expected, perform, settings) {
      let actual;
      try { actual = await perform(setup(settings)); }
      catch (error) { actual = error.message; }
      rows.push({ id, event, expected, actual, pass: JSON.stringify(expected) === JSON.stringify(actual) });
    }

    await test("A01", "arena without prior consent; later allow", ["CONSENT_PENDING", 0, 0],
      ({ act, snap, recorders }) => { act("ARENA_READY"); act("ALLOW"); return [snap().phase, recorders.length, snap().log.length]; });
    await test("A02", "decline, enter, then reset", ["DECLINED", 0, 0, "CONSENT_PENDING"],
      ({ act, snap, recorders }) => { act("DECLINE"); act("ARENA_READY"); const before = snap(); act("RESET"); return [before.phase, recorders.length, before.log.length, snap().phase]; });
    await test("A03", "allow only", ["ARMED", 0, 0], ({ act, snap, recorders }) => { act("ALLOW"); return [snap().phase, recorders.length, snap().log.length]; });
    await test("A04", "arena twice, actual start callback once", ["STARTING", "RECORDING", 1],
      ({ arm, act, rec, snap, recorders }) => { arm(); const before = snap().phase; act("ARENA_READY"); rec().signal("start"); return [before, snap().phase, recorders.length]; });
    await test("A05", "start timeout, late start, arena replay", ["ERROR", false, 1, true],
      ({ arm, tick, rec, act, snap, recorders, tracks }) => { arm(); tick(2000); rec().signal("start"); act("ARENA_READY"); return [snap().phase, snap().live, recorders.length, tracks.every(t=>t.readyState==="ended")]; });
    await test("B01", "defeat, retry, Selection and reentry keep ID/chunks", [true, 1, 1, ["arena","tutorial","defeat","retry","selection-return","arena-reentry"]],
      ({ begin, act, snap, data, recorders }) => { begin(); const id=snap().recordingId; data(); for(const name of ["tutorial","defeat","retry","selection-return","arena-reentry"]) act("MARK",{name}); act("ARENA_READY"); return [snap().recordingId===id,recorders.length,snap().resources.chunks,snap().log.map(e=>e.type)]; });
    await test("C01", "repeated pause/resume with separate native acknowledgements", ["RECORDING","PAUSED","RECORDING",1,1,20],
      ({ begin, act, snap, rec, tick }) => { begin(); tick(10); act("PAUSE"); act("PAUSE"); const before=snap().phase; rec().signal("pause"); const paused=snap().phase; tick(5010); act("RESUME"); act("RESUME"); rec().signal("resume"); tick(5020); return [before,paused,snap().phase,rec().pauses,rec().resumes,snap().mediaMs]; });
    await test("C02", "hide while STARTING, visible without explicit resume", ["STARTING","PAUSED",0,true],
      ({ arm, act, snap, rec }) => { arm(); act("HIDDEN"); act("RESUME"); const starting=snap().phase; rec().signal("start"); rec().signal("pause"); act("VISIBLE"); return [starting,snap().phase,rec().resumes,snap().pausedWanted]; });
    await test("C03", "manual stop while paused; interrupted output", ["PARTIAL_READY",1,true],
      async ({ begin, act, rec, finish, snap }) => { begin(); act("PAUSE"); rec().signal("pause"); act("MANUAL_STOP"); await finish(); return [snap().phase,rec().stops,snap().output.partial]; });
    await test("C04", "unsupported pause finalizes only its recorder", ["PARTIAL_READY",1,true],
      async ({ begin, act, rec, finish, snap }) => { begin(); act("PAUSE"); await finish(); return [snap().phase,rec().stops,snap().reason.startsWith("pause-resume-error")]; }, {pauseError:true});
    await test("C05", "resume requested before pause acknowledgement", ["RECORDING",1,1],
      ({ begin, act, rec, snap })=>{ begin(); act("PAUSE"); act("RESUME"); rec().signal("pause"); rec().signal("resume"); return [snap().phase,rec().pauses,rec().resumes]; });
    await test("C06", "missing pause ack gets fallback", ["PARTIAL_READY","pause-resume-timeout",1],
      async ({ begin, act, rec, tick, finish, snap })=>{ begin(); act("PAUSE"); tick(2000); await finish(); return [snap().phase,snap().reason,rec().stops]; });
    await test("D01", "victory marker then hold done twice, final chunk", [0,1,null,"PREVIEW_READY",3,false],
      async ({ begin, act, snap, rec, data, finish }) => { begin(); data("a"); act("MARK",{name:"victory"}); const before=rec().stops; act("VICTORY_HOLD_DONE"); act("VICTORY_HOLD_DONE"); const empty=snap().output; await finish("bc"); return [before,rec().stops,empty,snap().phase,snap().output.blob.size,snap().output.partial]; });
    await test("D02", "finalization deadline no stop event", ["ERROR",null,0],
      ({ begin, act, snap, tick, timersLeft }) => { begin(); act("VICTORY_HOLD_DONE"); tick(5000); return [snap().phase,snap().output,timersLeft()]; });
    await test("D03", "runtime error during finalization", ["PARTIAL_READY","lost"],
      async ({ begin, act, rec, finish, snap })=>{ begin(); act("VICTORY_HOLD_DONE"); rec().signal("error",{error:Error("lost")}); await finish(); return [snap().phase,snap().reason]; });
    await test("E01", "confirmed stop in STARTING waits for native start; no restart", ["PARTIAL_READY",1,1],
      async ({ arm, act, finish, rec, snap, recorders }) => { arm(); act("MANUAL_STOP"); rec().signal("start"); await finish(); act("ARENA_READY"); return [snap().phase,rec().stops,recorders.length]; });
    for (const [id, path] of [["E02","STARTING"],["E03","RECORDING"],["E04","PAUSED"],["E05","FINALIZING"]]) {
      await test(id, "reset in "+path+" then stale callback", ["CONSENT_PENDING",null,0,true,2],
        ({ arm, begin, act, rec, snap, tracks })=>{ if(path==="STARTING")arm();else begin(); if(path==="PAUSED"){act("PAUSE");rec().signal("pause");} if(path==="FINALIZING")act("MANUAL_STOP"); const old=rec();act("RESET");old.signal("dataavailable",{data:new Blob(["old"])});old.signal("stop");return [snap().phase,snap().output,snap().log.length,tracks.every(t=>t.readyState==="ended"),snap().journeyId]; });
    }
    await test("E06", "discard while async output validation pending", ["DISCARDED",null,0,1],
      async ({ begin, act, finish, verify, drain, recorders, snap })=>{ begin(); act("VICTORY_HOLD_DONE");await finish();act("DISCARD");verify();await drain();act("ARENA_READY");return [snap().phase,snap().output,snap().log.length,recorders.length]; }, {delayedInspect:true});
    await test("E07", "reset then older generation and older journey events", ["RECORDING",0,2],
      ({ begin, act, snap, recorders })=>{ begin();const token=snap().generation;act("RESET");begin();act("NATIVE_STOP",{token});act("VICTORY_HOLD_DONE",{journeyId:1});return [snap().phase,snap().stops,recorders.length]; });
    await test("E08", "discard completed output removes log and no restart", ["DISCARDED",null,0,1],
      async ({ begin, act, finish, snap, recorders })=>{ begin();act("VICTORY_HOLD_DONE");await finish();act("DISCARD");act("ARENA_READY");return [snap().phase,snap().output,snap().log.length,recorders.length]; });
    await test("F01", "unsupported recorder", ["UNAVAILABLE",null,"Unsupported"],
      ({ arm,snap })=>{arm();return [snap().phase,snap().output,snap().reason];},{unavailable:true});
    await test("F02", "empty final data", ["ERROR",null], async ({begin,act,finish,snap})=>{begin();act("MANUAL_STOP");await finish("");return [snap().phase,snap().output];});
    await test("F03", "failed playback cannot offer partial", ["ERROR",null,"Bad playback"],
      async ({begin,act,finish,snap})=>{begin();act("MANUAL_STOP");await finish();return [snap().phase,snap().output,snap().reason];},{badOutput:true});
    await test("F04", "bounded bytes discard output", ["ERROR",null,0],
      async ({begin,act,data,finish,snap})=>{begin();data("1234");await finish();return [snap().phase,snap().output,snap().resources.bytes];},{limits:{maxBytes:3}});
    await test("F05", "media guard allows playable partial, no restart", ["PARTIAL_READY","media-limit",true,1],
      async ({begin,act,tick,finish,snap,recorders})=>{begin();tick(30000);await finish();act("ARENA_READY");return [snap().phase,snap().reason,snap().output.partial,recorders.length];});
    await test("F06", "paused wall-clock guard", ["PARTIAL_READY","wall-limit",5],
      async ({begin,act,rec,tick,finish,snap})=>{begin();tick(5);act("PAUSE");rec().signal("pause");tick(60000);await finish();return [snap().phase,snap().reason,snap().metrics.mediaMs];});
    await test("F07", "recording log bounded, all resources released once", [3,0,0,0,true],
      async ({begin,act,finish,snap,tracks,timersLeft})=>{begin();for(let i=0;i<8;i++)act("MARK",{name:"test"});act("MANUAL_STOP");await finish();const s=snap();return [s.log.length,s.resources.listeners,s.resources.chunks,timersLeft(),tracks.every(t=>t.readyState==="ended")];},{limits:{maxLog:3}});
    await test("F08", "local preview source revoked once when cleared twice", ["blob:1"], () => {
      const revoked=[];const v={pause(){},load(){},removeAttribute(){}};
      const local=resources.createLocalOutput(v,{createObjectURL:()=>"blob:1",revokeObjectURL:(id)=>revoked.push(id)});
      local.show(new Blob(["a"]));local.show(null);local.show(null);return revoked;
    });
    return rows;
  }

  function format(rows) {
    return rows.filter((r)=>r.pass).length+"/"+rows.length+" PASS\n"+rows.map((r)=>
      `${r.id} ${r.pass?"PASS":"FAIL"} · ${r.event}\n  Kỳ vọng ${JSON.stringify(r.expected)}\n  Thực tế ${JSON.stringify(r.actual)}`).join("\n");
  }

  return { run, format };
})();
if (typeof module !== "undefined") module.exports = Spike05BTests;
if (typeof require !== "undefined" && require.main === module) {
  Spike05BTests.run().then((rows)=>{console.log(Spike05BTests.format(rows));if(rows.some(r=>!r.pass))process.exitCode=1;});
}

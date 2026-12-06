"use strict";

const Spike05BLifecycle = (() => {
  const rm = typeof module === "undefined" ? Spike05BResources : require("./resource-manager");

  function create({ open, inspect, now = () => performance.now(), timers = globalThis,
    limits = rm.LIMITS, onChange = () => {}, startEvent = "ARENA_READY",
    finishEvent = "VICTORY_HOLD_DONE", completionReason = "victory" }) {
    let journeyId = 1, generation = 0, nextRecordId = 0, session = null, output = null;
    let phase = "CONSENT_PENDING", permission = "pending", seenArena = false;
    let pausedWanted = false, hidden = false, reason = "", metrics = null, stops = 0, downloadAsked = false;
    const queue = [];
    let busy = false;

    function mediaMs(item, time = now()) {
      if (!item || item.startAt === null) return 0;
      return item.elapsed + (item.runAt === null ? 0 : Math.max(0, time - item.runAt));
    }

    function snapshot() {
      return { journeyId, phase, permission, recordingId: session?.id ?? output?.recordingId ?? metrics?.recordingId ?? null,
        generation, native: session?.recorder?.state ?? null, reason, output, stops, hidden, pausedWanted,
        downloadAsked, log: (session?.log ?? output?.log ?? []).map((entry) => ({ ...entry })),
        resources: session?.owned.metrics() ?? metrics?.cleanup ?? null, metrics,
        live: session !== null, mediaMs: session ? mediaMs(session) : metrics?.mediaMs ?? 0 };
    }

    function emit(event) {
      queue.push(event);
      if (busy) return;
      busy = true;
      try {
        while (queue.length) {
          reduce(queue.shift());
          onChange(snapshot());
        }
      } finally { busy = false; }
    }

    function log(item, type, context = {}) {
      if (!item) return;
      if (item.log.length >= limits.maxLog) return;
      item.log.push({ seq: item.log.length + 1, type, activeMs: context.activeMs ?? null,
        recordingId: item.id, battleAttemptId: context.battleAttemptId ?? null });
    }

    function ownedEvent(item, type, extra) {
      emit({ type, token: item.token, ...extra });
    }

    function clear(item, stopNative = false) {
      if (item !== session) return;
      const stats = item.owned.metrics();
      const elapsed = mediaMs(item);
      session = null;
      generation++;
      if (stopNative && item.recorder && item.recorder.state !== "inactive" && !item.stopCalled) {
        item.stopCalled = true;
        stops++;
        try { item.recorder.stop(); } catch { /* cleanup follows */ }
      }
      item.owned.release();
      metrics = { ...item.info, recordingId: item.id, mediaMs: elapsed, wallMs: now() - item.created,
        chunkBytes: stats.bytes, chunks: stats.chunks, empty: stats.empty,
        cleanup: item.owned.metrics() };
    }

    function fail(item, why, next = "ERROR") {
      if (item) clear(item, true);
      output = null;
      reason = why;
      phase = next;
    }

    function begin(event) {
      const item = {
        id: ++nextRecordId, token: ++generation, owned: rm.create({ limits, timers }),
        log: [], created: now(), startAt: null, runAt: null, elapsed: 0,
        recorder: null, stopCalled: false, pendingStop: null, pendingPause: null, info: { startup: {} },
      };
      session = item;
      phase = "STARTING";
      log(item, event.name ?? "arena", event);
      const markStartup = (step) => { item.info.startup[step] = Math.round(now() - item.created); };
      const wire = (recorder, info = {}) => {
        item.recorder = recorder;
        Object.assign(item.info, info);
        const callbacks = {
          start: () => ownedEvent(item, "NATIVE_START"),
          pause: () => ownedEvent(item, "NATIVE_PAUSE"),
          resume: () => ownedEvent(item, "NATIVE_RESUME"),
          dataavailable: ({ data }) => ownedEvent(item, "NATIVE_DATA", { data }),
          stop: () => ownedEvent(item, "NATIVE_STOP"),
          error: (value) => ownedEvent(item, "NATIVE_ERROR", { reason: value.error?.message || "MediaRecorder báo lỗi" }),
        };
        for (const [type, listener] of Object.entries(callbacks)) item.owned.listen(recorder, type, listener);
      };
      const checkOpen = () => {
        if (item === session && !item.recorder) throw Error("Thiếu recorder");
      };
      const rejectOpen = (error) => ownedEvent(item, "PREPARE_FAILED", { reason: error.message });
      item.startTimer = item.owned.later(() => ownedEvent(item, "START_TIMEOUT"), limits.startWaitMs);
      item.wallTimer = item.owned.later(() => ownedEvent(item, "GUARD", { reason: "wall-limit" }), limits.maxWallMs);
      try {
        const opening = open({ owned: item.owned, wire, markStartup,
          ended: () => ownedEvent(item, "NATIVE_ERROR", { reason: "Track kết thúc ngoài dự kiến" }) });
        if (opening) Promise.resolve(opening).then(checkOpen).catch(rejectOpen);
        else checkOpen();
      } catch (error) {
        rejectOpen(error);
      }
    }

    function freezeMedia(item) {
      item.elapsed = mediaMs(item);
      item.runAt = null;
      item.owned.cancel(item.mediaTimer);
    }

    function timeMedia(item) {
      item.runAt = now();
      item.mediaTimer = item.owned.later(() => ownedEvent(item, "GUARD", { reason: "media-limit" }),
        Math.max(0, limits.maxMediaMs - item.elapsed));
    }

    function syncPause(item, context) {
      if (item.pendingPause || item.pendingStop || !["RECORDING", "PAUSED"].includes(phase)) return;
      if (pausedWanted === (phase === "PAUSED")) return;
      const action = pausedWanted ? "pause" : "resume";
      try {
        item.pendingPause = action;
        item.pauseContext = { activeMs: context.activeMs, battleAttemptId: context.battleAttemptId };
        item.recorder[action]();
        item.pauseTimer = item.owned.later(() => ownedEvent(item, "PAUSE_TIMEOUT", { action }), limits.startWaitMs);
      } catch (error) {
        requestStop(item, "pause-resume-error: " + error.message, context);
      }
    }

    function requestStop(item, why, event = {}) {
      if (!item || item.pendingStop || item.stopCalled || phase === "FINALIZING") return;
      item.pendingStop = why;
      item.stopContext = event;
      if (phase === "STARTING") return;
      stopNative(item);
    }

    function stopNative(item) {
      if (item.stopCalled) return;
      item.stopCalled = true;
      stops++;
      freezeMedia(item);
      item.owned.cancel(item.pauseTimer);
      item.owned.cancel(item.wallTimer);
      phase = "FINALIZING";
      log(item, "stop:" + item.pendingStop, item.stopContext);
      item.finalTimer = item.owned.later(() => ownedEvent(item, "FINAL_TIMEOUT"), limits.finalWaitMs);
      try { if (item.recorder.state !== "inactive") item.recorder.stop(); }
      catch (error) { fail(item, error.message); }
    }

    function finalize(item) {
      if (item.verifying) return;
      item.verifying = true;
      if (!item.stopCalled) {
        item.pendingStop = "recorder-stopped";
        freezeMedia(item);
        phase = "FINALIZING";
        item.finalTimer = item.owned.later(() => ownedEvent(item, "FINAL_TIMEOUT"), limits.finalWaitMs);
      }
      item.owned.cancel(item.wallTimer);
      const blob = item.owned.blob(item.mime || item.recorder.mimeType);
      if (!blob.size || item.overflow) { fail(item, item.overflow ? "byte-limit: dữ liệu vượt guard" : "Blob rỗng"); return; }
      Promise.resolve().then(() => item === session ? inspect(blob, item.owned) : null).then((details) => {
        if (!details) return;
        ownedEvent(item, "VERIFIED", { blob, details });
      }, (error) => ownedEvent(item, "INVALID", { reason: error.message }));
    }

    function reduce(event) {
      const { type, token } = event;
      if (token !== undefined && token !== session?.token) return;
      if (event.journeyId !== undefined && event.journeyId !== journeyId) return;
      const item = session;
      if (type === "RESET") {
        if (item) clear(item, true);
        output = metrics = null;
        reason = "";
        generation++;
        journeyId++;
        permission = "pending";
        seenArena = pausedWanted = downloadAsked = false;
        stops = 0;
        phase = "CONSENT_PENDING";
        return;
      }
      if (type === "DISCARD") {
        if (!item && !output && phase !== "ARMED") return;
        if (item) clear(item, true);
        output = null;
        downloadAsked = false;
        reason = "Đã xóa bản ghi";
        phase = "DISCARDED";
        return;
      }
      if (type === "DOWNLOADED" && output) { downloadAsked = true; return; }
      if (type === "ALLOW" || type === "DECLINE") {
        if (phase !== "CONSENT_PENDING" || seenArena) return;
        permission = type === "ALLOW" ? "allowed" : "refused";
        phase = type === "ALLOW" ? "ARMED" : "DECLINED";
        return;
      }
      if (type === startEvent) {
        if (seenArena) return;
        seenArena = true;
        if (phase === "ARMED") begin(event);
        return;
      }
      if (type === "VISIBLE") { hidden = false; return; }
      if (type === "HIDDEN" || type === "PAUSE" || type === "RESUME") {
        if (type === "HIDDEN") hidden = true;
        if (type === "RESUME" && hidden) return;
        pausedWanted = type !== "RESUME";
        if (item) syncPause(item, event);
        return;
      }
      if (!item) return;
      if (type === "MARK") {
        if (phase === "RECORDING" || phase === "PAUSED") log(item, event.name, event);
        return;
      }
      if (type === "NATIVE_START") {
        if (phase !== "STARTING") return;
        item.info.startup.nativeStartMs = Math.round(now() - item.created);
        item.mime = item.recorder.mimeType;
        item.startAt = now();
        item.owned.cancel(item.startTimer);
        phase = "RECORDING";
        timeMedia(item);
        if (item.pendingStop) stopNative(item);
        else syncPause(item, event);
        return;
      }
      if (type === "NATIVE_PAUSE" || type === "NATIVE_RESUME") {
        const action = type === "NATIVE_PAUSE" ? "pause" : "resume";
        if (item.pendingPause !== action || phase === "FINALIZING") return;
        item.owned.cancel(item.pauseTimer);
        item.pendingPause = null;
        if (action === "pause") { freezeMedia(item); phase = "PAUSED"; }
        else { timeMedia(item); phase = "RECORDING"; }
        log(item, action, item.pauseContext);
        syncPause(item, item.pauseContext ?? {});
        return;
      }
      if (type === "PREPARE_FAILED" && phase === "STARTING") { fail(item, event.reason, "UNAVAILABLE"); return; }
      if (type === "START_TIMEOUT" && phase === "STARTING") {
        item.info.startup.nativeStateAtTimeout = item.recorder?.state ?? null;
        fail(item, "Quá hạn chờ recorder bắt đầu");
        return;
      }
      if (type === "FINAL_TIMEOUT" && phase === "FINALIZING") { fail(item, "Quá hạn finalization"); return; }
      if (type === "PAUSE_TIMEOUT" && item.pendingPause === event.action) {
        requestStop(item, "pause-resume-timeout", event);
        return;
      }
      if (type === "NATIVE_DATA") {
        if (item.overflow || item.verifying) return;
        if (!item.owned.append(event.data)) {
          item.overflow = true;
          requestStop(item, "byte-limit", event);
        }
        return;
      }
      if (type === "NATIVE_ERROR") {
        if (phase === "STARTING") { fail(item, event.reason); return; }
        if (phase === "FINALIZING" && item.pendingStop === completionReason) item.pendingStop = event.reason;
        else requestStop(item, event.reason, event);
        return;
      }
      if (type === "NATIVE_STOP") { finalize(item); return; }
      if (type === "INVALID") { fail(item, event.reason); return; }
      if (type === "VERIFIED") {
        if (!item.verifying || phase !== "FINALIZING") return;
        const partial = item.pendingStop !== completionReason;
        reason = item.pendingStop;
        output = { blob: event.blob, details: event.details, partial, recordingId: item.id, log: item.log.slice() };
        phase = partial ? "PARTIAL_READY" : "PREVIEW_READY";
        clear(item);
        return;
      }
      if (type === finishEvent || type === "MANUAL_STOP" || type === "GUARD") {
        const why = type === finishEvent ? completionReason : type === "MANUAL_STOP" ? "manual-stop" : event.reason;
        requestStop(item, why, event);
      }
    }

    return { emit, snapshot };
  }
  return { create };
})();
if (typeof module !== "undefined") module.exports = Spike05BLifecycle;

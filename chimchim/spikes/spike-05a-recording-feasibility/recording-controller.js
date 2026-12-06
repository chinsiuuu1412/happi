"use strict";

const Spike05Recording = (() => {
  const MIMES = [
    "video/mp4", "video/mp4;codecs=avc1.42001f,mp4a.40.2",
    "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm",
  ];
  const REQUEST = { width: 720, height: 1280, fps: 30, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 };
  const MAX_BYTES = 24 * 1024 * 1024;

  async function containerOf(blob) {
    const bytes = new Uint8Array(await blob.slice(0, 256).arrayBuffer());
    const chars = String.fromCharCode(...bytes);
    if (chars.slice(4, 8) === "ftyp") return "mp4";
    if (bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163 && chars.includes("webm")) return "webm";
    return null;
  }

  function capabilities(canvas, env = globalThis) {
    const recorder = env.MediaRecorder;
    return {
      canvasCapture: typeof canvas.captureStream === "function",
      audioContext: typeof env.AudioContext === "function",
      mediaStream: typeof env.MediaStream === "function",
      recorder: typeof recorder === "function",
      secureContext: env.isSecureContext ?? null,
      mime: Object.fromEntries(MIMES.map((mime) => [mime, typeof recorder?.isTypeSupported === "function"
        ? recorder.isTypeSupported(mime) : null])),
    };
  }

  function create({ canvas, audio, onUpdate = () => {}, onStart = () => {}, onStop = () => {},
    env = globalThis, now = () => performance.now() }) {
    let permission = "pending", phase = "IDLE", result = null, session = null, error = null, report = {};
    let shortPassed = false;
    const snapshot = () => ({
      permission, phase, error, report: { ...report }, output: result,
      shortPassed, busy: session !== null,
    });
    function update(next) { phase = next; onUpdate(snapshot()); }
    function release(current) {
      for (const timer of current.timers) env.clearTimeout(timer);
      for (const remove of current.listeners) remove();
      for (const track of current.videos) track.stop();
      current.audio?.release();
      current.chunks.length = 0;
      if (current.recordingStarted) onStop();
      report.cleanup = {
        video: current.videos.map((track) => track.readyState),
        audio: current.audio?.track.readyState ?? null,
        listeners: current.listeners.length,
        chunksRetained: current.chunks.length,
      };
      current.listeners.length = 0;
    }
    function fail(current, why, unavailable = false) {
      if (session !== current) return;
      error = why;
      const recorder = current.recorder;
      if (recorder?.state !== undefined && recorder.state !== "inactive") {
        try { recorder.stop(); } catch { /* release still runs */ }
      }
      session = null;
      release(current);
      update(unavailable ? "UNAVAILABLE" : "ERROR");
    }
    function consent(value) {
      if (!["allowed", "refused"].includes(value) || session) return false;
      permission = value;
      error = null;
      if (value === "refused") {
        clear();
        report = {};
      }
      update(result ? "PREVIEW_READY" : value === "allowed" ? "READY" : "IDLE");
      return true;
    }
    function stop() {
      const current = session;
      if (!current || phase !== "RECORDING") return false;
      current.requestedStop = true;
      current.stoppedAt = now();
      update("STOPPING");
      try {
        current.recorder.stop();
        current.timers.push(env.setTimeout(() => fail(current, "Quá hạn chờ hoàn tất video"), 5000));
      } catch (issue) { fail(current, issue.message); }
      return true;
    }
    async function finalize(current) {
      if (session !== current) return;
      if (!current.requestedStop) { fail(current, "Recorder dừng ngoài yêu cầu"); return; }
      update("FINALIZING");
      const recorder = current.recorder;
      const chunkMime = current.chunks.find((chunk) => chunk.type)?.type || "";
      const recorderMime = recorder.mimeType || current.startedMime || "";
      const blob = new Blob(current.chunks, { type: recorderMime || chunkMime });
      const chunkCount = current.chunks.length;
      const container = blob.size ? await containerOf(blob) : null;
      if (session !== current) return;
      const recordedMime = blob.type.split(";")[0];
      if (!container || (recordedMime && recordedMime !== "video/" + container)) {
        fail(current, blob.size ? "Container hoặc MIME đầu ra không hợp lệ" : "Recorder trả Blob rỗng");
        return;
      }
      report = {
        ...report, recorderMime, chunkMime, blobMime: blob.type, container, chunkCount,
        emptyChunks: current.emptyChunks, bytes: blob.size, elapsedSeconds: (current.stoppedAt - current.startedAt) / 1000,
        recorderVideoBitsPerSecond: recorder.videoBitsPerSecond ?? null,
        recorderAudioBitsPerSecond: recorder.audioBitsPerSecond ?? null,
      };
      result = { blob, container, verifiedPlayback: false };
      session = null;
      release(current);
      update("PREVIEW_READY");
    }
    function listen(current, event, listener) {
      const recorder = current.recorder;
      recorder.addEventListener(event, listener);
      current.listeners.push(() => recorder.removeEventListener(event, listener));
    }
    function start({ seconds = 5, mime = "auto" } = {}) {
      if (permission !== "allowed") {
        if (!session) update("CONSENT_REQUIRED");
        return false;
      }
      if (session || result || ![5, 10, 30].includes(seconds) || (seconds === 30 && !shortPassed) ||
          (mime !== "auto" && !MIMES.includes(mime))) return false;
      error = null;
      const caps = capabilities(canvas, env);
      report = { requested: { ...REQUEST, seconds, mime }, capabilities: caps, attempts: [] };
      if (!caps.canvasCapture || !caps.recorder || !caps.mediaStream || !caps.audioContext) {
        error = "Trình duyệt thiếu Canvas capture, Web Audio hoặc MediaRecorder";
        update("UNAVAILABLE");
        return false;
      }
      const current = { videos: [], audio: null, timers: [], listeners: [], chunks: [], bytes: 0, emptyChunks: 0 };
      session = current;
      update("STARTING");
      try {
        current.audio = audio.capture();
        current.videos = canvas.captureStream(REQUEST.fps).getVideoTracks();
        if (current.videos.length !== 1 || current.audio.track.kind !== "audio") throw Error("Cần đúng một video track và một game audio track");
        const video = current.videos[0];
        report.tracks = { video: video.getSettings?.() ?? {}, audio: current.audio.track.getSettings?.() ?? {},
          kinds: [video.kind, current.audio.track.kind] };
        const stream = new env.MediaStream([video, current.audio.track]);
        const candidates = mime === "auto" ? [...MIMES.filter((entry) => caps.mime[entry] !== false), ""] : [mime];
        const { videoBitsPerSecond, audioBitsPerSecond } = REQUEST;
        for (const candidate of candidates) {
          const attempt = { mime: candidate || "browser default", init: false, requestedStart: false };
          report.attempts.push(attempt);
          try {
            if (candidate && caps.mime[candidate] === false) throw Error("MIME bị API từ chối");
            current.recorder = new env.MediaRecorder(stream, {
              ...(candidate ? { mimeType: candidate } : {}), videoBitsPerSecond, audioBitsPerSecond,
            });
            attempt.init = true;
            listen(current, "start", () => {
              if (session !== current) return;
              current.startedAt = now();
              current.startedMime = current.recorder.mimeType;
              current.recordingStarted = true;
              report.startedMime = current.startedMime;
              current.timers.push(env.setTimeout(stop, seconds * 1000));
              onStart(seconds, current.startedAt);
              update("RECORDING");
            });
            listen(current, "dataavailable", ({ data }) => {
              if (session !== current) return;
              if (!data.size) { current.emptyChunks++; return; }
              current.bytes += data.size;
              if (current.bytes > MAX_BYTES) { fail(current, "Bản ghi vượt giới hạn dữ liệu thử"); return; }
              current.chunks.push(data);
            });
            listen(current, "stop", () => {
              finalize(current).catch((issue) => fail(current, issue.message));
            });
            listen(current, "error", (event) => fail(current, event.error?.message || "MediaRecorder báo lỗi"));
            video.requestFrame?.();
            current.recorder.start(500);
            attempt.requestedStart = true;
            current.timers.push(env.setTimeout(() => {
              if (!current.recordingStarted) fail(current, "Quá hạn khởi động MediaRecorder");
            }, 5000));
            return true;
          } catch (issue) {
            for (const remove of current.listeners.splice(0)) remove();
            attempt.error = issue.message;
          }
        }
        fail(current, "Không khởi tạo được MIME tương thích", true);
      } catch (issue) { fail(current, issue.message); }
      return false;
    }
    function verifyPlayback({ width, height, duration }) {
      if (!result || !width || !height) return false;
      result = { ...result, verifiedPlayback: true };
      report.playback = {
        width, height, duration: Number.isFinite(duration) && duration > 0 ? duration : null,
        estimatedTotalBitsPerSecond: Number.isFinite(duration) && duration > 0 ? Math.round(result.blob.size * 8 / duration) : null,
      };
      if (report.requested.seconds <= 10 && report.elapsedSeconds >= 4.5) shortPassed = true;
      update("PREVIEW_READY");
      return true;
    }
    function playbackError(reason) {
      if (!result) return;
      result = { ...result, verifiedPlayback: false };
      error = reason;
      update("ERROR");
    }
    function clear() {
      if (session) fail(session, "Đã hủy phiên ghi");
      result = null;
      error = null;
      update(permission === "allowed" ? "READY" : "IDLE");
    }
    return { consent, start, stop, clear, snapshot, verifyPlayback, playbackError };
  }
  return { create, MIMES, REQUEST, capabilities, containerOf };
})();
if (typeof module !== "undefined") module.exports = Spike05Recording;

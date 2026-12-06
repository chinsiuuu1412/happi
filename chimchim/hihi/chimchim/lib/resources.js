"use strict";

const Spike05BResources = (() => {
  const LIMITS = Object.freeze({ maxMediaMs: 30000, maxWallMs: 60000, maxBytes: 24 * 1024 * 1024,
    maxLog: 100, startWaitMs: 2000, finalWaitMs: 5000 });

  function create({ limits = LIMITS, timers = globalThis } = {}) {
    let released = false, chunks = [], bytes = 0, empty = 0;
    const listeners = [], scheduled = new Set(), disposers = [];
    let videoTracks = [], recordingAudio = null;
    return {
      attachVideo(tracks) { videoTracks = [...tracks]; },
      attachAudio(source) { recordingAudio = source; },
      listen(source, type, handler) {
        source.addEventListener(type, handler);
        listeners.push(() => source.removeEventListener(type, handler));
      },
      own(dispose) { disposers.push(dispose); },
      later(callback, ms) {
        const token = timers.setTimeout(() => { scheduled.delete(token); callback(); }, ms);
        scheduled.add(token);
        return token;
      },
      cancel(token) {
        if (!scheduled.delete(token)) return;
        timers.clearTimeout(token);
      },
      append(blob) {
        if (released) return false;
        if (!blob?.size) { empty++; return true; }
        if (bytes + blob.size > limits.maxBytes) return false;
        chunks.push(blob);
        bytes += blob.size;
        return true;
      },
      blob(mime) { return new Blob(chunks, { type: mime || chunks[0]?.type || "" }); },
      metrics() {
        return { bytes, chunks: chunks.length, empty, listeners: listeners.length, timers: scheduled.size,
          released, video: videoTracks.map((track) => track.readyState), audio: recordingAudio?.track.readyState ?? null };
      },
      release() {
        if (released) return;
        released = true;
        for (const token of scheduled) timers.clearTimeout(token);
        scheduled.clear();
        for (const remove of listeners.splice(0)) remove();
        for (const dispose of disposers.splice(0)) dispose();
        for (const track of videoTracks) track.stop();
        recordingAudio?.release();
        chunks = [];
        bytes = 0;
      },
    };
  }

  function createLocalOutput(video, urlAPI = URL) {
    let objectURL = null;
    let blob = null;
    return {
      show(next) {
        if (blob === next) return;
        video.pause();
        video.removeAttribute("src");
        video.load();
        if (objectURL) urlAPI.revokeObjectURL(objectURL);
        blob = next;
        objectURL = blob ? urlAPI.createObjectURL(blob) : null;
        if (objectURL) video.src = objectURL;
        video.hidden = !objectURL;
      },
      matches(source) { return objectURL !== null && objectURL === source; },
    };
  }

  return { LIMITS, create, createLocalOutput };
})();
if (typeof module !== "undefined") module.exports = Spike05BResources;

const RUNTIME_SOUNDS = new Set(["bgm", "ui-click", "costume-selection", "answer-confirmation",
  "arcade-action-01", "arcade-action-02", "arcade-finisher"]);

export function createGameAudio() {
  let context, master, music, effects, buffer, source, startedAt;
  let position = 0, muted = false, paused = false, wanted = false, closed = false;
  let videoPreview = false;
  const clips = new Map(), active = new Set();

  function syncMusic() {
    if (!wanted || muted || paused || videoPreview || !buffer || context?.state !== "running" || closed) {
      if (source) {
        position = (position + context.currentTime - startedAt) % buffer.duration;
        source.stop(); source.disconnect(); source = null;
      }
      return;
    }
    if (source) return;
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(music);
    startedAt = context.currentTime;
    source.start(0, position);
  }

  async function enable() {
    if (closed) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain(); music = context.createGain(); effects = context.createGain();
      master.gain.value = muted || paused ? 0 : 1;
      music.gain.value = .35; effects.gain.value = .25;
      music.connect(master); effects.connect(master); master.connect(context.destination);
    }
    if (context.state !== "running") await context.resume();
    syncMusic();
  }

  function load(entries, base = new URL("./", import.meta.url)) {
    if (!entries || !context) return;
    for (const [id, path] of Object.entries(entries)) {
      if (!RUNTIME_SOUNDS.has(id) || clips.has(id)) continue;
      const url = new URL(path.replace(/^\//, ""), base);
      const task = fetch(url).then(r => {
        if (!r.ok) throw Error("Audio HTTP " + r.status);
        return r.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).then(decoded => {
        if (closed) return;
        clips.set(id, decoded);
        if (id === "bgm") { buffer = decoded; syncMusic(); }
      }).catch(() => {});
      clips.set(id, task);
    }
  }

  function stopEffects() {
    for (const node of active) { node.stop(); node.disconnect(); }
    active.clear();
  }

  function update() {
    if (context) {
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(muted || paused ? 0 : 1, now);
    }
    if (muted || paused) stopEffects();
    syncMusic();
  }

  function play(id) {
    const clip = clips.get(id);
    if (muted || paused || context?.state !== "running" || !(clip instanceof AudioBuffer)) return false;
    const node = context.createBufferSource();
    node.buffer = clip;
    node.connect(effects);
    active.add(node);
    node.onended = () => { active.delete(node); node.disconnect(); };
    node.start();
    return true;
  }

  function capture() {
    if (context?.state !== "running") throw Error("Game audio is unavailable");
    const destination = context.createMediaStreamDestination();
    master.connect(destination);
    const silence = context.createConstantSource();
    silence.offset.value = 0;
    silence.connect(master);
    silence.start();
    const track = destination.stream.getAudioTracks()[0];
    let released = false;
    return { track, release() {
      if (released) return;
      released = true;
      silence.stop(); silence.disconnect(); master.disconnect(destination); track.stop();
    } };
  }

  return { enable, load, play, capture,
    startMusic() { wanted = true; syncMusic(); },
    setVideoPreview(value) {
      if (videoPreview === value) return;
      videoPreview = value;
      syncMusic();
    },
    mute(value) { muted = value; update(); },
    pause() { paused = true; update(); },
    resume() { paused = false; update(); },
    state: () => context?.state,
    async close() {
      closed = true;
      syncMusic(); stopEffects();
      if (context && context.state !== "closed") await context.close();
    },
  };
}

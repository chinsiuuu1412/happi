"use strict";

const Spike05Audio = (() => {
  function create() {
    let context = null, master = null, muted = false;
    const tones = new Set();

    async function enable() {
      if (!globalThis.AudioContext) throw Error("Web Audio không khả dụng");
      if (!context || context.state === "closed") {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(context.destination);
      }
      if (context.state !== "running") await context.resume();
      if (context.state !== "running") throw Error("AudioContext chưa chạy");
    }

    function mute(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(value ? 0 : 1, context.currentTime, 0.012);
    }

    function tone(frequency = 440, delay = 0) {
      if (context?.state !== "running") return false;
      const sound = context.createOscillator();
      const envelope = context.createGain();
      const at = context.currentTime + delay;
      sound.type = "sine";
      sound.frequency.value = frequency;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(0.065, at + 0.025);
      envelope.gain.setValueAtTime(0.065, at + 0.16);
      envelope.gain.linearRampToValueAtTime(0, at + 0.23);
      sound.connect(envelope).connect(master);
      tones.add(sound);
      sound.addEventListener("ended", () => { sound.disconnect(); envelope.disconnect(); tones.delete(sound); }, { once: true });
      sound.start(at);
      sound.stop(at + 0.24);
      return true;
    }

    function stopTones() {
      for (const sound of tones) sound.stop();
    }

    function capture() {
      if (context?.state !== "running") throw Error("Hãy bật audio thử trước");
      const destination = context.createMediaStreamDestination();
      master.connect(destination);
      const track = destination.stream.getAudioTracks()[0];
      if (!track) { master.disconnect(destination); throw Error("Không tạo được game audio track"); }
      // Keep audio timestamps flowing before the first tone, including a muted or repeated attempt.
      const silence = context.createConstantSource();
      silence.offset.value = 0;
      silence.connect(master);
      silence.start();
      const input = master;
      let released = false;
      return {
        track,
        release() {
          if (released) return;
          released = true;
          silence.stop();
          silence.disconnect();
          input.disconnect(destination);
          track.stop();
        },
      };
    }

    async function close() {
      stopTones();
      if (!context) return;
      const owned = context;
      context = master = null;
      if (owned.state !== "closed") await owned.close();
    }

    return { enable, tone, mute, capture, stopTones, close, state: () => context?.state ?? "off" };
  }
  return { create };
})();

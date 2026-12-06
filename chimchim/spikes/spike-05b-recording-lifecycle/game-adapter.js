// Local copy of SPIKE-04 state-machine.js with transition and audio notification hooks.
"use strict";

const Spike05BGame = (() => {
  const ANSWER_WINDOW = 10000;
  const WATCHDOG = 1000;
  const HISTORY_LIMIT = 100;
  const terminal = (phase) => phase === "SUCCESS" || phase === "DEFEAT";

  function createClock(read) {
    let origin = 0, elapsed = 0, running = false;
    function now() { return elapsed + (running ? Math.max(0, read() - origin) : 0); }
    function stop() { elapsed = now(); running = false; }
    function start() {
      if (!running) { origin = read(); running = true; }
    }
    function reset() { elapsed = 0; origin = read(); running = false; }
    return { now, start, stop, reset, pause: stop, resume: start };
  }

  function append(history, event) {
    history.push(event);
    if (history.length > HISTORY_LIMIT) history.shift();
  }

  function createAudio() {
    const history = [];
    let available = true, muted = false, paused = false;
    let lastKey = null;
    return {
      configure(options) {
        available = options.available ?? available;
        muted = options.muted ?? muted;
      },
      pause() { paused = true; },
      resume() { paused = false; },
      reset() { lastKey = null; paused = false; },
      request(event) {
        const key = event.sessionId + "/" + event.roundId + "/" + event.resolutionId;
        if (lastKey === key) return;
        lastKey = key;
        const status = !available ? "unavailable" : muted ? "muted" : paused ? "paused" : "simulated";
        append(history, { type: "AUDIO_CUE_REQUESTED", ...event, status });
      },
      snapshot() { return history.map((event) => ({ ...event })); },
    };
  }

  function createGame({ read, animation, onTransition = () => {}, onAudio = () => {} }) {
    const clock = createClock(read);
    const audio = createAudio();
    const history = [];
    const queue = [];
    let session = 0, round = 0, resolution = 0, sequence = 0;
    let processing = false;
    let state = fresh(false);
    clock.reset();
    clock.start();

    function fresh(hidden) {
      return {
        sessionId: ++session, roundId: null, phase: "READY", previousPhase: null,
        roundNumber: 0, paused: hidden, hidden, deadline: null, accepted: null,
        resolutionId: null, playbackId: null, animationStartedAt: null, watchdog: null,
        committed: false, outcomes: 0, cueCount: 0, completionCount: 0, fallbackCount: 0, rejected: 0,
      };
    }

    function phase(next) {
      state.previousPhase = state.phase;
      state.phase = next;
    }

    function owners() {
      const { sessionId, roundId, resolutionId, playbackId } = state;
      return { sessionId, roundId, resolutionId, playbackId };
    }

    function matchesRound(event) {
      return event.sessionId === state.sessionId && event.roundId === state.roundId;
    }

    function matchesPlayback(event) {
      return matchesRound(event) && event.resolutionId === state.resolutionId &&
        state.playbackId !== null && event.playbackId === state.playbackId;
    }

    function dispatch(input) {
      const event = {
        ...input, payload: { ...input.payload }, eventId: input.eventId ?? ++sequence,
        activeAtMs: input.activeAtMs ?? clock.now(),
      };
      const entry = { event, result: false };
      queue.push(entry);
      if (processing) return false;
      processing = true;
      try {
        while (queue.length) {
          const current = queue.shift();
          const before = state.phase;
          current.result = transition(current.event);
          if (current.result) onTransition({ event: current.event, before, phase: state.phase, ...owners() });
          if (!current.result) state.rejected++;
          append(history, { ...current.event, accepted: current.result, phase: state.phase });
        }
      } finally {
        processing = false;
      }
      return entry.result;
    }

    const unsubscribe = animation.subscribe((event) => {
      const activeAtMs = matchesPlayback(event) && Number.isFinite(event.payload.animationAtMs)
        ? state.animationStartedAt + event.payload.animationAtMs : clock.now();
      dispatch({ ...event, activeAtMs });
    });

    function reset() {
      animation.cancel();
      audio.reset();
      state = fresh(state.hidden);
      clock.reset();
      if (state.paused) audio.pause();
      else clock.start();
    }

    function lock(result, at) {
      state.accepted = result;
      state.deadline = null;
      state.resolutionId = ++resolution;
      state.watchdog = at + WATCHDOG;
      phase("RESOLUTION_LOCKED");
      const playbackId = animation.start(owners(), at);
      dispatch({ ...owners(), playbackId, type: "ANIMATION_STARTED", activeAtMs: at });
    }

    function commit(at) {
      if (state.committed) return;
      state.committed = true;
      state.outcomes++;
      phase("OUTCOME_COMMITTED");
      const cue = { ...owners(), activeAtMs: at, cueId: "outcome" };
      audio.request(cue);
      onAudio(cue);
    }

    function finish(at, fallback) {
      if (fallback) state.fallbackCount++;
      commit(at);
      animation.cancel();
      state.playbackId = null;
      state.watchdog = null;
      phase(state.accepted !== "A" ? "DEFEAT" : state.roundNumber === 2 ? "SUCCESS" : "NEXT_ROUND");
    }

    function transition(event) {
      const { type, activeAtMs: at, payload } = event;
      if (event.sessionId !== state.sessionId || !Number.isFinite(at) || at < 0) return false;
      if (type === "SESSION_RESET" || (type === "RETRY" && terminal(state.phase))) {
        reset();
        return true;
      }
      if (type === "VISIBILITY_SHOWN") { state.hidden = false; return true; }
      if (type === "PAUSE_REQUESTED" || type === "VISIBILITY_HIDDEN") {
        if (type === "VISIBILITY_HIDDEN") state.hidden = true;
        if (!state.paused) {
          clock.pause();
          state.paused = true;
          audio.pause();
          animation.pause(clock.now());
        }
        return true;
      }
      if (type === "RESUME_REQUESTED") {
        if (state.hidden || payload.explicit !== true) return false;
        if (state.paused) {
          state.paused = false;
          audio.resume();
          clock.resume();
          animation.resume(clock.now());
        }
        return true;
      }
      if (state.paused || terminal(state.phase) || !matchesRound(event)) return false;
      if (type === "ROUND_STARTED" && ["READY", "NEXT_ROUND"].includes(state.phase)) {
        state.roundId = ++round;
        state.roundNumber++;
        state.accepted = state.resolutionId = state.animationStartedAt = null;
        state.committed = false;
        phase("QUESTION_REVEAL");
        return true;
      }
      if (type === "QUESTION_REVEALED" && state.phase === "QUESTION_REVEAL") {
        state.deadline = at + ANSWER_WINDOW;
        phase("AWAITING_ANSWER");
        return true;
      }
      if (state.phase === "AWAITING_ANSWER") {
        if (type === "ANSWER_SUBMITTED" && ["A", "B"].includes(payload.option) && at < state.deadline) {
          lock(payload.option, at);
          return true;
        }
        if (type === "ROUND_TIMEOUT" && at >= state.deadline) {
          lock("TIMEOUT", state.deadline);
          return true;
        }
      }
      if (type === "ANIMATION_STARTED" && state.phase === "RESOLUTION_LOCKED" &&
          event.resolutionId === state.resolutionId && Number.isSafeInteger(event.playbackId)) {
        state.playbackId = event.playbackId;
        state.animationStartedAt = at;
        phase("ANIMATION_PLAYING");
        animation.play(at);
        return true;
      }
      if (!matchesPlayback(event)) return false;
      if (type === "ANIMATION_CUE" && state.phase === "ANIMATION_PLAYING" &&
          payload.animationId === "one-shot-hold" && payload.cueId === "edge") {
        state.cueCount++;
        commit(at);
        return true;
      }
      if (type === "ANIMATION_COMPLETED" && payload.animationId === "one-shot-hold") {
        state.completionCount++;
        finish(at, !state.committed);
        return true;
      }
      if (type === "ANIMATION_FAILED" || (type === "ANIMATION_WATCHDOG" && at >= state.watchdog)) {
        finish(at, true);
        return true;
      }
      return false;
    }

    function send(type, payload = {}) { return dispatch({ ...owners(), type, payload }); }

    function pump() {
      if (state.paused) return;
      const now = clock.now();
      if (state.deadline !== null && now >= state.deadline) send("ROUND_TIMEOUT");
      if (state.playbackId === null) return;
      const watchdog = state.watchdog;
      animation.tick(Math.min(now, watchdog));
      if (state.playbackId !== null && now >= watchdog) {
        dispatch({ ...owners(), type: "ANIMATION_WATCHDOG", activeAtMs: watchdog });
      }
    }

    return {
      act(type, payload) { pump(); return send(type, payload); },
      dispatch, pump,
      configureAudio: audio.configure,
      snapshot() {
        const active = clock.now();
        return { ...state, active, remaining: state.deadline === null ? null : Math.max(0, state.deadline - active) };
      },
      log() { return history.map((event) => ({ ...event, payload: { ...event.payload } })); },
      audioLog: audio.snapshot,
      dispose() { unsubscribe(); animation.cancel(); clock.stop(); },
    };
  }
  return { createGame, createClock };
})();
if (typeof module !== "undefined") module.exports = Spike05BGame;

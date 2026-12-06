"use strict";
const Spike05BGame = (() => {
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
  return { createClock };
})();

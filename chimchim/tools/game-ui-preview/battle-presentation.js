const TRAVEL_MS = 180;
const FALLBACK_MS = 360;
const ease = t => t * t * (3 - 2 * t);

export function createBattlePresentation(Playback) {
  let current;
  return {
    start(now, { resource, hero, reduced, impactDelay = 0, onRelease, onCue, onComplete }) {
      const travel = hero && resource ? TRAVEL_MS : 0;
      const playback = resource ? new Playback() : null;
      if (playback) playback.reset(resource.clip);
      current = { resource, playback, hero, reduced, onCue, onComplete, travel,
        start: now, playAt: now + travel, endAt: now + travel * 2 + (resource?.clip.total ?? FALLBACK_MS),
        impactDelay, impactAt: null, onRelease, cueSent: false };
    },
    cancel() { current = undefined; },
    tick(now) {
      const p = current;
      if (!p || now < p.playAt) return;
      if (p.playback) {
        if (p.playback.state === "stopped") p.playback.resume(p.playAt);
        p.playback.tick(now);
      }
      const cue = p.playback?.history.find(event => event.instance === p.playback.id &&
        event.type === "cue" && event.cue === (p.hero ? "impact" : "magic-release"));
      const finished = p.playback?.history.some(event => event.instance === p.playback.id && event.type === "complete");
      if (p.impactAt === null && (cue || finished || now >= p.endAt)) {
        p.impactAt = now + p.impactDelay;
        p.onRelease?.(now);
      }
      if (!p.cueSent && p.impactAt !== null && now >= p.impactAt) {
        p.cueSent = true;
        p.onCue(now, Boolean(cue));
      }
      if (now >= p.endAt && p.cueSent && current === p) {
        current = undefined;
        p.onComplete(now);
      }
    },
    sample(now) {
      const p = current;
      if (!p) return null;
      const playEnd = p.endAt - p.travel;
      const advance = p.travel && !p.reduced ? 115 * (now < p.playAt
        ? ease(Math.min(1, (now - p.start) / p.travel))
        : 1 - ease(Math.min(1, Math.max(0, (now - playEnd) / p.travel)))) : 0;
      return { advance, elapsed: p.playback?.elapsed ?? 0,
        resource: now >= p.playAt && now <= playEnd ? p.resource : undefined };
    },
  };
}

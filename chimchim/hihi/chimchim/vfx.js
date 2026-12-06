const GOLD = "#ffe4a8";
const COLORS = [GOLD, "#fff1db", "#b6a0e2", "#e99575"];
const specs = {
  costume: { ms: 400, slot: "costume" },
  magic: { ms: 360, slot: "attack" },
  reaction: { ms: 120, slot: "reaction" },
  arcadeImpact: { ms: 180, slot: "arcadeImpact" },
  dissolve: { ms: 420, slot: "dissolve" },
  fireworks: { ms: 2250, slot: "fireworks" },
  confetti: { ms: 2500, slot: "confetti" },
  birthday: { ms: 450, slot: "birthday" },
};

function cross(ctx, x, y, size) {
  x = Math.round(x);
  y = Math.round(y);
  ctx.fillRect(x - size, y - 1, size * 2 + 1, 3);
  ctx.fillRect(x - 1, y - size, 3, size * 2 + 1);
}

export function curtainShape(progress, circle) {
  const coverage = Math.min(progress, 1 - progress) * 2;
  return circle ? `circle(${coverage * 105}% at center)` :
    progress < .5 ? `inset(0 ${100 * (1 - coverage)}% 0 0)` :
      `inset(0 0 0 ${100 * (1 - coverage)}%)`;
}

export function paintCurtain(ctx, progress, circle) {
  const coverage = Math.min(progress, 1 - progress) * 2;
  ctx.fillStyle = "#251d2a";
  if (circle) {
    ctx.beginPath();
    ctx.arc(180, 320, 400 * coverage, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const width = Math.ceil(360 * coverage);
    ctx.fillRect(progress < .5 ? 0 : 360 - width, 0, width, 640);
  }
}

export function createEffects() {
  const effects = new Map();
  let scene = "";

  function enter(next, keepReaction = false) {
    const reaction = keepReaction ? effects.get("reaction") : null;
    scene = next;
    effects.clear();
    if (reaction) effects.set("reaction", reaction);
  }
  function paint(type, ctx, { x, y, direction, pixels }, t, reduced) {
    if (type === "costume" || type === "birthday") {
      ctx.fillStyle = GOLD;
      const offsets = type === "costume" ? [[-44, -82], [45, -54], [-36, -24], [38, -111]] :
        [[-145, -24], [145, -24], [-163, 132], [163, 162]];
      ctx.globalAlpha = reduced ? .75 : .85 * (1 - t);
      for (const [dx, dy] of offsets) cross(ctx, x + dx, y + dy - (reduced ? 0 : 10 * t), 3);
    } else if (type === "magic") {
      const center = Math.round(x + direction * (reduced ? 30 : 20 + 158 * t));
      ctx.globalAlpha = reduced ? .75 : Math.min(1, t * 8);
      ctx.fillStyle = "#195836";
      ctx.fillRect(center - 22, y - 25, 42, 50);
      ctx.fillRect(center - 29, y - 15, 58, 30);
      ctx.fillStyle = "#46b747";
      ctx.fillRect(center - 21, y - 17, 40, 34);
      ctx.fillRect(center - 25, y - 9, 48, 18);
      ctx.fillStyle = "#c7fa79";
      ctx.fillRect(center - 18, y - 9, 28, 18);
      ctx.fillRect(center - 10, y - 14, 16, 28);
      if (!reduced) {
        ctx.fillStyle = "#55b956";
        for (let i = 0; i < 4; i++) {
          const shift = Math.round(8 * Math.sin(i + t * 8));
          ctx.fillRect(center + 33 + i * 7, y + shift, 5 - i, 5 - i);
        }
      }
    } else if (type === "arcadeImpact") {
      ctx.globalAlpha = reduced ? .72 : .92 * (1 - t);
      ctx.fillStyle = GOLD;
      const gap = reduced ? 6 : Math.round(6 + 9 * t);
      cross(ctx, x, y, 5);
      ctx.fillRect(x - gap - 3, y - gap, 3, 3);
      ctx.fillRect(x + gap, y + gap, 3, 3);
    } else if (type === "reaction") {
      ctx.globalAlpha = reduced ? .75 : .9 * (1 - t);
      ctx.fillStyle = direction > 0 ? "#8eea5f" : GOLD;
      cross(ctx, x - 30, y - 12, 4);
      cross(ctx, x + 27, y + 10, 3);
    } else if (type === "dissolve" && !reduced) {
      ctx.globalAlpha = 1 - t;
      pixels.forEach(([px, py, color], index) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(px + ((index % 7) - 2) * 7 * t),
          Math.round(py - (10 + (index % 5) * 7) * t), 3, 3);
      });
    } else if (type === "fireworks" && !reduced) {
      for (let burst = 0; burst < 3; burst++) {
        const time = t * 3 - burst * .62;
        if (time < 0 || time >= 1) continue;
        ctx.globalAlpha = (1 - time) * .8;
        for (let i = 0; i < 12; i++) {
          const angle = i * Math.PI / 6;
          const reach = 7 + time * 29;
          ctx.fillStyle = COLORS[(i + burst) % COLORS.length];
          ctx.fillRect(Math.round(63 + 115 * burst + Math.cos(angle) * reach),
            Math.round(99 + (burst % 2) * 36 + Math.sin(angle) * reach), 4, 4);
        }
      }
    } else if (type === "confetti" && !reduced) {
      ctx.globalAlpha = Math.min(.7, (1 - t) * 3);
      for (let i = 0; i < 30; i++) {
        const side = i % 2 ? 1 : -1;
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.fillRect(Math.round((side > 0 ? 327 : 19) + (i % 5) * 2 + side * 7 * Math.sin(t * 5 + i)),
          Math.round(114 + (i * 21 % 117) + t * (90 + i % 7 * 17)), 3, 4);
      }
    }
  }
  return {
    enter,
    start(type, now, options = {}) {
      const { slot, ms } = specs[type];
      if (options.owner !== undefined && effects.get(slot)?.owner === options.owner) return;
      effects.set(slot, { type, start: now, end: now + ms, ...options });
    },
    progress(type, now) {
      const effect = effects.get(specs[type].slot);
      return effect ? Math.max(0, Math.min(1, (now - effect.start) / (effect.end - effect.start))) : 1;
    },
    pending(now) {
      return Array.from(effects.values()).some(effect => now < effect.end);
    },
    draw(ctx, now, reduced, sceneId) {
      if (scene !== sceneId) return;
      ctx.save();
      for (const [slot, effect] of effects) {
        if (now >= effect.end) { effects.delete(slot); continue; }
        ctx.globalAlpha = 1;
        paint(effect.type, ctx, effect, Math.max(0, (now - effect.start) / (effect.end - effect.start)), reduced);
      }
      ctx.restore();
    },
  };
}

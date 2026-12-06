import { createRenderLoop, defaultActors, drawGuides, paintScene, readPng } from "/renderer.js";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const backdrop = document.createElement("canvas");
backdrop.width = 360;
backdrop.height = 640;
const bg = backdrop.getContext("2d", { alpha: false });
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const status = document.querySelector("#status");
const guides = document.querySelector("#guides");
const motion = document.querySelector("#motion");
const buttons = [...document.querySelectorAll("[data-scene]")];
const curtains = [[104, 123, 16, 54], [246, 123, 18, 52]];
const foliage = [[0, 219, 15, 22], [346, 220, 14, 23]];
const grass = [[164, 565, 30, 11], [167, 599, 23, 10]];
const motes = [[145,286,0], [176,275,1.1], [219,290,2.2], [161,313,2.8], [207,319,4.2]];
const actors = {
  selection: defaultActors("selection", "S01"),
  battle: defaultActors("battle", "S01"),
};
let assets, scene = "selection", epoch, effectiveMotion = false;

const loop = createRenderLoop(requestAnimationFrame.bind(window), cancelAnimationFrame.bind(window), now => {
  draw(now);
  return effectiveMotion && !document.hidden;
});

function moveInterior(source, patches, elapsed, period, axis) {
  for (const [i,[x,y,w,h]] of patches.entries()) {
    const step = Math.round(Math.sin(elapsed * 2 * Math.PI / period + i * 1.5));
    if (!step) continue;
    bg.save();
    bg.beginPath();
    bg.rect(x+2, y+2, w-4, h-4);
    bg.clip();
    bg.drawImage(source,x,y,w,h,x+(axis==="x"?step:0),y+(axis==="y"?step:0),w,h);
    bg.restore();
  }
}

function draw(now) {
  const key = scene === "selection" ? "S05" : "S06";
  const source = assets[key];
  bg.imageSmoothingEnabled = false;
  bg.drawImage(source,0,0);
  if (effectiveMotion) {
    const elapsed = Math.max(0, now - epoch);
    if (scene === "selection") {
      moveInterior(source, curtains, elapsed, 4600, "x");
      bg.fillStyle = "#fff0b6";
      for (const [x,y,phase] of motes) {
        const wave = elapsed / 1000 + phase;
        bg.globalAlpha = 0.16 + 0.12 * Math.sin(wave);
        bg.fillRect(x+Math.round(2*Math.sin(wave)),y-Math.round(3*Math.sin(wave*0.7)),1,1);
      }
      bg.globalAlpha = 1;
    } else {
      moveInterior(source, foliage, elapsed, 5400, "x");
      moveInterior(source, grass, elapsed, 3600, "y");
    }
  }
  paintScene(ctx, { ...assets, [key]: backdrop }, scene, actors[scene], actors[scene], true);
  if (guides.checked) drawGuides(ctx, actors[scene], scene, "S01",
    {safe:true, hud:true, dialogue:true, reserve:true});
}

function refresh() {
  if (!assets) return;
  loop.stop();
  effectiveMotion = motion.checked && !reduced.matches;
  const now = performance.now();
  epoch = now;
  draw(now);
  if (effectiveMotion && !document.hidden) loop.start();
  status.textContent = (scene === "selection" ? "Dormitory" : "VinUni") +
    (effectiveMotion ? " · chuyển động nhẹ" : " · nền tĩnh");
}

export function snapshot() { return { scene, effectiveMotion, pending: loop.count }; }

async function load() {
  const routes = { S01:"/assets/s01.png", S04:"/assets/s04.png",
    S05:"/assets/dormitory.png", S06:"/assets/vinuni.png" };
  assets = Object.fromEntries(await Promise.all(Object.entries(routes).map(async ([id,url]) => [id,await readPng(url)])));
  for (const id of ["S05","S06"])
    if (assets[id].width !== 360 || assets[id].height !== 640) throw Error("Kích thước nền sai");
  for (const b of buttons) {
    b.disabled = false;
    b.onclick = () => {
      scene = b.dataset.scene;
      for (const option of buttons) option.setAttribute("aria-pressed", String(option === b));
      refresh();
    };
  }
  motion.onchange = refresh;
  guides.onchange = refresh;
  reduced.addEventListener("change",refresh);
  document.addEventListener("visibilitychange",refresh);
  refresh();
}

load().catch(error => { status.textContent = "Lỗi tải: " + error.message; });

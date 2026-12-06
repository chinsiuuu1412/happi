import {Playback,createRenderLoop,defaultActors,fixtureActor,frameAt,getResponse,paintScene,readPng,scanBounds,validateManifest} from "/renderer.js";

const canvas=document.querySelector("canvas");
const ctx=canvas.getContext("2d",{alpha:false});
const buttons=[...document.querySelectorAll("button[data-costume]")];
const status=document.querySelector("#status");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const player=new Playback();
const animate=400;
const specs={
  S01:["red-dress-v02","CH-AN01","ch-an01-red-dress-selection-idle-v02.png"],
  S02:["taekwondo-v01","CH-AN01-TAEKWONDO","ch-an01-taekwondo-selection-idle-v01.png"],
  S03:["viet-duc-v01","CH-AN01-VIET-DUC","ch-an01-viet-duc-selection-idle-v01.png"],
};
const variants=new Map();
let images, selected, effectStart, rendered;
const loop=createRenderLoop(requestAnimationFrame.bind(window),cancelAnimationFrame.bind(window),now=>{
  player.tick(now);
  render(now);
  return !document.hidden&&!reduced.matches;
});

function sparkles(x,y,progress){
  ctx.save();
  ctx.globalAlpha=(1-progress)*0.75;
  ctx.fillStyle="#ffe4a8";
  for(const [dx,dy] of [[-44,-82],[45,-54],[-37,-20],[38,-110]]){
    const px=Math.round(x+dx*(1+progress*0.18));
    const py=Math.round(y+dy-progress*16);
    ctx.fillRect(px-1,py-4,2,8);
    ctx.fillRect(px-4,py-1,8,2);
  }
  ctx.restore();
}

function render(now){
  const {clip,sheet,bounds,reference}=variants.get(selected);
  const index=frameAt(clip,player.elapsed);
  const actor=fixtureActor(clip.frames[index],{
    ...reference.position,ax:null,ay:null,scale:clip.displayScale,float:0,
  },bounds[index],reference);
  images.fixture=sheet;
  paintScene(ctx,images,"selection",[actor],[reference],true);
  const elapsed=effectStart===null?animate:Math.max(0,now-effectStart);
  if(elapsed<animate&&!reduced.matches) sparkles(actor.position.x,actor.position.y,elapsed/animate);
  else effectStart=null;
  rendered={selected,index,effect:effectStart!==null,pending:loop.count};
}

function select(id){
  if(!variants.has(id)||id===selected)return;
  const now=performance.now();
  const initial=selected===undefined;
  loop.stop();
  selected=id;
  player.reset(variants.get(id).clip);
  effectStart=initial||reduced.matches?null:now;
  for(const b of buttons) b.setAttribute("aria-pressed",String(b.dataset.costume===id));
  status.textContent=buttons.find(b=>b.dataset.costume===id).textContent;
  render(now);
  if(!reduced.matches&&!document.hidden){player.resume(now);loop.start();}
}

async function loadVariant(costume,[route,id,name]){
  const url="/assets/"+route;
  const [sheet,response]=await Promise.all([readPng(url+".png"),getResponse(url+".json")]);
  const manifest=validateManifest(await response.text(),sheet.width,sheet.height);
  const clip=manifest.animations[0];
  if(manifest.assetId!==id||manifest.image!==name||manifest.animations.length!==1||
      clip.id!==id||clip.playbackMode!=="loop"||clip.frames.length!==6) throw Error("Manifest sai trang phục.");
  const probe=document.createElement("canvas");
  probe.width=sheet.width;
  probe.height=sheet.height;
  const reader=probe.getContext("2d",{willReadFrequently:true});
  reader.drawImage(sheet,0,0);
  const bounds=clip.frames.map(({rect:r})=>scanBounds(reader,r.x,r.y,r.width,r.height));
  variants.set(costume,{clip,sheet,bounds,reference:defaultActors("selection",costume)[0]});
}

function syncMotion(){
  const now=performance.now();
  player.pause(now);
  loop.stop();
  effectStart=null;
  render(now);
  if(!document.hidden&&!reduced.matches){player.resume(now);loop.start();}
}

export function snapshot(){return {...rendered,pending:loop.count,elapsed:player.elapsed};}

async function load(){
  const [background]=await Promise.all([
    readPng("/assets/dormitory.png"),
    ...Object.entries(specs).map(([id,spec])=>loadVariant(id,spec)),
  ]);
  if(background.width!==360||background.height!==640)throw Error("Kích thước nền sai.");
  images={S05:background};
  for(const b of buttons){
    b.onclick=()=>select(b.dataset.costume);
    b.disabled=false;
  }
  select("S01");
  reduced.addEventListener("change",syncMotion);
  document.addEventListener("visibilitychange",syncMotion);
}

load().catch(error=>{status.textContent=error.message;});

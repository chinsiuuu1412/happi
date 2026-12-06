import {Playback,createRenderLoop,defaultActors,fixtureActor,frameAt,getResponse,paintScene,readPng,scanBounds,validateManifest} from "/renderer.js";

const el=id=>document.getElementById(id);
const stage=document.querySelector("main"),canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d",{alpha:false});
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const clock=()=>performance.now();
const player=new Playback(), sprites=new Map(), images={};
const costumes=[
 ["S01","Váy đỏ","red-dress-v02","CH-AN01"],
 ["S02","Taekwondo","taekwondo-v01","CH-AN01-TAEKWONDO"],
 ["S03","Đồng phục Việt Đức","viet-duc-v01","CH-AN01-VIET-DUC"],
];
const lines={opening1:"Chào mừng đến với",opening2:"Hành trình của sinh viên năm nhất ngành Y",journey:"Bắt đầu hành trình của bạn nhé",surprise:"Sau đây là bất ngờ nhỏ dành cho bạn"};
const segmenter=new Intl.Segmenter("vi",{granularity:"grapheme"});
let selected="S01", current="loading", chars=[], revealed=0, entered=0, sparkleAt=-Infinity;
let transition=null, consent=null, tutorialSeen=false;
const loop=createRenderLoop(requestAnimationFrame.bind(window),cancelAnimationFrame.bind(window),now=>{
  tick(now);
  return !document.hidden && needsLoop();
});
function needsLoop(){return Boolean(transition)||(!reduced.matches&&(revealed<chars.length||current==="selection"))||current==="start"||current==="opening-envelope";}
function refresh(now=clock()){
  tick(now);
  if(needsLoop()&&!document.hidden)loop.start();
}
function setLine(){
  el("line").textContent=chars.join("");
  el("more").hidden=true;
}
function enter(next,now){
  current=next;stage.dataset.stage=next;entered=now;
  chars=[...segmenter.segment(lines[next]??"")].map(part=>part.segment);
  revealed=reduced.matches?chars.length:0;
  el("line").textContent="";
  el("more").hidden=true;
  el("heading").hidden=true;
  el("envelope").hidden=!["envelope","opening-envelope"].includes(next);
  el("envelope").classList.toggle("open",next==="opening-envelope");
  el("options").hidden=!["selection","consent"].includes(next);
  el("action").hidden=["consent","start","battle","opening-envelope","card"].includes(next);
  el("action").textContent=({selection:"Hoàn thành",envelope:"Mở phong bì",tutorial:"Tiếp tục"})[next]??"Tiếp tục";
  canvas.hidden=!["selection","start","battle"].includes(next);
  for(const id of ["exit","retry","victory"])el(id).disabled=next!=="battle"||Boolean(transition);
  if(next==="selection"){
    el("heading").textContent="Chọn trang phục";el("heading").hidden=false;
    el("options").replaceChildren(...costumes.map(([id,label])=>button(label,()=>choose(id),id)));
    loadClip(now);sparkleAt=-Infinity;
  }else if(next==="consent"){
    el("line").textContent="Cho phép ghi hình trò chơi?";
    el("options").replaceChildren(button("Đồng ý",()=>decide(true)),button("Không ghi",()=>decide(false)));
  }else if(next==="tutorial")el("line").textContent="Đọc câu hỏi rồi chọn một trong hai đáp án.";
  else if(next==="start")el("line").textContent="START!";
  else if(next==="card")el("line").textContent="Preview thiệp sinh nhật";
  else if(chars.length&&revealed===chars.length){setLine();el("more").hidden=false;}
  if(!el("action").hidden)el("action").focus({preventScroll:true});
  else el("options").querySelector("button")?.focus({preventScroll:true});
}
function button(label,action,id){
  const b=document.createElement("button");b.textContent=label;b.onclick=action;
  if(id){b.dataset.costume=id;b.setAttribute("aria-pressed",String(selected===id));}
  return b;
}
function loadClip(now){
  player.reset(sprites.get(selected).clip);
  if(!reduced.matches)player.resume(now);
}
function choose(id){
  if(transition||current!=="selection"||selected===id)return;
  selected=id;sparkleAt=clock();loadClip(sparkleAt);
  for(const b of el("options").children)b.setAttribute("aria-pressed",String(b.dataset.costume===id));
  refresh();
}
function go(next,kind="slide"){
  if(transition)return;
  const now=clock();
  if(reduced.matches){enter(next,now);refresh(now);return;}
  transition={next,kind,start:now,swapped:false};
  el("action").disabled=true;
  for(const id of ["exit","retry","victory"])el(id).disabled=true;
  refresh(now);
}
function decide(value){
  if(current!=="consent"||transition)return;
  consent=value;go(tutorialSeen?"start":"tutorial",tutorialSeen?"circle":"slide");
}
function activate(){
  if(transition)return;
  if(revealed<chars.length){revealed=chars.length;setLine();el("more").hidden=false;return;}
  switch(current){
    case "opening1": go("opening2");break;
    case "opening2": go("selection");break;
    case "selection": go("journey");break;
    case "journey": go(consent===null?"consent":tutorialSeen?"start":"tutorial",consent!==null&&tutorialSeen?"circle":"slide");break;
    case "tutorial": tutorialSeen=true;go("start","circle");break;
    case "surprise": go("envelope");break;
    case "envelope": enter("opening-envelope",clock());refresh();break;
  }
}
function tick(now){
  if(transition){
    const t=transition, p=reduced.matches?1:Math.max(0,(now-t.start)/750);
    const curtain=el("curtain");
    if(p>=.5&&!t.swapped){enter(t.next,now);t.swapped=true;}
    curtain.hidden=p>=1;
    curtain.style.clipPath=t.kind==="circle"
      ? (p<.5?`circle(${2*p*370}px at center)`:`circle(${2*(1-p)*370}px at center)`)
      : `inset(0 ${p<.5?100-200*p:0}% 0 ${p<.5?0:200*p-100}%)`;
    if(p>=1){transition=null;el("action").disabled=false;
      if(!el("action").hidden)el("action").focus({preventScroll:true});
      for(const id of ["exit","retry","victory"])el(id).disabled=current!=="battle";}
  }
  if(!transition&&current==="start"&&now-entered>=1000)enter("battle",now);
  if(current==="opening-envelope"&&(reduced.matches||now-entered>=1750))enter("card",now);
  if(revealed<chars.length){
    revealed=reduced.matches?chars.length:Math.min(chars.length,Math.floor((now-entered)/40));
    el("line").textContent=chars.slice(0,revealed).join("");
    el("more").hidden=revealed!==chars.length;
  }
  if(current==="selection")drawSelection(now);
  else if(["start","battle"].includes(current)){
    const actors=defaultActors("battle",selected);
    paintScene(ctx,images,"battle",actors,actors,true);
  }
}
function drawSelection(now){
  const {clip,sheet,bounds}=sprites.get(selected);
  if(!reduced.matches)player.tick(now);
  const index=reduced.matches?0:frameAt(clip,player.elapsed);
  const [base]=defaultActors("selection",selected);
  const actor=fixtureActor(clip.frames[index],{...base.position,ax:null,ay:null,float:0,scale:clip.displayScale},bounds[index],base);
  paintScene(ctx,{...images,fixture:sheet},"selection",[actor],[base],true);
  const p=(now-sparkleAt)/400;
  if(!reduced.matches&&p>=0&&p<1){
    ctx.save();ctx.fillStyle="#ffe4a8";ctx.globalAlpha=.72*(1-p);
    for(const [x,y] of [[136,398],[225,426],[143,460],[218,370]]){
      ctx.fillRect(x-3,y-1,7,2);ctx.fillRect(x-1,y-3,2,7);
    }
    ctx.restore();
  }
}
el("action").onclick=activate;
el("exit").onclick=()=>{if(current==="battle")go("selection");};
el("retry").onclick=()=>{if(current==="battle")go("start","circle");};
el("victory").onclick=()=>{if(current==="battle")go("surprise");};
stage.onclick=e=>{if(!e.target.closest("button")&&["opening1","opening2","journey","surprise","envelope"].includes(current))activate();};
document.addEventListener("keydown",e=>{
  if(!["Enter"," "].includes(e.key))return;
  if(e.repeat||transition){e.preventDefault();return;}
  if(!e.target.closest("button")&&["opening1","opening2","journey","surprise","envelope"].includes(current)){e.preventDefault();activate();}
});
reduced.addEventListener("change",()=>{if(current==="selection")loadClip(clock());refresh();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){player.pause(clock());loop.stop();}else{if(current==="selection"&&!reduced.matches)player.resume(clock());refresh();}});
async function load(){
  const routes={S01:"s01",S02:"s02",S03:"s03",S04:"s04",S05:"dormitory",S06:"vinuni"};
  await Promise.all([
    ...Object.entries(routes).map(async ([id,url])=>{images[id]=await readPng("/assets/"+url+".png");}),
    ...costumes.map(async ([id,,url,clipId])=>{
      const [sheet,r]=await Promise.all([readPng("/assets/"+url+".png"),getResponse("/assets/"+url+".json")]);
      const manifest=validateManifest(await r.text(),sheet.width,sheet.height);
      const clip=manifest.animations.find(c=>c.id===clipId);
      if(!clip||manifest.assetId!==clipId)throw Error("Manifest trang phục không khớp.");
      const probe=document.createElement("canvas");probe.width=sheet.width;probe.height=sheet.height;
      const p=probe.getContext("2d",{willReadFrequently:true});p.drawImage(sheet,0,0);
      const bounds=clip.frames.map(({rect:r})=>scanBounds(p,r.x,r.y,r.width,r.height));
      sprites.set(id,{sheet,clip,bounds});
    }),
  ]);
  enter("opening1",clock());refresh();
}
load().catch(e=>{el("line").textContent="Lỗi tải: "+e.message;});

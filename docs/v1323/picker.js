import { nextAction } from "./photo.js";
import { $, app, back, icon, esc as e, revealChoices, coverUrl, sampleUrl } from "./ui.js";
import { shelves } from "./worlds.js";
import { playSample } from "./player.js";

export const sceneName = t => t.title.split(" · ").pop();
export const clipFor = t => sampleUrl(t, "male");
export const sceneCover = t => coverUrl(t);
const notes = {
  flight17: "飞越草坪，接住玻璃球",
  feather4: "挥动魔杖，托起白羽",
  race4: "贴地加速，抢先夺球",
};
const img = src => `<span class="choiceArt"><img src="${e(src)}" alt=""></span>`;
const original = id => img(`../v13196/assets/originals/${id}.${id==="magic"?"png":"jpg"}`);
const works = shelves.flatMap(s=>s.works);
function options(work, live) {
  if (!work) return [];
  if (work.id === "magic") return live.map(t=>({
    id:t.id, name:sceneName(t), note:notes[t.id], artwork:img(sceneCover(t)),
    live:t, roles:t.variants,
  }));
  return work.scenes.map(([name,note,image],i)=>({
    id:work.id+"-"+i, name, note,
    artwork:image ? original(image) : `<span class="choiceArt atlas stills" style="--x:${50*i}%;--y:${[1.1,24.8,48.4,73.3][work.row]}%"></span>`,
    roles:[{id:"male",labels:["男主"]},{id:"female",labels:["女主"]}],
  }));
}
export function classicSelection(draft,live) {
  const work=works.find(w=>w.id===draft.work);
  const list=options(work,live);
  const scene=list.find(v=>v.id===draft.scene);
  const role=scene?.roles.find(v=>v.id===draft.role);
  return {work,list,scene,role};
}

function card(id,label,art,active,extra="") {
  return `<div class="fitChoice"><button type="button" data-value="${e(id)}" aria-pressed="${active}">
    <span class="optionVisual">${art}${active?`<i>${icon("ok",15)}</i>`:""}</span><span class="fitCaption">${e(label)}</span>
  </button>${extra}</div>`;
}

// All guided themes share the same step bar, navigation and photo hand-off.
function guide({boot,title,description,labels,draw,reset,choose,watch,step,review=false}) {
  let current=step;
  app.innerHTML=`<div class="wrap page runway fitting classics">
    <div class="pickNav">${back("experience?section=themes","返回AI影像馆")}<small><b>01 选择内容</b>　/　02 <span class="nextStep">确认选择</span></small></div>
    <div class="fitPanel">
      <header><h1>${e(title)}</h1><button id="showScene" hidden>${icon("play",14)} 看样片</button></header>
      <p>${e(description)}</p>
      <div class="fitTabs" aria-label="选择步骤" role="group" style="--steps:${labels.length}"></div>
      <div class="submitArea"><div id="fitStatus" aria-live="polite"></div><button id="nextPhoto" class="btn primary"></button></div>
    </div>
    <div class="fitCatalog">
      <div class="fitHead"><h2 id="fitTitle" aria-live="polite"></h2><button id="clearFit">重新选择</button></div>
      <div id="fitOptions"></div>
    </div></div>`;
  function paint() {
    const {values,html,sample,href,context,variant}=draw(current);
    $(".pickNav .nextStep").textContent="确认选择";
    const count=values.filter(Boolean).length;
    const complete=count===labels.length;
    const confirming=review && current===labels.length;
    const missing=labels.findIndex((_,i)=>!values[i]);
    $(".fitTabs").innerHTML=labels.map((label,i)=>
      `<button data-fit-tab="${i}" aria-pressed="${current===i}" ${!complete && i>missing?"disabled":""}><b>${values[i]?icon("ok",14):"0"+(i+1)} ${label}</b><span>${e(values[i]||"待选择")}</span></button>`).join("");
    const place = context ? context+" · " : "";
    $("#fitTitle").textContent=confirming ? "确认选择" : place+"选择"+labels[current];
    $("#showScene").hidden=!sample;
    $("#clearFit").disabled=!count;
    $("#fitOptions").innerHTML=html;
    $("#fitStatus").textContent=`已选 ${count} / ${labels.length} 项`;
    const btn=$("#nextPhoto");
    btn.disabled=!complete && current===missing;
    if (!complete) {
      btn.textContent=(btn.disabled?"请选择":"选择")+labels[missing];
      btn.onclick=()=>switchTo(missing);
    } else if (review && !confirming) {
      btn.textContent="返回确认";
      btn.onclick=()=>switchTo(labels.length);
    } else {
      nextAction(boot,variant,href);
    }
  }
  function switchTo(n) {
    current=n;
    paint();
    revealChoices();
  }
  $(".classics").onclick=ev=>{
    const b=ev.target.closest("button");
    if (!b || b.disabled) return;
    if (b.id==="clearFit") {reset();return switchTo(0)}
    if (review && b.hasAttribute("data-edit")) return switchTo(+b.dataset.edit);
    if (b.hasAttribute("data-fit-tab")) return switchTo(+b.dataset.fitTab);
    if (b.id==="showScene" || b.dataset.scene) return watch?.(b.dataset.scene);
    if (b.dataset.value) {
      const target=choose(current,b.dataset.value);
      if (review) return switchTo(target);
      if (current<labels.length-1) switchTo(current+1);
      else paint();
    }
  };
  paint();
}

export function classicPicker({boot,list,draft,remember,step}) {
  let state={...draft};
  const selected=()=>classicSelection(state,list);
  const initial=selected();
  guide({
    boot, title:"穿越经典",description:"选一部作品，走进经典场景，决定由你出演的角色。",
    labels:["作品","经典场景","角色"],
    step:Math.min(step??2,initial.scene?2:initial.work?1:0),
    reset:()=>{state={}},
    watch:id=>{
      const t=list.find(v=>v.id===(id||state.scene));
      if (t) playSample({id:t.id,title:"哈利·波特 · "+sceneName(t),video:clipFor(t)});
    },
    choose(i,x) {
      const key=["work","scene","role"][i];
      if (state[key]===x) return;
      if (!i) {delete state.scene;delete state.role}
      if (i===1) delete state.role;
      delete state.key;
      state[key]=x;
    },
    draw(i) {
      const {work,list:rows,scene,role}=selected();
      const values=[work?.name,scene?.name,role?.labels[0]];
      let html;
      if (!i) html=shelves.map(s=>`<h3>${s.name}</h3><div class="fitGrid">${s.works.filter(w=>w.scenes || list.length).map(w=>card(w.id,w.name,original(w.id),w===work)).join("")}</div>`).join("");
      if (i===1) html=`<div class="fitGrid sceneGrid ${work.scenes?"storyOptions":""}">${rows.map(t=>card(t.id,t.name,t.artwork,t===scene,t.live?
        `<button class="fitPlay" data-scene="${t.id}">${icon("play",12)} 看样片</button>`:"")).join("")}</div>`;
      if (i===2) {
        const tag=scene.live?"button":"div";
        html=`<${tag} class="sceneStrip19" ${scene.live?`data-scene="${scene.id}"`:""}>${scene.artwork}<span><strong>${e(scene.name)}</strong><small>${e(scene.note||work.line)}</small></span>${scene.live?icon("play",18):""}</${tag}>
          <div class="roles19">${scene.roles.map(v=>`<button data-value="${v.id}" aria-pressed="${v===role}">${icon("person",24)}出演${e(v.labels[0])} ${v===role?icon("ok",15):""}</button>`).join("")}</div>`;
      }
      remember({...state,values});
      return {values,html,variant:scene?.live ? role : null,sample:i===2&&scene?.live,href:"make/"+(scene?.live?.id||"classic")+"?step=photo"};
    }
  });
}

export function storyPicker({boot,match,t,groups,draft,art,remember}) {
  const campus=t.theme==="campus";
  const editLabels=["地点","片段","寄语"];
  let values=[...(draft.values||[])],file=draft.file;
  // The review is the step after the last choice. A restored draft can have a
  // greeting but no clip while the user is switching campus locations.
  function nextStep() {
    const missing=groups.findIndex((_,i)=>!values[i]);
    return missing>=0 ? missing : groups.length;
  }
  guide({
    boot, title:t.title,description:t.theme==="team"?"选择你的岗位，重温一次值得记录的高光时刻。":"选一处熟悉的校园角落，留下一段青春记忆。",
    labels:groups.map(g=>g.key),
    review:campus,
    step:campus?nextStep():Math.min(values.length,groups.length-1),
    reset:()=>{values=[];file=null},
    choose(i,x) {
      if (values[i]!==x) {
        values[i]=x;
        if (groups[i+1]?.linkTo===groups[i].key) {
          if (campus) values[i+1]=null;
          else values.length=i+1;
        }
      }
      if (campus) return nextStep();
    },
    draw(i) {
      remember({values:[...values],file});
      const href="make/"+t.theme+"?step=photo";
      if (campus && i===groups.length) {
        const html=`<div class="lookCards campusReview">${values.map((value,j)=>
          `<button type="button" data-edit="${j}" aria-label="更换${editLabels[j]}，当前${e(value)}">
            ${art(j,value)}<strong>${e(value)}</strong>
            <small>${icon("edit",14)} 换${editLabels[j]}</small>
          </button>`).join("")}</div>`;
        return {values,html,href,variant:match(values)};
      }
      const group=groups[i];
      const parent=groups.findIndex(g=>g.key===group.linkTo);
      const context=values[parent];
      const choices=group.choices || group.map[context];
      const html=`<div class="fitGrid storyTiles ${choices.length===2?"pair":""}">${choices.map(x=>card(x,x,art(i,x),x===values[i])).join("")}</div>`;
      return {values,html,context:campus?context:null,href,variant:match(values)};
    }
  });
}

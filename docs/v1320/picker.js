import { $, app, back, icon, esc as e, go, revealChoices, coverUrl, sampleUrl, service } from "./ui.js";
import { shelves } from "./worlds.js";
import { playSample } from "./player.js";

export const sceneName = (t) => t.title.split(" · ").pop();
export const clipFor = (t) => sampleUrl(t, "male");
export const sceneCover = (t) => coverUrl(t);
const labels = ["作品", "经典场景", "角色"];
const scenes = {
  flight17: "飞越草坪，接住玻璃球",
  feather4: "挥动魔杖，托起白羽",
  race4: "贴地加速，抢先夺球",
};
export function classicPicker({ list, draft, remember, step }) {
  let priorFile = draft.file,
    work = draft.work,
    scene = list.find((t) => t.id === draft.scene),
    role = draft.role;
  let current = step ?? (!work ? 0 : !scene ? 1 : 2);
  const reset = () => {
    priorFile = work = scene = role = null;
    current = 0;
    paint();
  };
  app.innerHTML = `<div class="wrap page runway fitting classics">
 <div class="pickNav">${back("experience?section=themes", "返回AI影像馆")}<small><b>01 选择内容</b>　/　02 选择照片</small></div>
 <div class="fitPanel">
 <header><h1>穿越经典</h1><button id="showScene">${icon("play", 14)} 看样片</button></header>
 <p>选一部作品，走进经典场景，决定由你出演的角色。</p>
 <div class="fitTabs" aria-label="选择步骤" role="group"></div>
 <div class="submitArea"><div id="fitStatus" aria-live="polite"></div><button id="nextPhoto" class="btn primary"></button></div>
 </div>
 <div class="fitCatalog">
 <div class="fitHead"><h2 id="fitTitle" aria-live="polite"></h2><button id="clearFit">重新选择</button></div>
 <div id="fitOptions"></div>
 </div></div>`;
  const card = (
    id,
    name,
    src,
    active,
    ready = true,
    note = "",
  ) => `<div class="fitChoice">
 <button type="button" data-value="${e(id)}" aria-pressed="${active}" ${ready ? "" : "disabled"}>
 <span class="choiceArt"><img src="${e(src)}" alt=""></span><span class="fitCaption">${e(name)}</span>
 ${active ? `<i>${icon("ok", 15)}</i>` : ""}</button>
 ${!ready ? "<small>暂未开放</small>" : note}</div>`;
  function paint() {
    const chosen = [
      work && "哈利·波特",
      scene && sceneName(scene),
      role && scene?.variants.find((v) => v.id === role)?.labels[0],
    ];
    remember({ work, scene: scene?.id, role, values: chosen, file: priorFile });
    const count = chosen.filter(Boolean).length;
    $(".fitTabs").innerHTML = labels
      .map(
        (label, i) =>
          `<button data-fit-tab="${i}" aria-pressed="${current === i}" ${i > count ? "disabled" : ""}><b>${chosen[i] ? icon("ok", 14) : "0" + (i + 1)} ${label}</b><span>${e(chosen[i] || "待选择")}</span></button>`,
      )
      .join("");
    $("#fitTitle").textContent = "选择" + labels[current];
    $("#showScene").hidden = !scene || !current;
    $("#clearFit").disabled = !count;
    const grid = $("#fitOptions");
    if (!current)
      grid.innerHTML = shelves
        .map(
          (s) =>
            `<h3>${s.name}</h3><div class="fitGrid">${s.works.map((w) => card(w.id, w.name, "../v13196/assets/originals/" + w.id + (w.id === "magic" ? ".png" : ".jpg"), work === w.id, w.id === "magic" && list.length > 0)).join("")}</div>`,
        )
        .join("");
    if (current === 1)
      grid.innerHTML = `<div class="fitGrid sceneGrid">${list.map((t) => card(t.id, sceneName(t), sceneCover(t), t.id === scene?.id, true, `<button class="fitPlay" data-scene="${t.id}">${icon("play", 12)} 看样片</button>`)).join("")}</div>`;
    if (current === 2)
      grid.innerHTML = `<button class="sceneStrip19" id="chosenScene"><img src="${sceneCover(scene)}" alt=""><span><strong>${e(sceneName(scene))}</strong><small>${e(scenes[scene.id])}</small></span>${icon("play", 18)}</button>
  <div class="roles19">${scene.variants.map((v) => `<button data-value="${v.id}" aria-pressed="${v.id === role}">${icon("person", 24)}出演${e(v.labels[0])} ${v.id === role ? icon("ok", 15) : ""}</button>`).join("")}</div><p>样片展示男主版本。${service ? "提交生成时会使用你选择的角色。" : "所选角色用于本机体验，不改变样片。"}</p>`;
    $("#fitStatus").textContent = "已选 " + count + " / 3 项";
    const btn = $("#nextPhoto");
    btn.disabled = count < 3 && current === count;
    btn.textContent =
      count === 3
        ? "选择照片"
        : (btn.disabled ? "请选择" : "选择") + labels[count];
    btn.onclick = () => {
      if (count === 3) go("make/" + scene.id + "?step=photo");
      else switchTo(count);
    };
  }
  function switchTo(n) {
    current = n;
    paint();
    revealChoices();
  }
  $(".classics").onclick = (ev) => {
    const b = ev.target.closest("button");
    if (!b || b.disabled) return;
    if (b.id === "clearFit") return reset();
    if (b.hasAttribute("data-fit-tab")) return switchTo(+b.dataset.fitTab);
    if (b.id === "showScene" || b.id === "chosenScene" || b.dataset.scene) {
      const t = b.dataset.scene
        ? list.find((t) => t.id === b.dataset.scene)
        : scene;
      return playSample({
        id: t.id,
        title: "哈利·波特 · " + sceneName(t),
        video: clipFor(t),
      });
    }
    const x = b.dataset.value;
    if (!x) return;
    if (!current) {
      work = x;
      switchTo(1);
    } else if (current === 1) {
      scene = list.find((t) => t.id === x);
      switchTo(2);
    } else {
      role = x;
      paint();
    }
  };
  paint();
}

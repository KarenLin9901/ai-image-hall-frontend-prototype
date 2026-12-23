import { illustration } from "./runway-art.js";
import {
  $,
  all,
  app,
  choiceArt,
  esc as e,
  icon,
  go,
  modal,
  dialog,
} from "./ui.js";

export const fittingGroups = ["服装", "模特动作", "场景元素"];
// The stored recipe order is garment, action, location.
export const fittingOrder = [0, 2, 1];
const field = ["服装", "动作", "场地"];
export const isFitting = (t) =>
  t.theme === "brand" &&
  t.groups?.length === 3 &&
  fittingGroups.every((name, i) => t.groups[i] === name);

export function fittingRoom({
  catalog,
  t,
  draft,
  remember,
  cover,
  returnLink,
}) {
  const { groups, variants } = t;
  const selected = groups.map((_, i) => draft.values?.[i] || null);
  const options = groups.map((_, i) => [
    ...new Set(variants.map((v) => v.labels[i])),
  ]);
  const artwork = (i, value) => choiceArt(catalog, t, i, value, cover);
  const videoPath = (v) => `./display/showreel/${t.release}/${v.id}.mp4`;
  const samples = variants.filter((v) => v.sampleSeconds);
  const match = () =>
    variants.find((v) => selected.every((value, i) => v.labels[i] === value));
  const missing = () => fittingOrder.find((i) => !selected[i]);
  let current = missing() ?? 3;
  app.innerHTML = `<div class="wrap page runway fitting">
 <div class="pickNav">${returnLink}<small><b>01 搭配</b>　/　02 传照片</small></div>
 <header><h1>${e(t.title)}</h1>${samples.length ? `<button type="button" id="fitFilms">${icon("play", 13)} 全部样片</button>` : ""}</header>
 <p>${e(t.intro)}</p>
 <div class="fitTabs" role="group" aria-label="选择搭配项目"></div>
 <div class="fitHead"><h2 id="fitTitle"></h2><button type="button" id="clearFit">重新选择</button></div>
 <div id="fitOptions" role="group" aria-labelledby="fitTitle"></div>
 <div class="submitArea"><div id="fitStatus" aria-live="polite"></div><button id="nextPhoto" class="btn primary"></button></div>
 </div>`;
  const tabs = $(".fitTabs"),
    grid = $("#fitOptions"),
    reset = $("#clearFit"),
    status = $("#fitStatus"),
    next = $("#nextPhoto");
  function switchTab(i) {
    current = i;
    paint();
    if (tabs.getBoundingClientRect().top < 0)
      tabs.scrollIntoView({ block: "start" });
  }
  function gallery() {
    modal(`<section class="fitGallery" aria-label="全部样片"><h2>全部样片</h2>
  ${samples
    .map(
      (v, i) => `<div class="fitFilm">
   <button type="button" data-movie="${i}" aria-label="播放${e(fittingOrder.map((j) => v.labels[j]).join("、"))}">${artwork(1, v.labels[1])}<i>${icon("play", 14)}</i></button>
   <button type="button" data-movie="${i}"><b>${e(v.labels[0])} · ${e(v.labels[2])}</b><small>${e(v.labels[1])}　${v.sampleSeconds} 秒</small></button>
   <button type="button" data-outfit="${i}">用这套</button>
  </div>`,
    )
    .join("")}</section>`);
    all("[data-movie]", dialog).forEach(
      (b) =>
        (b.onclick = () => {
          const scroll = $(".fitGallery", dialog).scrollTop;
          const v = samples[Number(b.dataset.movie)];
          modal(
            `<div class="fitMovie"><video src="${e(videoPath(v))}" controls playsinline autoplay></video><div><button id="allFilms">${icon("back", 15)} 样片列表</button><button class="btn primary compact" id="applyFilm">用这套</button></div></div>`,
          );
          $("#allFilms", dialog).onclick = () => {
            gallery();
            $(".fitGallery", dialog).scrollTop = scroll;
          };
          $("#applyFilm", dialog).onclick = () => apply(v);
        }),
    );
    all("[data-outfit]", dialog).forEach(
      (b) => (b.onclick = () => apply(samples[Number(b.dataset.outfit)])),
    );
  }
  function apply(v) {
    dialog.close();
    selected.splice(0, 3, ...v.labels);
    switchTab(3);
  }
  if (samples.length) $("#fitFilms").onclick = gallery;
  reset.onclick = () => {
    selected.fill(null);
    switchTab(0);
  };
  function paintTabs() {
    tabs.innerHTML = fittingOrder
      .map(
        (
          i,
          position,
        ) => `<button type="button" data-fit-tab="${i}" aria-pressed="${current === i}">
  <b>${selected[i] ? icon("ok", 14) : `0${position + 1}`} ${field[i]}</b><span>${e(selected[i] || "待选择")}</span></button>`,
      )
      .join("");
    all("button", tabs).forEach(
      (b) => (b.onclick = () => switchTab(Number(b.dataset.fitTab))),
    );
    reset.disabled = !selected.some(Boolean);
  }
  function option(value) {
    const checked = selected[current] === value;
    const v = current === 1 && samples.find((x) => x.labels[1] === value);
    return `<div class="fitChoice">
   <button type="button" data-value="${e(value)}" aria-pressed="${checked}">
    ${artwork(current, value)}<span class="fitCaption">${e(value)}</span>
    ${checked ? `<i>${icon("ok", 15)}</i>` : ""}
   </button>
   ${v ? `<button class="fitPlay" type="button" aria-label="播放${e(value)}动作参考" data-play="${e(videoPath(v))}">${icon("play", 12)} 动作参考</button>` : ""}
   </div>`;
  }

  function showResult(choice) {
    const reference = samples.find((v) => v.labels[1] === selected[1]);
    const sketch = illustration(selected);
    $("#fitTitle").textContent = choice?.sampleSeconds
      ? "搭配样片"
      : "搭配示意";
    grid.innerHTML = `<div class="fitResult" data-ready="${!!choice}">
    ${
      choice?.sampleSeconds
        ? `<button class="stage filmStill" type="button" data-play="${e(videoPath(choice))}" aria-label="播放搭配样片">${artwork(1, selected[1])}<i>${icon("play", 18)} ${choice.sampleSeconds}s</i></button>`
        : `<div class="stage" aria-label="${e(fittingOrder.map((j) => selected[j]).join("、"))}搭配示意">${artwork(2, selected[2])}${sketch}</div>`
    }
    <div class="fitRefs">${fittingOrder.map((i) => `<button type="button" data-edit="${i}">${artwork(i, selected[i])}<small>换${field[i]}</small></button>`).join("")}</div>
  </div>
  <div class="fitNote">${choice ? (choice.sampleSeconds ? "点画面播放完整样片，或点上方选项修改搭配。" : "已开放这套搭配，可以上传照片。") : `<strong>此搭配仅供预览</strong><br>可以选照片查看搭配。要提交生成，请从全部样片中选择已开放的搭配。`}</div>
  ${!choice && reference ? `<button type="button" class="fitPlay" data-play="${e(videoPath(reference))}">${icon("play", 14)} 看动作参考 · 原片服装或场景不同</button>` : ""}`;
    all("[data-edit]", grid).forEach(
      (b) => (b.onclick = () => switchTab(Number(b.dataset.edit))),
    );
  }
  function paint() {
    paintTabs();
    const choice = match(),
      count = selected.filter(Boolean).length;
    const complete = count === 3;
    const looking = current === 3;
    if (looking) showResult(choice);
    else {
      const choices = options[current];
      $("#fitTitle").textContent =
        `选择${field[current]} · ${choices.length}${current === 0 ? " 套" : current === 1 ? " 种" : " 个"}`;
      grid.innerHTML = `<div class="fitGrid" data-kind="${current}">${choices.map(option).join("")}</div>`;
      all("[data-value]", grid).forEach(
        (b) =>
          (b.onclick = () => {
            selected[current] = b.dataset.value;
            switchTab(missing() ?? 3);
          }),
      );
    }
    remember({ ...draft, values: [...selected], variant: choice?.id });
    next.disabled = false;
    if (!complete) {
      status.textContent = `已选 ${count} / 3 项`;
      const index = selected[current] ? missing() : current;
      next.disabled = index === current;
      next.textContent = `请选择${field[index]}`;
      next.onclick = () => switchTab(index);
    } else if (!looking) {
      status.textContent = "已选 3 / 3 项";
      next.textContent = "返回搭配";
      next.onclick = () => switchTab(3);
    } else if (choice) {
      status.innerHTML = choice.sampleSeconds
        ? `<button type="button" data-play="${e(videoPath(choice))}">${icon("play", 15)} 看样片 · ${choice.sampleSeconds}s</button>`
        : "已选 3 / 3 项";
      next.innerHTML = `上传照片 ${icon("arrow", 16)}`;
      next.onclick = () => go("make/" + t.id + "?step=photo");
    } else {
      status.innerHTML = samples.length
        ? ' <button type="button" id="fitAvailable">查看可用搭配</button>'
        : "仅供预览";
      if (samples.length) $("#fitAvailable").onclick = gallery;
      next.textContent = "上传照片";
      next.onclick = () => go("make/" + t.id + "?step=photo");
    }
  }
  paint();
}

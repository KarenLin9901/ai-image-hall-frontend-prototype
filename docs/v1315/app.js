import {showcase} from "./showcase.js";
const galleryState = {};
import {
  onPhone,
  resetPhone,
  phoneHeader,
  phoneTheater,
  fitListener,
  shareCase,
} from "./mobile.js";
import { directory } from "./directory.js";
import { isFitting, fittingRoom, fittingOrder } from "./fitting.js";
import { photoStep, productionStatus } from "./photo.js";
let cleanPage = () => {};
const drafts = new Map();
let lastCase = "",
  lastSource = "";
import {
  app,
  head,
  dialog,
  $,
  all,
  esc as e,
  brand,
  icon,
  api,
  back,
  modal,
  play,
  toast,
  go,
  copy,
  opts,
  formValues,
  states,
  badge,
  historyList,
  dataList,
  date,
  busy,
  choiceArt,
  nonce,
} from "./ui.js";
const D = await apiContent();
async function apiContent() {
  return (await fetch("./content.json")).json();
}
let cases = D.cases,
  byId = (id) => cases.find((c) => c.id === id);
let boot,
  route,
  path,
  query,
  id,
  cycle = 0,
  index = 0,
  filter = "all",
  poll;
let entries = [];
const available = (c) =>
  c.hasExperience && entries.some((t) => t.theme === c.id);
const href = (c) =>
  available(c) ? "experience?theme=" + c.id : consultLink(c);
const consultLink = (c) => "cooperate?product=" + c.line + "&theme=" + c.id;
const saved = () => {
  try {
    return JSON.parse(localStorage.gd_fav || "[]");
  } catch {
    return [];
  }
};
const fav = (c) =>
  `<button class="round favorite ${saved().includes(c.id) ? "active" : ""}" aria-label="收藏案例" data-fav="${c.id}">${icon("heart")}</button>`;
const share = (c) =>
  `<button class="round" aria-label="分享案例" data-share="${c.id}">${icon("share")}</button>`;
const cover = (c) => c.poster;
const playBtn = (c) =>
  `<button class="play" data-play="${c.video}">${icon("play", 17)} ${c.sampleDuration ? "播放样片" : "播放示例"} <small>${c.sampleDuration || "00:08"}</small></button>`;
const nav = (p, n, active) =>
  `<a class="${active ? "current" : ""}" href="#/${p}">${n}</a>`;
function header() {
  if (onPhone()) return phoneHeader(route);
  head.innerHTML = `<div class="top">${brand}<nav>${nav("works", "案例展厅", ["works", "category", ""].includes(route))}${nav("hall", "互动影像馆", route === "hall")}${nav("bespoke", "定制影像馆", route === "bespoke")}${nav("experience", "首页", ["experience", "make"].includes(route))}</nav><div class="actions"><a class="mine" href="#/mine">${icon("person")} 我的</a><a class="btn compact" href="#/cooperate">合作咨询 ${icon("arrow", 16)}</a></div></div>`;
}
function card(c) {
  return `<a href="#/category/${c.id}" class="caseCard"><div><img src="${cover(c)}" alt="" loading="lazy"><i>${icon("play", 13)} ${c.sampleDuration || "00:08"}</i></div><small>${c.scene}</small><h3>${c.title} ${icon("arrow", 17)}</h3></a>`;
}
const grid = (list) => `<div class="grid">${list.map(card).join("")}</div>`;
const num = (i) => String(i).padStart(2, "0");
let short;
const caseLabels = [
  "品牌推广",
  "活动互动",
  "员工关怀",
  "校园纪念",
  "人物故事",
  "家庭记忆",
  "企业故事",
  "城市历史",
];
function theater() {
  if (query.get("view") === "published") return samples();
  if (query.get("view") === "library") return experience();
  if (onPhone())
    return phoneTheater({
      cases,
      byId,
      short,
      boot,
      available,
      href,
      fav,
      share,
      query,
      initial: index,
      remember: (i) => {
        index = i;
      },
    });
  if (byId(query.get("case"))) index = cases.indexOf(byId(query.get("case")));
  const c = cases[index];
  app.innerHTML = `<div class="theater">
 <section class="feature" aria-label="精选案例">
 <img class="scene" src="${cover(c)}" alt="${c.scene}">
 <div class="shade"></div><div class="frame">
 <div class="focus"><div class="kicker"><i></i> ${D[c.line].title} <span>/</span> ${short[index]}</div>
 <h1>${c.title.replace("，", "，<wbr>")}</h1>
 <p>${c.intro}</p>
 <div class="row"><a class="btn primary" href="#/${href(c)}">${available(c) ? "体验这个主题" : c.hasExperience ? "咨询同类活动" : "咨询影片定制"} ${icon("arrow")}</a><a class="btn glass" href="#/category/${c.id}">方案详情</a>${fav(c)}${share(c)}</div>
 </div><div class="playArea">${playBtn(c)}<small>${c.sampleDuration ? "AI 定制样片" : "创意示例 · 画面参考"}</small></div>
 </div></section>
 <section class="reel wrap"><div class="rail"><h2>案例展厅</h2><div class="tabs">${[
   ["all", "全部"],
   ["hall", "互动"],
   ["bespoke", "定制"],
 ]
   .map(
     ([k, n]) =>
       `<button data-filter="${k}" class="${filter === k ? "on" : ""}">${n}</button>`,
   )
   .join(
     "",
   )}${boot.sampleList.length ? '<a href="#/works?view=published">正式样片</a>' : ""}</div>
 <div class="counter"><small>${num(visible().indexOf(c) + 1)} <span>/ ${num(visible().length)}</span></small><button class="round" aria-label="上一个" data-step="-1">${icon("prev")}</button><button class="round" aria-label="下一个" data-step="1">${icon("next")}</button></div></div>
 <div class="strip">${visible()
   .map(
     (x) =>
       `<button class="thumb ${x === c ? "selected" : ""}" data-index="${cases.indexOf(x)}"><img src="${cover(x)}" alt=""><span>${short[cases.indexOf(x)]}</span></button>`,
   )
   .join("")}</div>
 </section>
 <section class="paths wrap">${["hall", "bespoke"].map((k, i) => `<a href="#/${k}"><small>0${i + 1} &nbsp; / &nbsp; ${i ? "定制服务" : "活动合作"}</small><h2>${D[k].title} ${icon("arrow", 24)}</h2><p>${i ? "从口述、照片与档案出发，委托团队制作完整影片。" : "为整场活动定制一套影像模板，每个人上传一张照片参与。"}</p></a>`).join("")}</section></div>`;
  const strip = $(".strip"),
    sel = $(".selected", strip);
  strip.scrollLeft =
    sel.offsetLeft -
    strip.offsetLeft -
    (strip.clientWidth - sel.clientWidth) / 2;
  let finger;
  $(".feature").ontouchstart = (ev) => {
    finger = ev.touches[0];
  };
  $(".feature").ontouchend = (ev) => {
    if (!finger) return;
    let dx = finger.clientX - ev.changedTouches[0].clientX,
      dy = finger.clientY - ev.changedTouches[0].clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx));
  };
}
function visible() {
  return cases.filter((c) => filter === "all" || c.line === filter);
}
function choose(i) {
  index = i;
  history.replaceState(null, "", "#/works?case=" + cases[i].id);
  query.set("case", cases[i].id);
  theater();
}
function move(n) {
  let list = visible();
  choose(
    cases.indexOf(
      list[(list.indexOf(cases[index]) + n + list.length) % list.length],
    ),
  );
}
function samples() {app.innerHTML = `<div class="wrap page">${back("experience","回到首页")}<h1>作品样片</h1>${grid(cases)}</div>`;}
function introduction(capabilities) {
  const title = capabilities ? "能力展示" : "产品介绍";
  const items = capabilities
    ? D.capabilities
    : ["hall", "bespoke"].map((line) => ({ line, ...D[line] }));
  function block(item, i) {
    const { line } = item;
    const c = byId(item.example || (i ? "family" : "event"));
    const video = item.video || c.video;
    const poster = item.poster || c.poster;
    const alt = capabilities ? (item.video ? "技术拆解" : "效果参考") : "";
    const image = `<img alt="${e(c.scene)}" src="${e(poster)}" loading="lazy">`;
    const media = capabilities
      ? `<button class="showClip" data-play="${e(video)}">${image}<span>${icon("play", 14)} ${alt}</span></button>`
      : image;
    const content = capabilities
      ? `<p>${e(item.desc)}</p>${item.video ? "" : `<small>参考作品 · ${e(c.title)}</small>`}`
      : `<p>${e(item.subtitle)}</p>${item.highlights.map((h) => `<details><summary>${e(h.t)}</summary><p>${e(h.d)}</p></details>`).join("")}
       <a href="#/${line}" class="text">适用场景与合作流程 ${icon("arrow", 16)}</a>`;
    return `<article>${media}<div><div class="reelTag">${num(i + 1)}　/　${capabilities ? "TECHNIQUE" : i ? "CUSTOM FILMS" : "INTERACTIVE"}</div><h2>${e(item.title)}</h2>${content}</div></article>`;
  }
  app.innerHTML = `<div class="wrap page guide">${back("experience", "返回首页")}<h1>${title}</h1>
  ${capabilities && items.some((i) => !i.video) ? "<p>技术拆解视频即将上线，先从作品中看看实际画面。</p>" : ""}
  ${items.map(block).join("")}
  <div class="row"><a class="btn primary" href="#/${capabilities ? "works" : "experience"}">${capabilities ? "浏览作品" : "进入体验"} ${icon("arrow")}</a><a class="btn" href="#/cooperate">合作咨询</a></div></div>`;
}

function product(line) {
  const d = D[line],
    hall = line === "hall";
  app.innerHTML = `<div class="wrap page">${back("products", "产品介绍")}<section class="split"><div><span class="kicker">${hall ? "活动 · 品牌 · 校园" : "人物 · 家庭 · 企业 · 城市"}</span><h1>${d.title}</h1><p class="lead">${hall ? "为一场活动定制影像模板。参与者凭活动码上传一张照片，系统按预设内容制作短片，完成后可私密领取。" : "把照片、采访与档案交给专业团队。从确定故事主线到制作、审片和交付，每一版都围绕你的用途展开。"}</p><div class="row"><a class="btn primary" href="#/cooperate?product=${line}">${hall ? "咨询活动合作" : "提交定制需求"} ${icon("arrow")}</a>${hall ? '<a class="btn" href="#/experience">我有体验码</a>' : ""}</div></div><img src="${cover(cases[hall ? 0 : 7])}" alt=""></section>
 <h2>适合哪些场景</h2>${grid(cases.filter((c) => c.line === line))}
 <section class="split info"><div><h2>合作流程</h2>${d.flow.map((s, i) => `<details><summary>${num(i + 1)}　${s.t}</summary><p>${s.d}</p></details>`).join("")}</div><div class="panel"><h2>沟通前准备什么</h2><p>${hall ? "活动主题、预计人数、活动日期、品牌素材和希望呈现的互动效果。" : "影片用途、目标观众、现有素材、预期时长和交付时间。"}</p><p>报价、交付时间和使用范围按项目确认。</p><a class="text" href="#/cooperate?product=${line}">联系团队 →</a></div></section></div>`;
}
function detail(c) {
  if (!c) return missing();
  const matches = entries.filter((t) => t.theme === c.id);
  app.innerHTML = `<div class="wrap page">${query.get("from") === "custom" ? back("experience", "返回定制视频") : back("works?case=" + c.id, "案例展厅")}
 <section class="split"><div class="still"><img src="${cover(c)}" alt="">${playBtn(c)}</div>
 <div><div class="kicker">${c.label || c.scene}　/　${c.sampleDuration ? "AI 定制样片" : "创意示例"}</div><h1>${c.title}</h1><p class="lead">${c.intro}</p><div class="row">${matches.length ? `<a class="btn primary" href="#/${href(c)}">体验这个主题 ${icon("arrow")}</a>` : ""}<a class="btn ${matches.length ? "" : "primary"}" href="#/${consultLink(c)}">咨询同类方案</a>${fav(c)}${share(c)}</div></div></section>
 ${c.line === "bespoke" ? `<h2>适用场景</h2><p>${e(c.need)}</p>` : ""}
 <h2>${c.sampleDuration ? "影片看点" : "画面构思"}</h2><div class="shots">${c.shots.map((s, i) => `<article><small>${num(i + 1)} / ${s.title}</small><p>${s.desc}</p></article>`).join("")}</div>
 <section class="split info"><div><h2>项目准备</h2><p>${c.materials || c.result.prep}</p><p>${c.result.brand}</p></div><div><h2>${c.result.title}</h2><p>${c.sampleDuration ? "定制影片的内容、制作周期与交付规格由双方确认。" : "画面为创意参考。实际效果、制作周期与交付规格由双方确认。"}</p><a class="text" href="#/${c.line}">了解${D[c.line].title} →</a></div></section></div>`;
}
function imageFor(t) {
  if (t.cover) return "./display/cover/" + t.release + ".jpg";
  return (
    byId(t.theme)?.poster ||
    [...D.themes, ...D.experienceCenter.templates].find((x) => x.id === t.theme)
      ?.img ||
    cases[0].poster
  );
}
const hasSamples = (t) =>
  t.preview && t.groups.length === 1 && t.variants.some((v) => v.sampleSeconds);
function carpetHome(list) {
  const collections = list.filter(hasSamples),
    others = list.filter((t) => !hasSamples(t));
  app.innerHTML = `<div class="wrap page runway">
 <div class="pickNav">${back("works?case=brand", "返回展厅")}<small>本机体验</small></div>
 <h1>红毯子弹时间</h1>
 <p>选择一个系列，先看样片，再选造型。</p>
 <div class="runwayGrid">${collections.map((t) => `<a class="look" href="#/make/${t.id}"><div class="lookCover"><img alt="" src="${imageFor(t)}"><small>${t.variants.length} 款</small></div><div class="lookTitle">${e(t.title)} ${icon("arrow", 16)}</div></a>`).join("")}</div>
 ${others.map((t) => `<a class="extraLook" href="#/make/${t.id}"><img alt="" src="${imageFor(t)}"><span>${e(t.title)}<small>${t.groups.map(e).join(" · ")}</small></span>${icon("arrow", 16)}</a>`).join("")}
 </div>`;
}
function pickLook(t, backTo, draftId, draft) {
  app.innerHTML = `<div class="wrap page runway">
 <div class="pickNav">${backTo}<small><b>01 选款</b>　/　02 传照片</small></div>
 <h1>${e(t.title)}</h1><p>${e(t.intro)}</p>
 <div class="runwayGrid" role="group" aria-label="${e(t.groups[0])}">${t.variants
   .map((v) => {
     const [title, ...rest] = v.labels[0].split(" · ");
     return `<div class="look"><button class="lookChoice" type="button" data-look="${e(v.id)}" aria-pressed="false"><div class="lookCover">${choiceArt(D, t, 0, v.labels[0], imageFor(t))}<i>${icon("ok", 17)}</i></div>
  <span class="lookTitle">${e(title)}</span>${rest.length ? `<small>${e(rest.join(" · "))}</small>` : ""}</button>
  ${v.sampleSeconds ? `<button class="lookPlay" aria-label="播放${e(v.labels[0])}样片" data-play="./display/showreel/${t.release}/${e(v.id)}.mp4">${icon("play", 13)} 看样片　${v.sampleSeconds}s</button>` : ""}</div>`;
   })
   .join("")}</div>
 <div class="submitArea"><span id="lookPicked"></span><button class="btn primary" id="nextPhoto">上传照片 ${icon("arrow", 16)}</button></div></div>`;
  const buttons = all("[data-look]"),
    next = $("#nextPhoto");
  function select(key) {
    const v = t.variants.find((v) => v.id === key);
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.look === v?.id),
    );
    $("#lookPicked").textContent = v
      ? "已选 · " + v.labels[0].split(" · ")[0]
      : "点图片选择一款";
    next.disabled = !v;
    drafts.set(draftId, { ...draft, values: v?.labels, variant: v?.id });
  }
  buttons.forEach((b) => (b.onclick = () => select(b.dataset.look)));
  select(draft.variant);
  next.onclick = () => go("make/" + t.id + "?step=photo");
}
function experience() {
  const group = query.get("theme") || path.split("/")[2] || id;
  const list = entries.filter((t) => !group || t.theme === group);
  if (group && list.length === 1) return maker(list[0]);
  if (group === "brand" && list.some(hasSamples)) return carpetHome(list);
  const themeCover = (t) => {
    const scene =
      t.multiScene &&
      t.pictures?.find((p) => p.group === 1 && p.label === "月光森林");
    return scene ? `./display/art/${t.release}/${scene.index}.jpg` : imageFor(t);
  };
  if (!group) {
    cleanPage = showcase({
      entries: list,
      cases,
      imageFor: themeCover,
      state: galleryState,
      preview: !!boot.displayOnly,
    });
    return;
  }
  const cards = `<div class="grid">${list.map((t) => `<a class="entryCard" data-theme="${e(t.theme)}" href="#/make/${t.id}"><img src="${e(themeCover(t))}" alt=""><span class="entryCaption"><strong>${e(t.entry)} ${icon("arrow", 16)}</strong><small>${e(t.hint)}</small></span></a>`).join("") || '<p>当前暂无可用模板。<a class="text" href="#/cooperate?product=hall">联系活动团队</a></p>'}</div>`;
  app.innerHTML = `<div class="wrap page directory"><div class="kicker">AI 互动影像馆</div><h1>选择你的体验</h1>${cards}
 <p>想为自己的活动定制主题？ <a class="text" href="#/cooperate?product=hall">咨询活动合作 →</a></p></div>`;
}
function pickContent(t, backTo, draftId, draft) {
  if (isFitting(t))
    return fittingRoom({
      catalog: D,
      t,
      draft,
      cover: imageFor(t),
      returnLink: backTo,
      remember: (value) => drafts.set(draftId, value),
    });
  if (hasSamples(t)) return pickLook(t, backTo, draftId, draft);
  const names = t.groups,
    rows = t.variants,
    selected = [...(draft.values || [])];
  const source = byId(t.theme);
  const stillOnly = t.variants.every((v) => v.hasVideo === false);
  const sample =
    !stillOnly &&
    source?.video &&
    ["brand", "event", "team", "campus"].includes(t.id);
  app.innerHTML = `<div class="wrap page pickPage${stillOnly ? " stillTemplate" : ""}">
 <div class="pickNav">${backTo}<small><b>01 选内容</b>　/　02 传照片</small></div>
 <section class="split formSplit"><div class="pickHero">
 <img src="${e(imageFor(t))}" alt="">
 <div><span>${t.preview ? "互动体验 · 预览" : "互动体验"}</span><h1>${e(t.title)}</h1></div>
 ${sample ? `<button data-play="${e(source.video)}">${icon("play", 15)} 看样片</button>` : ""}</div>
 <div class="pickControls">${stillOnly && t.intro ? `<p class="storyIntro">${e(t.intro)}</p>` : ""}<div id="groups"></div>
 <div class="submitArea"><small id="progress"></small><button class="btn primary" id="nextPhoto">下一步，上传照片 ${icon("arrow", 17)}</button></div>
 </div></section></div>`;
  const next = $("#nextPhoto");
  const prefix = (r, n) =>
    names
      .slice(0, n)
      .every((_, j) => !selected[j] || r.labels[j] === selected[j]);
  function paint() {
    const choices = names.map((name, i) => {
      const subset = rows.filter((r) => prefix(r, i));
      const list = [...new Set(subset.map((r) => r.labels[i]))];
      if (!list.includes(selected[i])) selected[i] = null;
      const dependency = names.findIndex(
        (_, j) =>
          j < i &&
          !selected[j] &&
          new Set(subset.map((r) => JSON.stringify([r.labels[j], r.labels[i]])))
            .size <
            list.length * new Set(subset.map((r) => r.labels[j])).size,
      );
      if (dependency >= 0) selected[i] = null;
      return `<section class="pickGroup" role="group" aria-label="${e(name)}"><h2><span>${num(i + 1)}</span>${e(name)}${dependency < 0 ? `<button class="seeMore" type="button" data-gallery="${i}">${icon("expand", 14)} 看大图</button>` : ""}</h2>
    ${
      dependency >= 0
        ? `<div class="pickWait">先选${e(names[dependency])}，再看可选的${e(name)}</div>`
        : `<div class="pickOptions ${list.length === 4 ? "four" : list.length < 3 ? "pair" : ""}">${list.map((value) => `<button type="button" data-pos="${i}" aria-pressed="${selected[i] === value}" value="${e(value)}">${choiceArt(D, t, i, value, imageFor(t))}<span class="optLabel">${e(value)}</span>${icon("ok", 16)}</button>`).join("")}</div>`
    }</section>`;
    });
    $("#groups").innerHTML = choices.join("");
    const count = selected.filter(Boolean).length;
    const match =
      count === names.length && rows.find((r) => prefix(r, names.length));
    next.disabled = !match;
    $("#progress").textContent = match
      ? "已选好 " + count + " 项"
      : `已选 ${count} / ${names.length} 项`;
    drafts.set(draftId, { ...draft, values: selected, variant: match?.id });
  }
  function gallery(i) {
    const options = all(`.pickOptions button[data-pos="${i}"]`).map(
      (b) => b.value,
    );
    if (!options.length) return;
    let pos = Math.max(0, options.indexOf(selected[i]));
    modal(`<section class="optGallery" aria-label="${e(names[i])}大图">
      <div class="optSlides">${options.map((v) => choiceArt(D, t, i, v, imageFor(t))).join("")}</div>
      <div class="galleryNav"><button aria-label="上一张" id="optPrev">${icon("prev")}</button><div><small></small><h3></h3></div><button aria-label="下一张" id="optNext">${icon("next")}</button></div>
      <button class="btn primary full" id="choosePhoto">选这个</button>
    </section>`);
    const slides = $(".optSlides", dialog),
      pick = $("#choosePhoto", dialog);
    function update() {
      pos = Math.max(
        0,
        Math.min(
          options.length - 1,
          Math.round(slides.scrollLeft / slides.clientWidth),
        ),
      );
      $(".galleryNav small").textContent =
        names[i] + "　" + (pos + 1) + " / " + options.length;
      $(".galleryNav h3").textContent = options[pos];
      $("#optPrev").disabled = pos === 0;
      $("#optNext").disabled = pos === options.length - 1;
      pick.textContent = selected[i] === options[pos] ? "已选，返回" : "选这个";
    }
    const move = (step) => {
      slides.scrollLeft = (pos + step) * slides.clientWidth;
      update();
    };
    $("#optPrev").onclick = () => move(-1);
    $("#optNext").onclick = () => move(1);
    slides.onscroll = update;
    move(0);
    pick.onclick = () => {
      selected[i] = options[pos];
      dialog.close();
      paint();
      $(`[data-pos="${i}"][aria-pressed="true"]`)?.focus({
        preventScroll: true,
      });
    };
  }

  $("#groups").onclick = (ev) => {
    const expand = ev.target.closest("[data-gallery]");
    if (expand) return gallery(+expand.dataset.gallery);
    const btn = ev.target.closest("button[data-pos]");
    if (!btn) return;
    const i = Number(btn.dataset.pos);
    if (selected[i] === btn.value) return gallery(i);
    selected[i] = btn.value;
    paint();
    $(`[data-pos="${i}"][aria-pressed="true"]`)?.focus({ preventScroll: true });
  };
  next.onclick = () => go("make/" + t.id + "?step=photo");
  paint();
}

function scenePicker(t, backTo, draftId, draft) {
  const role = draft.role;
  const choices = t.variants.filter((v) => v.labels[0] === role);
  const scenes = query.get("step") === "scenes" && choices.length > 0;
  const route = "make/" + t.id;
  const selected = [...(draft.scenes || [])].filter((name) =>
    (role ? choices : t.variants).some((v) => v.labels[1] === name),
  );
  const roles = [...new Set(t.variants.map((v) => v.labels[0]))];
  const options = scenes ? choices.map((v) => v.labels[1]) : roles;
  const art = (name) => choiceArt(D, t, scenes ? 1 : 0, name, imageFor(t));
  const unit = t.theme === "event" ? "游戏" : "场景";
  const title = scenes ? "选择" + unit : "选择你的角色";
  app.innerHTML = `<div class="wrap page pickPage stillTemplate sceneJourney">
    <div class="pickNav">${scenes ? back(route, "换角色") : backTo}
    <small>${scenes ? "01 角色　/　<b>02 " + unit + "</b>" : "<b>01 角色</b>　/　02 " + unit}　/　03 照片</small></div>
    <div class="pickControls">
    ${
      scenes
        ? `<div class="sceneHeader"><div><span class="kicker">${e(t.title)} · ${e(role)}</span><h1>${title}</h1></div><button type="button" class="btn compact" id="clearScenes">重选</button></div><p class="storyIntro">按顺序选 2–3 个${unit}，每场 15 秒。再点可取消。</p>`
        : `<div class="pickHero"><img src="${e(imageFor(t))}" alt=""><div><span>${t.preview ? "互动体验 · 预览" : "互动体验"}</span><h1>${e(t.title)}</h1></div></div>
    <p class="storyIntro">${e(t.intro)}</p>`
    }
    <section class="pickGroup" aria-label="${title}">
      <h2>${scenes ? '<span id="progress" aria-live="polite"></span>' : title}<button class="seeMore" type="button" id="seeScene">${icon("expand", 14)} 看大图</button></h2>
      <div class="pickOptions ${scenes ? "sceneGrid" : "pair"}">${options.map((name, i) => `<button type="button" data-choice="${i}" aria-pressed="false">${art(name)}<span class="optLabel">${e(name)}</span>${scenes ? '<b class="rank" aria-hidden="true"></b>' : icon("ok", 16)}</button>`).join("")}</div>
    </section>
    <div class="submitArea"><small id="pickStatus" aria-live="polite"></small><button class="btn primary" id="nextPhoto">${scenes ? "下一步，上传照片" : "下一步，选择" + unit} ${icon("arrow", 17)}</button></div>
    </div></div>`;
  const next = $("#nextPhoto");
  let current = role;
  function paint() {
    const list = scenes ? selected : [current];
    all("[data-choice]").forEach((btn, i) => {
      const rank = list.indexOf(options[i]);
      btn.setAttribute("aria-pressed", String(rank >= 0));
      if (scenes)
        $(".rank", btn).textContent = rank >= 0 ? String(rank + 1) : "";
    });
    if (scenes) {
      $("#progress").textContent = "已选 " + selected.length + " / 3";
      $("#clearScenes").disabled = !selected.length;
    }
    next.disabled = scenes ? selected.length < 2 : !current;
    $("#pickStatus").textContent = scenes
      ? selected.length < 2
        ? "还需选 " + (2 - selected.length) + " 场"
        : "已选 " +
          selected.length +
          " 场 · 约 " +
          Math.round(selected.length * 15 + t.bookendSeconds) +
          " 秒"
      : current || "请选择角色";
    const allowed = t.variants.filter((v) => v.labels[0] === current);
    const rows = selected
      .map((s) => allowed.find((v) => v.labels[1] === s))
      .filter(Boolean);
    drafts.set(draftId, {
      ...draft,
      role: current,
      scenes: current ? rows.map((v) => v.labels[1]) : selected,
      variants: rows.map((v) => v.id),
    });
  }
  function choose(name) {
    if (!scenes) {
      current = name;
      const unavailable = selected.filter(
        (s) =>
          !t.variants.some((v) => v.labels[0] === current && v.labels[1] === s),
      );
      if (unavailable.length) toast("该角色部分" + unit + "未开放，请重新选择");
    } else if (selected.includes(name))
      selected.splice(selected.indexOf(name), 1);
    else if (selected.length === 3) {
      toast("最多选 3 个" + unit + "，请先取消一个");
      return;
    } else selected.push(name);
    paint();
  }
  all("[data-choice]").forEach(
    (b, i) => (b.onclick = () => choose(options[i])),
  );
  if (scenes)
    $("#clearScenes").onclick = () => {
      selected.length = 0;
      paint();
    };
  $("#seeScene").onclick = () => {
    modal(`<section class="optGallery" aria-label="${title}大图">
    <div class="optSlides">${options.map(art).join("")}</div>
    <div class="galleryNav"><button aria-label="上一张" id="optPrev">${icon("prev")}</button><div><small></small><h3></h3></div><button aria-label="下一张" id="optNext">${icon("next")}</button></div>
    <button class="btn primary full" id="choosePhoto"></button></section>`);
    const slides = $(".optSlides", dialog),
      pick = $("#choosePhoto", dialog);
    let i = 0;
    function display() {
      i = Math.max(
        0,
        Math.min(
          options.length - 1,
          Math.round(slides.scrollLeft / slides.clientWidth),
        ),
      );
      $(".galleryNav small", dialog).textContent =
        i + 1 + " / " + options.length;
      $(".galleryNav h3", dialog).textContent = options[i];
      $("#optPrev").disabled = i === 0;
      $("#optNext").disabled = i === options.length - 1;
      pick.textContent = scenes
        ? selected.includes(options[i])
          ? "取消选择"
          : "选这个" + unit
        : "出演这个角色";
    }
    $("#optPrev").onclick = () =>
      (slides.scrollLeft = (i - 1) * slides.clientWidth);
    $("#optNext").onclick = () =>
      (slides.scrollLeft = (i + 1) * slides.clientWidth);
    slides.onscroll = display;
    pick.onclick = () => {
      dialog.close();
      choose(options[i]);
    };
    display();
  };
  next.onclick = () => go(route + "?step=" + (scenes ? "photo" : "scenes"));
  paint();
}

function maker(t) {
  if (!t) return missing();
  const invitation = query.get("invite");
  const local = invitation || (t.preview && t.localTrial && boot.demo);
  if (invitation) history.replaceState(null, "", "#/make/" + t.id);
  const mobile = onPhone();
  const draftId = "photo." + t.release;
  const prior = invitation ? null : drafts.get(draftId);
  const initialCode = invitation || prior?.code || local || "";
  const backTo =
    t.theme === "brand" && entries.filter((x) => x.theme === "brand").length > 1
      ? back("experience?theme=brand", "红毯子弹时间")
      : mobile && lastCase === t.theme && lastSource === "feed"
        ? back("works?case=" + lastCase, "返回展厅")
        : mobile && lastCase === t.theme && lastSource === "detail"
          ? back("category/" + lastCase, "返回方案")
          : back("experience", "全部体验");
  const key = prior?.key || nonce();
  const batch =
    t.multiScene &&
    prior?.variants
      ?.map((k) => t.variants.find((v) => v.id === k))
      .filter(Boolean);
  if (
    t.multiScene &&
    (query.get("step") !== "photo" || !batch || batch.length < 2)
  ) {
    return scenePicker(t, backTo, draftId, {
      ...prior,
      key,
      code: initialCode,
    });
  }
  const chosen = t.multiScene
    ? batch[0]
    : t.variants.find((row) => row.id === prior?.variant);
  const unconfigured =
    !chosen &&
    isFitting(t) &&
    prior?.values?.length === 3 &&
    prior.values.every(
      (x, i) => x && t.variants.some((v) => v.labels[i] === x),
    );
  if (
    t.groups.length &&
    ((!chosen && !unconfigured) || query.get("step") !== "photo")
  ) {
    return pickContent(t, backTo, draftId, {
      ...prior,
      key,
      code: initialCode,
    });
  }
  if (chosen) t = { ...t, engine: chosen.engine };
  const choiceLink = "make/" + t.id + (t.multiScene ? "?step=scenes" : "");
  const bookendNote = t.multiScene
    ? [
        t.bookends.includes("opening") ? "含片头" : "片头待提供",
        t.freezeEnding
          ? "最后一帧定格 3 秒并显示活动标题"
          : t.bookends.includes("ending")
            ? "含片尾"
            : "片尾待提供",
      ].join("，")
    : "";
  const labels = chosen?.labels || prior?.values || [];
  const order = isFitting(t) ? fittingOrder : labels.map((_, i) => i);
  const summary = t.multiScene
    ? `<div class="pickReview sceneReview"><span class="reviewLabels">${e(prior.role)} · ${batch.length} 场 · 约 ${Math.round(batch.length * 15 + t.bookendSeconds)} 秒</span><a href="#/${choiceLink}">修改</a><div class="sceneSummary">${batch.map((v, i) => `<div>${choiceArt(D, t, 1, v.labels[1], imageFor(t))}<span>${i + 1}. ${e(v.labels[1])}</span></div>`).join("")}</div></div>`
    : chosen || unconfigured
      ? `<div class="pickReview"><span class="reviewPics">${order.map((i) => choiceArt(D, t, i, labels[i], imageFor(t))).join("")}</span><span class="reviewLabels">${order.map((i) => e(labels[i])).join(" · ")}</span><a href="#/${choiceLink}">修改</a></div>`
      : "";
  cleanPage = photoStep({
    t,
    chosen,
    batch,
    unconfigured,
    bookendNote,
    mobile,
    summary,
    choiceLink,
    initialCode,
    key,
    prior,
    boot,
    art: (i, v) => choiceArt(D, t, i, v, imageFor(t)),
    cover: imageFor(t),
    fitting: isFitting(t),
    remember: (data) => drafts.set(draftId, data),
    clear: () => drafts.delete(draftId),
  });
}

function consult() {
  app.innerHTML=`<div class="wrap page">${back("experience","全部体验")}<h1>活动咨询</h1><p>本次开放互动预览。定制活动或反馈体验，请直接联系向你分享链接的人。</p><a class="btn primary" href="#/hall">了解互动影像馆</a></div>`;
}
function mine() {
  const favs=cases.filter(c=>saved().includes(c.id));
  app.innerHTML=`<div class="wrap page"><h1>我的收藏</h1>${favs.length?grid(favs):"<p>在展厅点爱心，即可在本设备收藏喜欢的案例。</p>"}<p>体验版不生成订单，照片不会上传。</p><a class="btn primary" href="#/experience">继续体验</a></div>`;
}
function job(){return missing()}
function missing() {
  app.innerHTML =
    '<div class="wrap page"><h1>页面已更新</h1><a href="#/works">回到展厅 →</a></div>';
}
async function render() {
  const turn = ++cycle;
  cleanPage();
  cleanPage = () => {};
  app.replaceChildren();
  clearTimeout(poll);
  dialog.close();
  const [a, b] = location.hash.slice(2).split("?");
  path = a;
  query = new URLSearchParams(b);
  [route, id] = a.split("/");
  resetPhone(route);
  if (route === "admin") drafts.clear();
  document.body.classList.toggle("ops", route === "admin");
  head.innerHTML = "";
  window.scrollTo(0, 0);
  try {
    const response = await api("start");
    if (turn !== cycle) return;
    boot = response;
    entries = directory(boot.templates).entries;
    short = D.cases.map(
      (c, i) =>
        entries.find(
          (t) =>
            t.theme === c.id && (t.id === c.id || isFitting(t) || t.multiScene),
        )?.entry || c.label || caseLabels[i],
    );
    cases = D.cases.map((c) => {
      const main = entries.find((t) => t.theme === c.id);
      if (c.id === "event" && main?.multiScene)
        return {
          ...c,
          intro:
            "选男主或女主，再选 2–3 个游戏。每场 15 秒，按你选择的顺序连成一部短片。",
        };
      if (c.id === "brand" && main && isFitting(main))
        return {
          ...c,
          title: "子弹时间",
          intro:
            "走上红毯，或在黑色幕布前亮相。自己选服装、场地和动作，定格高光瞬间。",
        };
      return c;
    });
    if (route==="admin") return missing();
    header();
    if (route === "products" || route === "capabilities")
      return introduction(route === "capabilities");
    if (route === "works") {
      if (byId(query.get("case")) && byId(query.get("case")).line !== filter)
        filter = "all";
      return theater();
    }
    if (route === "category")
      return query.get("section") === "experience"
        ? experience()
        : detail(byId(id));
    if (["hall", "bespoke"].includes(route)) return product(route);
    if (
      !route ||
      ["experience", "experience-gate", "experience-center"].includes(route)
    )
      return experience();
    if (route === "make")
      return maker(
        entries.find((t) => t.id === id) ||
          boot.templates.find((t) => t.id === id),
      );
    if (route === "cooperate") return consult();
    if (route === "mine") return await mine();
    if (route === "job" && /^[0-9A-F]{12}$/.test(id))
      return await job(id, turn);
    if (route === "samples") return samples();
    missing();
  } catch (error) {
    app.innerHTML = `<div class="wrap page"><h2>${e(error.message)}</h2><a href="#/works">返回展厅</a>　<button class="btn" id="again">重新加载</button></div>`;
    $("#again").onclick = render;
  }
}
document.addEventListener("click", (ev) => {
  const link = ev.target.closest("a");
  if (link) {
    const url = new URL(link.href);
    const theme = new URLSearchParams(url.hash.split("?")[1]).get("theme");
    if (theme && url.hash.startsWith("#/experience")) {
      lastCase = theme;
      lastSource = link.closest(".clip") ? "feed" : "detail";
    } else if (
      link.closest(".directory, .cinema") ||
      url.hash === "#/experience"
    ) {
      lastCase = "";
      lastSource = "";
    }
  }
  const b = ev.target.closest("button");
  if (!b) return;
  const a = b.dataset;
  if (a.play) play(a.play);
  if (a.share) {
    const fallback = () => copy(location.origin + location.pathname + "#/category/" + a.share);
    if (onPhone())
      shareCase(byId(a.share)).then((ok) => {
        if (!ok) fallback();
      });
    else fallback();
  }
  if (a.fav) {
    const s = new Set(saved());
    s.has(a.fav) ? s.delete(a.fav) : s.add(a.fav);
    try {
      localStorage.gd_fav = JSON.stringify([...s]);
      b.classList.toggle("active", s.has(a.fav));
      toast(s.has(a.fav) ? "已加入我的收藏" : "已取消收藏");
    } catch {
      toast("请允许设备存储");
    }
  }
  if (a.index) choose(+a.index);
  if (a.step) move(+a.step);
  if (a.filter) {
    filter = a.filter;
    choose(cases.indexOf(visible()[0]));
  }
});
window.onkeydown = (ev) => {
  if (
    $(".theater") &&
    !dialog.open &&
    ["ArrowLeft", "ArrowRight"].includes(ev.key)
  )
    move(ev.key === "ArrowLeft" ? -1 : 1);
};
if (!location.hash) history.replaceState(null,"","#/experience");
window.onhashchange = render;
fitListener(() => {
  if (route !== "admin") render();
});
window.onunhandledrejection = (ev) =>
  toast(ev.reason?.message || "操作失败，请重试");
render();

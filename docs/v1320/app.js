import { bindContact, cooperationFooter, scrollContact } from "./contact.js";
import { onPhone, resetPhone, fitListener } from "./mobile.js";
import { showcase } from "./showcase.js";
import { header, stored, heart } from "./nav.js";
import { playSample } from "./player.js";
import { orders, jobPage } from "./orders.js";
import { directory, themeNames } from "./directory.js";
import { classicPicker, sceneName, clipFor, sceneCover } from "./picker.js";
import { fittingRoom, isFitting, fittingOrder } from "./fitting.js";
import { photoStep } from "./photo.js";
import {
  app,
  head,
  dialog,
  $,
  all,
  esc as e,
  icon,
  api, service, coverUrl, artUrl, sampleUrl, nonce,
  back,
  go,
  choiceArt,
  toast,
} from "./ui.js";

const state = {},
  drafts = new Map(), invitations = new Map();
let clean = () => {},
  D,
  entries,
  boot,
  films,
  themes,
  custom,
  scenes,
  carpet;
const num = (i) => String(i + 1).padStart(2, "0");
const home = (section) => `experience?section=${section}`;
const cover = coverUrl;
const byId = (id) => D.cases.find((c) => c.id === id);
async function init() {
  const response = await fetch("./content.json");
  D = await response.json();
  boot = await api("start");
  if (service) {
    for (const c of D.cases.filter(c=>c.line==="bespoke")) {
      const sample = boot.sampleList.find(s=>s.theme===c.id);
      if (sample) Object.assign(c, {title:sample.label,video:"/api/sample/"+sample.id,sampleDuration:""});
    }
  }
  entries = directory(boot.templates).entries;
  carpet = entries.find(isFitting);
  scenes = boot.templates.filter(
    (t) =>
      t.flight && t.academyEdition && t.variants.some((v) => v.id === "male" && (!service || v.sampleSeconds)),
  );
  const outfits = (carpet?.variants || [])
    .filter((v) => v.sampleSeconds)
    .map((v) => ({
      id: v.id,
      title: fittingOrder.map((i) => v.labels[i]).join(" · "),
      poster: artUrl(carpet, carpet.pictures.find((p) => p.group === 1 && p.label === v.labels[1])?.index ?? 0),
      video: sampleUrl(carpet,v.id),
      href: "#/make/" + carpet.id + "?look=" + v.id,
    }));
  const classics = scenes.map((t) => ({
    id: t.id,
    title: "哈利·波特 · " + sceneName(t),
    poster: sceneCover(t),
    video: clipFor(t),
    href: "#/make/" + t.id,
  }));
  const hints = {
    event: "选择作品、经典场景与角色",
    brand: "选择服装、场地与动作",
  };
  themes = Object.entries(themeNames).map(([theme, entry]) => {
    const t = theme === "brand" && carpet ? carpet : {theme,entry};
    const id = t.theme,
      sample =
        id === "event" ? classics[0] : id === "brand" ? outfits[0] : null;
    return {
      id,
      title: t.entry,
      label: t.entry,
      hint: hints[id],
      sampleId: sample?.id,
      sampleHref: sample?.href,
      sampleTitle: sample?.title,
      poster: "../v13196/assets/interactive/" + id + "-v10.jpg",
      video:
        sample?.video || (["team", "campus"].includes(id) && byId(id)?.video),
      href: sample
        ? id === "event"
          ? "#/experience?theme=event"
          : "#/make/" + t.id
        : null,
    };
  });
  custom = D.cases
    .filter((c) => c.line === "bespoke")
    .map((c) => ({ ...c, hint: c.label + "　·　" + (c.sampleDuration || "") }))
    .sort((a, b) => Number(!!b.video) - Number(!!a.video));
  films = [...classics, ...outfits, ...custom.filter((c) => c.video)];
  render();
}
function product(line) {
  const d = D[line],
    hall = line === "hall",
    section = hall ? "themes" : "custom";
  const photo = hall ? (scenes[0] ? sceneCover(scenes[0]) : themes[0].poster) : custom[0].poster;
  const intro = hall
    ? "通常在 60 秒内讲完一个故事。品牌设定主题，参与者从最多三个维度里挑选自己的组合。"
    : "可以从一个人、一群人、一家企业，或一条老街讲起。每个项目单独策划、制作和审片。";
  const art = (c) =>
    hall
      ? c.id === "event"
        ? (scenes[1] ? sceneCover(scenes[1]) : photo)
        : "../v13196/assets/interactive/" + c.id + "-v10.jpg"
      : c.poster;
  app.innerHTML = `<div class="editorial">
 ${back(home(section), "返回" + d.title + "样片")}
 <section class="aboutHero"><img src="${photo}" alt="${hall ? "穿越经典" : "永丰源宣传片"}"><div><div class="reelTag">01　/　产品介绍</div>
 <h1>${d.title}</h1><h3>${d.subtitle}</h3><p>${d.summary}</p><p>${intro}</p></div></section>
 <section><h2><i>02</i>核心亮点</h2><div class="highlights ${line}">${d.highlights.map((h) => `<article><h3>${h.t}</h3><p>${h.d}</p></article>`).join("")}</div></section>
 <section><h2><i>03</i>场景启发</h2><div class="inspiration">${D.cases
   .filter((c) => c.line === line)
   .map(
     (c) =>
       `<article><img src="${art(c)}" loading="lazy" alt=""><h3>${e(hall ? c.scene : c.label)}</h3><p>${c.inspiration}</p></article>`,
   )
   .join("")}</div></section>
 <section><h2><i>04</i>合作流程</h2><ol class="flow">${d.flow.map((f, i) => `<li><b>${num(i)}</b><div><h3>${f.t}</h3><p>${f.d}</p></div></li>`).join("")}</ol></section>
 <div class="row"><a class="btn primary" href="#/${home(section)}">返回样片 ${icon("arrow", 16)}</a></div></div>${cooperationFooter(D)}`;
  bindContact($("#contact"));
}
function mine() {
  let tab = stored("gd_fav").length ? "gd_fav" : "gd_recent";
  app.innerHTML = `<div class="editorial library19">${back(home("top"), "返回首页")}<h1>我的</h1>
 <p>收藏和观看记录仅保存在这台设备上。</p>
 ${service ? '<div id="orders"></div>' : ""}
 <div class="mineTabs"><button data-lib="gd_fav">我的收藏</button><button data-lib="gd_recent">最近观看</button></div>
 <div id="savedFilms"></div>
 <a href="#/experience?section=themes" class="btn">浏览样片 ${icon("arrow", 16)}</a></div>`;
  function draw() {
    const ids = stored(tab).map((id) =>
      id === "event"
        ? scenes[0]?.id
        : id === "brand"
          ? films[scenes.length]?.id
          : id,
    );
    const items = [...new Set(ids)]
      .map((id) => films.find((r) => r.id === id))
      .filter(Boolean);
    all("[data-lib]").forEach((b) =>
      b.setAttribute("aria-pressed", String(tab === b.dataset.lib)),
    );
    $("#savedFilms").innerHTML = items.length
      ? items
          .map(
            (r) =>
              `<article><button class="savedCard" data-play="${e(r.video)}"><img src="${e(r.poster)}" alt=""><span>${e(r.title)}<small>${icon("play", 12)} 看样片</small></span></button>${heart(r.id)}</article>`,
          )
          .join("")
      : `<div class="empty19">${icon(tab === "gd_fav" ? "heart" : "film", 31)}<h3>${tab === "gd_fav" ? "还没有收藏样片" : "还没有观看记录"}</h3><p>${tab === "gd_fav" ? "看样片时点一下爱心，喜欢的影片就会留在这里。" : "看过的样片会按时间排列，方便你再次播放。"}</p></div>`;
  }
  all("[data-lib]").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.lib;
        draw();
      }),
  );
  if (service) orders($("#orders"));
  window.addEventListener("librarychange", draw);
  dialog.addEventListener("close", draw);
  clean = () => {
    window.removeEventListener("librarychange", draw);
    dialog.removeEventListener("close", draw);
  };
  draw();
}
function selectClassic(t, step) {
  if (!scenes.length) return unavailable();
  const draft = drafts.get("classic") || {};
  if (t && draft.scene !== t.id)
    Object.assign(draft, { scene: t.id, work: "magic" });
  classicPicker({
    list: scenes,
    draft,
    step,
    remember: (value) => drafts.set("classic", value),
  });
}
function make(t, query) {
  if (!t || (!isFitting(t) && !scenes.includes(t))) return unavailable();
  if (service && query.has("invite")) {
    invitations.set(t.id, query.get("invite").slice(0,60));
    query.delete("invite");
    history.replaceState(null,"","#/make/"+t.id+(query.size ? "?"+query : ""));
  }
  const classic = t.flight,
    slot = classic ? "classic" : t.id;
  let draft = drafts.get(slot) || {};
  const look = t.variants.find(
    (v) => v.id === query.get("look") && v.sampleSeconds,
  );
  if (look) draft = { values: look.labels, variant: look.id };
  const chosen = t.variants.find((v) =>
    classic
      ? draft.scene === t.id && v.id === draft.role
      : v.id === draft.variant && v.sampleSeconds,
  );
  if (query.get("step") !== "photo" || !chosen) {
    if (classic) return selectClassic(t, query.get("change") === "1" ? 2 : 1);
    return fittingRoom({
      catalog: D,
      t,
      draft,
      cover: cover(t),
      returnLink: back(home("themes"), "返回AI影像馆"),
      remember: (x) => drafts.set(slot, x),
    });
  }
  const choiceLink = "make/" + t.id + (classic ? "?change=1" : "");
  const labels = classic
    ? [sceneName(t), "出演" + chosen.labels[0]]
    : fittingOrder.map((i) => chosen.labels[i]);
  const summary = `<div class="pickReview"><span class="reviewLabels">${e(labels.join(" · "))}</span><a href="#/${choiceLink}">修改</a></div>`;
  clean = photoStep({
    t,
    chosen,
    summary,
    boot,
    key: draft.key || nonce(),
    initialCode: invitations.get(t.id),
    choiceLink,
    prior: draft,
    cover: cover(t),
    art: (i, v) => choiceArt(D, t, i, v, cover(t)),
    fitting: !classic,
    remember: (x) => drafts.set(slot, x),
    clear: () => {drafts.delete(slot);invitations.delete(t.id)},
  });
}
function unavailable() {
  app.innerHTML = `<div class="editorial">${back(home("themes"), "返回AI影像馆")}<h1>暂未开放</h1><p>先看看已开放的主题吧。</p></div>`;
}
function render() {
  clean();
  clean = () => {};
  dialog.querySelectorAll("video").forEach((v) => v.pause());
  dialog.close();
  app.replaceChildren();
  const [path, q] = location.hash.slice(2).split("?"),
    [route, id] = path.split("/"),
    query = new URLSearchParams(q);
  if (route === "cooperate") {
    const line = query.get("product");
    const destination = ["hall", "bespoke"].includes(line)
      ? line
      : "experience?section=contact";
    history.replaceState(null, "", "#/" + destination);
    render();
    scrollContact($("#contact"), true);
    return;
  }
  const group = query.get("theme");
  if (route !== "make" && !group)
    for (const draft of drafts.values()) delete draft.file;
  const isHome =
    [
      "",
      "experience",
      "experience-gate",
      "experience-center",
      "works",
      "samples",
      "category",
    ].includes(route) && !group;
  resetPhone(route);
  head.innerHTML = isHome ? "" : header();
  window.scrollTo({ top: 0, behavior: "instant" });
  if (isHome) {
    let section = query.get("section");
    if (route === "category")
      section = byId(id)?.line === "bespoke" ? "custom" : "themes";
    if (route === "works" || route === "samples")
      section = query.get("group") === "bespoke" ? "custom" : "themes";
    clean = showcase({ themes, custom, state, section, data: D });
    return;
  }
  if (route === "experience" || route === "world" || route === "work") {
    if (group === "brand") return make(carpet, query);
    if (group === "event" || route === "world" || route === "work")
      return selectClassic(null);
    return unavailable();
  }
  if (route === "make")
    return make(
      scenes.find((t) => t.id === id) || (id === carpet?.id ? carpet : null),
      query,
    );
  if (route === "hall" || route === "bespoke" || route === "products")
    return product(route === "bespoke" ? "bespoke" : "hall");
  if (service && route === "admin") {
    location.replace("/admin/" + location.hash);
    return;
  }
  if (service && route === "job" && /^[0-9A-F]{12}$/.test(id)) {
    clean = jobPage(id);
    return;
  }
  if (route === "mine") return mine();
  if (route === "capabilities") {
    app.innerHTML = `<div class="editorial">${back(home("top"), "返回首页")}<h1>能力展示</h1>
 <div class="inspiration techniques">${D.capabilities.map((v, i) => `<article><img src="${byId(v.example).poster}" alt=""><h3>${v.title}</h3><p>${v.desc}</p>${v.video ? `<button data-play="${v.video}">看样片</button>` : "<small>暂未开放</small>"}</article>`).join("")}</div></div>`;
    return;
  }
  unavailable();
}
document.addEventListener("click", (ev) => {
  const trigger = ev.target.closest("[data-contact]");
  if (trigger) {
    if (!$("#contact")) {
      app.insertAdjacentHTML("beforeend", cooperationFooter(D));
      bindContact($("#contact"));
    }
    scrollContact($("#contact"));
    return;
  }
  const btn = ev.target.closest("[data-play]");
  if (btn) {
    const film = films.find((r) => r.video === btn.dataset.play);
    playSample(
      film
        ? { ...film, href: null }
        : { video: btn.dataset.play, title: "技术拆解" },
    );
  }
});
if (!location.hash) history.replaceState(null, "", "#/experience");
history.scrollRestoration = "manual";
fitListener(() => document.body.classList.toggle("phone", onPhone()));
window.onhashchange = () => {
  if (films) render();
};
init().catch((err) => {
  console.error(err);
  app.innerHTML =
    '<div class="editorial"><h2>加载失败</h2><button class="btn" id="retry">重新加载</button></div>';
  $("#retry").onclick = () => location.reload();
});

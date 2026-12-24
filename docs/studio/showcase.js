import { $, all, app, dialog, esc as e, icon, modal, brand } from "./ui.js";
import { isFitting } from "./fitting.js";

const two = (n) => String(n).padStart(2, "0");
const harborVideo = "./assets/harbor/port.mp4";
const cover = { src: harborVideo, poster: "./assets/harbor/port.jpg" };
const arrow = icon("arrow", 18);
const pause =
  '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2V14M11 2V14" stroke="currentColor" stroke-width="3"/></svg>';
const sections = [
  ["top", "首页"],
  ["themes", "互动视频"],
  ["custom", "AI 定制视频"],
];
function navLinks() {
  return sections
    .map(([id, label]) => `<button data-jump="${id}">${label}</button>`)
    .join("");
}
function header() {
  return `<header class="cinemaNav">
  <div class="brandLockup">${brand}</div>
  <nav class="floatNav" aria-label="首页板块">${navLinks()}<a href="#/works">作品</a></nav>
  <button class="filmMenu" aria-label="打开导航" aria-expanded="false" aria-controls="filmNav">${icon("menu", 22)}</button>
  <nav id="filmNav" aria-label="完整导航" hidden>
    ${navLinks()}<a href="#/products">产品介绍</a><a href="#/capabilities">能力展示</a><a href="#/works">作品展厅</a><a href="#/cooperate">合作咨询</a><a href="#/mine">我的作品</a>
  </nav></header>`;
}
function intro(poster) {
  return `<div class="harborIntro">
  <section class="cinemaHero">
    <div class="harborScreen">
      <img src="${cover.poster}" alt="" fetchpriority="high">
      <video muted playsinline webkit-playsinline loop preload="none" aria-hidden="true" poster="${cover.poster}"></video>
    </div>
    <div class="heroInfo">
      <h1>让每个人，<br>都成为故事的<em>主角<svg viewBox="0 0 150 18" aria-hidden="true"><defs><linearGradient id="ink"><stop stop-color="#557aff"/><stop offset=".53" stop-color="#a06aff"/><stop offset="1" stop-color="#ff428e"/></linearGradient></defs><path fill="url(#ink)" d="M1 15Q52 -2 142 3L148 8Q81 5 5 18Z"/></svg></em>。</h1>
    </div>
    <div class="heroBase">
      <button class="filmMotion" aria-label="播放动态封面"></button>
      <div class="filmTime" aria-hidden="true"><span></span></div>
      <button data-jump="doors" aria-label="向下探索"><span>向下探索</span> ${arrow}</button>
    </div>
    <div class="doors" inert>
      <button data-jump="themes"><span><small>01 / INTERACTIVE</small>互动视频</span><i>${arrow}</i></button>
      <button data-jump="custom"><img loading="lazy" src="${e(poster)}" alt=""><span><small>02 / CUSTOM</small>AI 定制视频</span><i>${arrow}</i></button>
    </div>
  </section></div>`;
}
function reel(rows, custom) {
  const title = custom ? "AI 定制视频" : "互动视频";
  return `<section id="${custom ? "custom" : "themes"}" class="reelSection ${custom ? "customGallery" : "themeGallery"}" aria-label="${title}">
   <div class="reelHeading">
     <div><div class="reelTag">${custom ? "02　/　CUSTOM FILMS" : "01　/　INTERACTIVE"}</div>
       <h2>${title}</h2></div>
     <div class="reelArrows">
       <button aria-label="上一部${title}" data-shift="-1">${icon("back")}</button>
       <button aria-label="下一部${title}" data-shift="1">${arrow}</button>
     </div>
   </div>
   <div class="themeIndex">${rows.map((r, i) => `<button data-pick="${i}">${e(r.label)}</button>`).join("")}</div>
   <div class="themeWindow"><div class="filmTrack" aria-label="${title}轮播">
     ${rows
       .map(
         (
           r,
           i,
         ) => `<a class="entryCard" data-theme="${e(r.id)}" href="${e(r.href)}">
      <img loading="lazy" src="${e(r.poster)}" alt="">
      <span class="filmTitle"><strong>${e(r.title)}</strong><small>${e(r.hint)}</small></span>
     </a>`,
       )
       .join("")}
   </div></div>
   <div class="themeSelection">
     <button class="sampleAction">${icon("play", 15)} 播放样片</button>
     <a class="filmPrimary">${custom ? "了解详情" : "立即体验"} ${arrow}</a>
   </div>
   <div class="themeProgress" aria-hidden="true"><span></span></div>
 </section>`;
}
function bindReel(section, rows, initial, remember, on, behavior) {
  const track = $(".filmTrack", section),
    tiles = all(".entryCard", track);
  const tabs = all("[data-pick]", section),
    sample = $(".sampleAction", section);
  const action = $(".filmPrimary", section);
  const index = $(".themeIndex", section);
  let current = -1;
  const size = tiles.length;
  const peeks = [];
  if (size > 1) {
    for (const [side, i] of [
      ["left", size - 1],
      ["right", 0],
    ]) {
      const b = document.createElement("button");
      b.className = "themePeek " + side;
      b.dataset.pick = i;
      b.setAttribute("aria-label", "切换至" + rows[i].label);
      b.append($("img", tiles[i]).cloneNode());
      track.parentElement.append(b);
      peeks.push(b);
    }
  }
  function edges() {
    if (!peeks.length) return;
    peeks[0].hidden = track.scrollLeft > 1;
    peeks[1].hidden =
      track.scrollWidth - track.scrollLeft - track.clientWidth > 1;
  }
  function mark(i) {
    if (current === i) return;
    current = i;
    remember(i);
    const row = rows[i];
    tabs.forEach((tab, j) => tab.setAttribute("aria-pressed", String(i === j)));
    tiles.forEach((tile, j) => tile.classList.toggle("currentTheme", i === j));
    $(".themeProgress span", section).style.cssText =
      `width:${100 / size}%;transform:translateX(${100 * i}%)`;
    index.scrollLeft =
      tabs[i].offsetLeft - (index.clientWidth - tabs[i].offsetWidth) / 2;
    action.href = row.href;
    sample.hidden = !row.video;

    sample.setAttribute("aria-label", "播放样片 · " + row.label);
  }
  function select(i, instant = false) {
    const left =
      tiles[i].offsetLeft - (track.clientWidth - tiles[i].offsetWidth) / 2;
    track.scrollTo({ left, behavior: instant ? "instant" : behavior });
    mark(i);
    edges();
  }
  on(sample, "click", () => {
    const row = rows[current];
    if (!row.video) return;
    modal(`<div class="samplePlayer">
    <video src="${e(row.video)}" controls autoplay playsinline webkit-playsinline></video>
    <div><span>${e(row.caption || row.label)}</span><a class="filmPrimary" href="${e(row.href)}">${action.innerHTML}</a></div></div>`);
    $(".samplePlayer a").onclick = () => {
      dialog.close();
      action.click();
      return false;
    };
  });
  on(track, "scroll", () => {
    edges();
    const x = track.scrollLeft + track.clientWidth / 2;
    const dist = (t) => Math.abs(t.offsetLeft + t.offsetWidth / 2 - x);
    mark(tiles.indexOf(tiles.reduce((a, b) => (dist(a) < dist(b) ? a : b))));
  });
  on(section, "click", (ev) => {
    const b = ev.target.closest("button");
    if (b?.hasAttribute("data-pick")) select(+b.dataset.pick);
    if (b?.dataset.shift)
      select((current + Number(b.dataset.shift) + size) % size);
  });
  $(".reelArrows", section).hidden = size < 2;
  select(tiles[initial] ? initial : 0, true);
  on(window, "resize", () => select(current, true));
}

export function showcase({ entries, cases, imageFor, state, preview }) {
  const custom = cases
    .filter((c) => c.line === "bespoke")
    .map((c) => ({
      id: c.id,
      label: { family: "家庭记忆", city: "城市历史" }[c.id] || c.scene,
      title: c.title,
      hint: c.need.replace(/。$/, ""),
      poster: c.poster,
      video: c.video,
      href: "#/category/" + c.id + "?from=custom",
    }));
  const themes = entries.map((t) => {
    const c = cases.find((c) => c.id === t.theme);
    const harbor =
      t.multiScene && t.variants.some((v) => v.labels[1] === "雾港邂逅");
    const sample = isFitting(t) && t.variants.find((v) => v.sampleSeconds);
    return {
      id: t.theme,
      title: t.entry,
      label: t.entry,
      hint: t.hint,
      poster: imageFor(t),
      href: "#/make/" + t.id,
      caption: harbor
        ? "雾港邂逅 · 场景预览"
        : sample
          ? sample.labels[0] + " · " + sample.labels[2]
          : t.entry + " · 创意示例",
      video: harbor
        ? harborVideo
        : sample
          ? `./display/showreel/${t.release}/${sample.id}.mp4`
          : c?.video,
    };
  });
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduced ? "instant" : "smooth";
  const abort = new AbortController();
  const on = (el, type, fn) =>
    el.addEventListener(type, fn, { signal: abort.signal });
  body.classList.add("showcaseOpen");
  app.innerHTML = `<div class="cinema">${header()}${intro(custom[0].poster)}
    ${themes.length ? reel(themes, false) : '<section id="themes" class="reelSection"><h2>互动视频</h2><a href="#/works?group=hall">查看互动作品 →</a></section>'}
    ${preview ? '<p class="previewHint">照片仅在本机预览，体验版不生成影片。</p>' : ""}
    ${reel(custom, true)}
    <footer class="cinemaFoot"><span>咣当 AI 影像馆</span><a href="#/cooperate">合作咨询 ${icon("arrow", 15)}</a><button data-jump="top" aria-label="回到顶部">${arrow}</button></footer>
  </div>`;
  const root = $(".cinema"),
    video = $(".cinemaHero video"),
    motion = $(".filmMotion");
  const menu = $(".filmMenu"),
    links = $("#filmNav"),
    nav = $(".cinemaNav");
  const toggle = (open) => {
    links.hidden = !open;
    menu.innerHTML = icon(open ? "close" : "menu", 22);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
  };
  on(document, "keydown", (ev) => {
    if (ev.key === "Escape" && !links.hidden) {
      toggle(false);
      menu.focus();
    }
  });
  on(document, "pointerdown", (ev) => {
    if (!links.hidden && !ev.target.closest(".cinemaNav")) toggle(false);
  });
  const showMotion = () => {
    motion.innerHTML = video.paused ? icon("play", 14) : pause;
    motion.setAttribute(
      "aria-label",
      video.paused ? "播放动态封面" : "暂停动态封面",
    );
  };
  let visible = false,
    manualPause = reduced || !!navigator.connection?.saveData;
  function syncFilm() {
    if (!visible || document.hidden || dialog.open || manualPause) {
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) {
      video.muted = true;
      video.src = cover.src;
    }
    video.play().catch(showMotion);
  }
  showMotion();
  for (const type of ["pause", "play"]) on(video, type, showMotion);
  const time = $(".filmTime span");
  on(video, "timeupdate", () => {
    if (video.duration)
      time.style.transform = `scaleX(${video.currentTime / video.duration})`;
  });
  on(video, "playing", () => video.classList.add("playing"));
  on(video, "error", () => {
    video.classList.remove("playing");
    motion.hidden = true;
    time.parentElement.hidden = true;
  });
  on(motion, "click", () => {
    manualPause = !video.paused;
    syncFilm();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncFilm();
  });
  observer.observe(video);
  on(document, "visibilitychange", syncFilm);
  const modalWatch = new MutationObserver(syncFilm);
  modalWatch.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  const introEl = $(".harborIntro"),
    stage = $(".cinemaHero"),
    doors = $(".doors"),
    base = $(".heroBase");
  const chips = all(".floatNav button");
  const interactive = $("#themes"),
    bespoke = $("#custom");
  let frame = 0;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function progress() {
    frame = 0;
    const bounds = introEl.getBoundingClientRect();
    const p = clamp(
      -bounds.top / Math.max(1, bounds.height - stage.clientHeight),
    );
    const crop = reduced ? Number(p > 0.38) : clamp(p / 0.78);
    stage.style.setProperty("--crop", crop * crop * (3 - 2 * crop));
    stage.style.setProperty("--fade", 1 - clamp(crop * 3.3));
    stage.style.setProperty("--reveal", clamp((crop - 0.58) / 0.42));
    doors.inert = crop < 0.77;
    base.inert = crop > 0.35;
    nav.classList.toggle("compact", p > 0.25);
    const probe = innerHeight * 0.4;
    const active =
      bespoke.getBoundingClientRect().top <= probe ||
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? "custom"
        : interactive.getBoundingClientRect().top <= probe
          ? "themes"
          : "top";
    for (const b of chips)
      b.setAttribute(
        "aria-current",
        b.dataset.jump === active ? "location" : "false",
      );
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(progress);
  }
  on(window, "scroll", schedule);
  on(window, "resize", schedule);
  if (themes.length)
    bindReel(
      interactive,
      themes,
      state.theme,
      (i) => (state.theme = i),
      on,
      behavior,
    );
  bindReel(
    bespoke,
    custom,
    state.custom,
    (i) => (state.custom = i),
    on,
    behavior,
  );
  on(root, "click", (ev) => {
    const b = ev.target.closest("button");
    if (b === menu) return toggle(links.hidden);
    if (ev.target.closest(".brandLockup")) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const jump = b?.dataset.jump;
    if (jump) {
      toggle(false);
      if (jump === "top" || jump === "doors")
        window.scrollTo({
          top: jump === "top" ? 0 : introEl.offsetHeight - stage.clientHeight,
          behavior,
        });
      else $("#" + jump).scrollIntoView({ behavior });
    }
    if (ev.target.closest("a")) state.restore = true;
  });
  if (state.restore)
    window.scrollTo({ top: state.y || 0, behavior: "instant" });
  state.restore = false;
  progress();
  return () => {
    state.y = window.scrollY;
    cancelAnimationFrame(frame);
    abort.abort();
    observer.disconnect();
    modalWatch.disconnect();
    video.pause();
    video.removeAttribute("src");
    video.load();
    body.classList.remove("showcaseOpen");
  };
}

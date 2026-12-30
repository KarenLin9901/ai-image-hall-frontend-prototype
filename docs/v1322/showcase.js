import { ensemble } from "./worlds.js";
import { $, all, app, dialog, esc as e, icon } from "./ui.js";
import { cooperationFooter, bindContact } from "./contact.js";
import { header, toggle } from "./nav.js";
import { playSample } from "./player.js";

const homePath = "../v13196/assets/videos/home/wanxiang-v20-master-1080";
const cover = {
  src: homePath + ".mp4",
  poster: homePath + ".jpg",
  signatureAt: 40.4,
};
const arrow = icon("arrow", 18);
const pause =
  '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2V14M11 2V14" stroke="currentColor" stroke-width="3"/></svg>';
function intro() {
  return `<section class="cinemaHero">
    <div class="harborScreen">
      <canvas class="filmGlow" width="45" height="80" aria-hidden="true"></canvas>
      <img src="${cover.poster}" alt="" fetchpriority="high">
      <video autoplay muted playsinline webkit-playsinline loop preload="auto" aria-hidden="true" poster="${cover.poster}"></video>
    </div>
    <button class="filmCanvas" aria-label="隐藏界面，沉浸观看"></button>
    <div class="heroInfo">
      <h1>让每个人，<br>都成为故事的主角。</h1>
      <div class="heroActions" role="group" aria-label="产品样片">
        <button data-jump="themes" aria-controls="themes">AI影像馆 ${arrow}</button>
        <button data-jump="custom" aria-controls="custom">AI高定影像 ${arrow}</button>
      </div>
    </div>
  </section>`;
}
const available = row => !!(row.video || row.href);
function reel(rows, custom) {
  const title = custom ? "AI高定影像" : "AI影像馆";
  return `<section id="${custom ? "custom" : "themes"}" class="reelSection ${custom ? "customGallery" : "themeGallery"}" aria-label="${title}">
 <div class="reelHeading"><div>
 <div class="reelTag">${custom ? "02　/　CUSTOM FILMS" : "01　/　INTERACTIVE"}</div>
 <h2><a class="productJump" href="#/${custom ? "bespoke" : "hall"}">${title}<small>产品介绍 ${arrow}</small></a></h2></div>
 <div class="reelArrows"><button aria-label="上一部${title}" data-shift="-1">${icon("back")}</button><button aria-label="下一部${title}" data-shift="1">${arrow}</button></div></div>
 <div class="themeIndex">${rows.map((r, i) => `<button data-pick="${i}" ${available(r) ? "" : "disabled"}>${e(r.label)}</button>`).join("")}</div>
 <div class="themeWindow"><div class="filmTrack" aria-label="${title}轮播">
 ${rows
   .map((r, i) => {
     const tag = !available(r) ? "div" : custom ? "button" : "a";
     const attr = !available(r)
       ? 'aria-disabled="true"'
       : custom
         ? `data-watch="${i}" aria-label="播放${e(r.title)}"`
         : `href="${r.href}"`;
     return `<article class="posterSlot"><${tag} class="entryCard" data-theme="${r.id}" ${attr}>
 ${r.id === "event" ? ensemble("event") : `<img loading="lazy" src="${e(r.poster)}" alt="">`}
 <span class="filmTitle"><strong>${r.id === "enterprise" ? e(r.title).replace(" · ", "<br>") : e(r.title)}</strong>${available(r) ? `<small>${e(r.hint)}</small>` : ""}</span>
 </${tag}>
 <div class="posterBar">${r.video ? `<button data-watch="${i}">${icon("play", 14)} 看样片</button>` : ""}${r.href ? `<a href="${r.href}">立即体验 ${arrow}</a>` : !r.video ? "<span>暂未开放</span>" : ""}</div></article>`;
   })
   .join("")}
 </div></div><div class="themeSelection">
 <button class="sampleAction">${icon("play", 15)} 看样片</button> <a class="filmPrimary">立即体验 ${arrow}</a>
 <span class="soon" hidden>暂未开放</span></div></section>`;
}
function bindReel(section, rows, initial, remember, on, behavior) {
  const track = $(".filmTrack", section),
    tiles = all(".entryCard", track);
  const tabs = all("[data-pick]", section),
    sample = $(".sampleAction", section);
  const action = $(".filmPrimary", section);
  const index = $(".themeIndex", section);
  let current = -1, resizeFrame = 0;
  const size = tiles.length;
  const peeks = [];
  const grid = () => getComputedStyle(track).display === "grid";
  on(track, "click", (ev) => {
    const watch = ev.target.closest("[data-watch]");
    const slot = ev.target.closest(".posterSlot");
    if (!slot) return;
    const i = tiles.indexOf($(".entryCard", slot));
    if (i < 0 || !available(rows[i])) return;
    if (!grid() && i !== current) {
      ev.preventDefault();
      select(i);
      return;
    }
    mark(i);
    if (watch && rows[i].video) playSample(rows[i]);
  });
  on(section, "keydown", (ev) => {
    if (ev.altKey || ev.metaKey || ev.ctrlKey || dialog.open) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) return;
    const slot = ev.target.closest(".posterSlot");
    const i = slot ? tiles.indexOf($(".entryCard", slot)) : current;
    let next =
      ev.key === "Home"
        ? 0
        : ev.key === "End"
          ? size - 1
          : (i + (ev.key === "ArrowLeft" ? -1 : 1) + size) % size;
    ev.preventDefault();
    while (!available(rows[next]) && rows.some(available))
      next =
        (next + size + (["ArrowLeft", "End"].includes(ev.key) ? -1 : 1)) % size;
    select(next);
    if (grid()) {
      const target = ev.target.closest("[data-watch]")
        ? "[data-watch]"
        : ev.target.closest(".posterBar")
          ? ".posterBar a"
          : ".entryCard";
      ($(target, tiles[next].parentElement) || tiles[next]).focus();
    } else tabs[next].focus({ preventScroll: true });
  });
  if (size > 1) {
    for (const [side, i] of [
      ["left", size - 1],
      ["right", 0],
    ]) {
      const b = document.createElement("button");
      b.className = "themePeek " + side;
      b.disabled = !available(rows[i]);
      b.dataset.pick = i;
      b.dataset.theme = rows[i].id;
      b.setAttribute("aria-label", "切换至" + rows[i].label);
      b.append(tiles[i].firstElementChild.cloneNode(true));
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
    index.scrollLeft =
      tabs[i].offsetLeft - (index.clientWidth - tabs[i].offsetWidth) / 2;
    action.hidden = !row.href;
    if (row.href) action.href = row.href;
    else action.removeAttribute("href");
    $(".soon", section).hidden = available(row);
    sample.hidden = !row.video;

    sample.setAttribute("aria-label", "播放样片 · " + row.label);
  }
  function select(i, instant = false) {
    if (grid()) return mark(i);
    const left =
      tiles[i].offsetLeft - (track.clientWidth - tiles[i].offsetWidth) / 2;
    track.scrollTo({ left, behavior: instant ? "instant" : behavior });
    mark(i);
    edges();
  }
  on(sample, "click", () => {
    const row = rows[current];
    if (row.video) playSample(row);
  });
  on(track, "scroll", () => {
    if (resizeFrame || grid()) return;
    edges();
    const x = track.scrollLeft + track.clientWidth / 2;
    const dist = (t) => Math.abs(t.offsetLeft + t.offsetWidth / 2 - x);
    mark(tiles.indexOf(tiles.reduce((a, b) => (dist(a) < dist(b) ? a : b))));
  });
  on(section, "click", (ev) => {
    const b = ev.target.closest("button");
    if (b?.hasAttribute("data-pick") && !b.disabled) select(+b.dataset.pick);
    if (b?.dataset.shift) {
      let i = current;
      do {
        i = (i + Number(b.dataset.shift) + size) % size;
      } while (!available(rows[i]) && i !== current);
      select(i);
    }
  });
  $(".reelArrows", section).hidden = size < 2;
  select(tiles[initial] ? initial : 0, true);
  on(window, "resize", () => {
    // The old horizontal offset can fire a scroll event before the new
    // layout has settled. Preserve the chosen item until it is recentered.
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (track.isConnected) select(current, true);
      resizeFrame = 0;
    });
  });
}

export function showcase({ themes, custom, state, section, data }) {
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduced ? "instant" : "smooth";
  const abort = new AbortController();
  const on = (el, type, fn) =>
    el.addEventListener(type, fn, { signal: abort.signal });
  body.classList.add("showcaseOpen");
  app.innerHTML = `<div class="cinema">${header(true)}${intro()}
    ${reel(themes, false)}
    ${reel(custom, true)}
    ${cooperationFooter(data, true)}
  </div>`;
  bindContact($("#contact"));
  const root = $(".cinema"),
    video = $(".cinemaHero video"),
    sound = $(".filmSound"),
    motion = $(".filmMotion");
  const menu = $(".filmMenu"),
    links = $("#filmNav"),
    nav = $(".cinemaNav");
  for (const b of all(".coverTools button", nav))
    b.title = b.getAttribute("aria-label");
  const showMotion = () => {
    motion.innerHTML = video.paused ? icon("play", 14) : pause;
    motion.title = video.paused ? "播放 (空格)" : "暂停 (空格)";
    motion.setAttribute(
      "aria-label",
      video.paused ? "播放动态封面" : "暂停动态封面",
    );
  };
  let visible = false,
    manualPause = false;
  function syncFilm() {
    if (!visible || document.hidden || dialog.open || manualPause) {
      if (!visible || document.hidden || dialog.open) video.muted = true;
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) video.src = cover.src;
    video.play().catch((err) => {
      if (err.name === "NotAllowedError" && !video.muted) {
        video.muted = true;
        syncFilm();
        return;
      }
      if (root.classList.contains("cleanView") && video.paused)
        cleanView(false);
      showMotion();
    });
  }
  video.muted = true;
  on(document, "WeixinJSBridgeReady", syncFilm);
  on(window, "pagehide", () => {
    video.muted = true;
    video.pause();
  });
  on(window, "pageshow", syncFilm);
  on(sound, "click", () => {
    video.muted = !video.muted;
    if (!video.muted) {
      manualPause = false;
      syncFilm();
    }
  });
  on(video, "volumechange", () => {
    sound.innerHTML = icon(video.muted ? "muted" : "sound", 17);
    sound.title = video.muted ? "开启声音 (M)" : "静音 (M)";
    sound.setAttribute(
      "aria-label",
      video.muted ? "开启首页声音" : "关闭首页声音",
    );
  });
  // Use the current frame for the margins. A resize never reloads the film.
  const poster = $(".harborScreen img", root);
  const glow = $(".filmGlow", root).getContext("2d");
  const paintMargins = () => {
    if (!glow) return;
    const frame = video.readyState >= 2 ? video : poster;
    if (frame === poster && !poster.naturalWidth) return;
    glow.drawImage(frame, 0, 0, 45, 80);
  };
  on(poster, "load", paintMargins);
  on(video, "loadeddata", paintMargins);
  on(video, "seeked", paintMargins);
  on(video, "timeupdate", paintMargins);
  paintMargins();
  showMotion();
  for (const type of ["pause", "play"]) on(video, type, showMotion);
  const canvas = $(".filmCanvas");
  const info = $(".heroInfo");
  // Give the film's closing slogan room while leaving both product links active.
  on(video, "timeupdate", () => {
    info.classList.toggle(
      "filmSignature",
      video.currentTime >= cover.signatureAt,
    );
  });
  function cleanView(enabled) {
    root.classList.toggle("cleanView", enabled);
    info.inert = nav.inert = enabled;
    canvas.setAttribute(
      "aria-label",
      enabled ? "恢复首页界面" : "隐藏界面，沉浸观看",
    );
    if (enabled) {
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
      canvas.focus({ preventScroll: true });
      manualPause = false;
      syncFilm();
    }
  }
  on(canvas, "click", () => {
    if (links.hidden) cleanView(!root.classList.contains("cleanView"));
  });
  on($(".viewFilm"), "click", () => {
    toggle(false);
    cleanView(true);
  });
  on(document, "keydown", (ev) => {
    if (dialog.open || !links.hidden || ev.metaKey || ev.ctrlKey || ev.altKey)
      return;
    if (
      window.scrollY < 64 &&
      !ev.repeat &&
      !ev.target.closest("input,textarea,select,a,button:not(.filmCanvas)")
    ) {
      if (ev.code === "Space") {
        ev.preventDefault();
        motion.click();
      } else if (ev.key.toLowerCase() === "m") sound.click();
    }
    if (ev.key === "Escape" && root.classList.contains("cleanView"))
      cleanView(false);
  });
  on(video, "playing", () => video.classList.add("playing"));
  on(video, "error", () => {
    video.classList.remove("playing");
    info.classList.remove("filmSignature");
    motion.hidden = sound.hidden = true;
    cleanView(false);
    $(".viewFilm").hidden = canvas.hidden = true;
  });
  on(motion, "click", () => {
    manualPause = !video.paused;
    syncFilm();
  });
  on(document, "visibilitychange", syncFilm);
  const modalWatch = new MutationObserver(syncFilm);
  modalWatch.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  const chips = all(".floatNav button");
  const interactive = $("#themes"),
    bespoke = $("#custom");
  const mode = () => [
    innerWidth <= 760 ? "phone" : innerWidth < 1000 ? "tablet" : "wide",
    innerWidth > innerHeight,
    innerHeight <= 540,
  ].join("-");
  let frame = 0, layout = mode(), active = "top";
  function progress() {
    frame = 0;
    const onHero = window.scrollY <= 10;
    if (visible !== onHero) {
      visible = onHero;
      syncFilm();
    }
    if (window.scrollY > 10 && root.classList.contains("cleanView"))
      cleanView(false);
    nav.classList.toggle("compact", window.scrollY > 10);
    const probe = innerHeight * 0.4;
    active =
      $("#contact").getBoundingClientRect().top <= probe ||
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? "contact"
        : bespoke.getBoundingClientRect().top <= probe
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
  on(window, "resize", () => {
    // Keep a selected gallery in view when rotation changes the grid.
    // A browser toolbar changing height must not trigger a jump.
    const next = mode();
    if (next !== layout && active !== "top") {
      const target = $("#" + active);
      requestAnimationFrame(() => {
        if (root.isConnected) target.scrollIntoView({ behavior: "instant" });
      });
    }
    layout = next;
    schedule();
  });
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
    state.custom ?? 0,
    (i) => (state.custom = i),
    on,
    behavior,
  );
  on(root, "click", (ev) => {
    const b = ev.target.closest("button");
    if (b === menu) return;
    if (ev.target.closest(".brandLockup")) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const jump = b?.dataset.jump;
    if (jump) {
      toggle(false);
      if (jump !== "top") {
        visible = false;
        syncFilm();
      }
      if (jump === "top") window.scrollTo({ top: 0, behavior });
      else $("#" + jump).scrollIntoView({ behavior });
    }
    if (ev.target.closest("a")) state.restore = true;
  });
  if (section === "contact")
    $("#contact").scrollIntoView({ behavior: "instant", block: "start" });
  else if (section === "themes" || section === "custom")
    $("#" + section).scrollIntoView({ behavior: "instant" });
  else if (section !== "top" && state.restore)
    window.scrollTo({ top: state.y || 0, behavior: "instant" });
  state.restore = false;
  progress();
  return () => {
    state.y = window.scrollY;
    state.restore = true;
    cancelAnimationFrame(frame);
    abort.abort();

    modalWatch.disconnect();
    video.pause();
    video.removeAttribute("src");
    video.load();
    body.classList.remove("showcaseOpen");
  };
}

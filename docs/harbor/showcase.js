import { $, all, app, dialog, esc as e, icon, modal, brand } from "./ui.js";
import { isFitting } from "./fitting.js";

const two = (n) => String(n).padStart(2, "0");
const duration = (n) => two(Math.floor(n / 60)) + ":" + two(Math.floor(n) % 60);
const count = (n) => `<sup>${two(n)}</sup>`;
const arrows = (label) => `<div class="reelArrows">
 <button type="button" aria-label="上一个${label}" data-shift="-1">${icon("back", 17)}</button>
 <button type="button" aria-label="下一个${label}" data-shift="1">${icon("arrow", 17)}</button></div>`;

export function showcase({
  entries,
  cases,
  grid,
  imageFor,
  onApply,
  onHarbor,
  state,
  preview,
}) {
  const fit = entries.find(isFitting);
  const films = fit?.variants.filter((v) => v.sampleSeconds) || [];
  const harbor = entries.find(
    (t) => t.multiScene && t.variants.some((v) => v.labels[1] === "雾港邂逅"),
  );
  const movie = (v) => `./display/showreel/${fit.release}/${v.id}.mp4`;
  const still = (v) => {
    const picture = fit.pictures?.find(
      (p) => p.group === 1 && p.label === v.labels[1],
    );
    return picture ? `./display/art/${fit.release}/${picture.index}.jpg` : imageFor(fit);
  };
  const hero = {
    src: "./assets/harbor/port.mp4",
    poster: "./assets/harbor/port.jpg",
    seconds: 15,
  };
  const harborLink = harbor
    ? `<button class="harborLink" data-harbor>出演雾港 ${icon("arrow", 16)}</button>`
    : "";
  const locations = [...new Set(films.map((v) => v.labels[2]))];
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduced ? "instant" : "smooth";
  const abort = new AbortController();
  const on = (el, type, fn) =>
    el.addEventListener(type, fn, { signal: abort.signal });
  const jumpList = `<button data-jump="themes">互动主题</button>${films.length ? '<button data-jump="films">样片</button>' : ""}<button data-jump="examples">作品</button><a href="#/works">展厅</a><a href="#/cooperate?product=hall">合作联系</a>`;
  const shelf = (key, name) => {
    const rows = cases.filter((c) => c.line === key);
    return `<section class="reelSection caseShelf"><div class="reelHeading"><h2>${name}${count(rows.length)}</h2>${arrows(name)}</div>
     <div class="reelTrack" aria-label="${name}">${rows
       .map(
         (c) => `<article>
        <button class="caseFrame" data-play="${e(c.video)}" aria-label="播放${e(c.title)}"><img loading="lazy" src="${e(c.poster)}" alt=""><span>${icon("play", 11)} 00:08</span></button>
        <a href="#/category/${e(c.id)}"><strong>${e(c.title)}</strong>${icon("arrow", 16)}</a><small>${e(c.scene)}</small>
     </article>`,
       )
       .join("")}</div></section>`;
  };
  body.classList.add("showcaseOpen");
  app.innerHTML = `<div class="directory cinema">
  <div class="harborIntro">
  <section class="cinemaHero">
   <div class="harborScreen">
    <img src="${hero.poster}" alt="" fetchpriority="high">
    <video muted playsinline webkit-playsinline loop preload="none" aria-hidden="true" poster="${hero.poster}"></video>
   </div>
   <header class="cinemaNav">${brand}<div class="wideNav">${jumpList}<a href="#/mine">我的</a></div>
   <span class="cityMark"><i></i>SHENZHEN　深圳</span>
   <button class="filmMenu" aria-label="打开导航" aria-expanded="false" aria-controls="filmNav">${icon("menu", 21)}</button>
   <div id="filmNav" hidden>${jumpList}<a href="#/mine">我的</a></div>
   </header>
   <div class="heroInfo"><div>
    <div class="reelTag">GUANGDANG　/　FOG HARBOR</div>
    <h1>雾港<em>邂逅</em></h1>
    <p><span>动漫节</span><span>双人故事</span><span>角色自选</span></p>
   </div><div class="heroActions">
     <button class="heroWatch" data-film="-1"><i>${icon("play", 12)}</i>观看场景 ${duration(hero.seconds)}</button>
     ${harborLink || '<button data-jump="themes" class="harborLink">选择主题 ↓</button>'}
   </div></div>
   <div class="heroBase"><button data-jump="themes">探索主题 <i>↓</i></button><button class="filmMotion" aria-label="播放动态封面"></button></div>
   <div class="harborChapter" aria-hidden="true"><div><small>01　/　THE STORY</small><b>汽笛响起，<br>你们在<em>雾港</em>擦肩而过。</b></div>
    <div><small>02　/　YOUR ROLE</small><b>回头的那一刻，<br>故事的主角是<em>你</em>。</b></div>
   </div>
  </section>
  </div>
  <section id="themes" class="reelSection themeGallery">
   <div class="reelHeading"><h2>互动主题${count(entries.length)}</h2>${arrows("主题")}</div>
   <div class="themeIndex">${entries.map((t, i) => `<button data-pick="${i}">${e(t.entry)}</button>`).join("")}</div>
   <div class="themeWindow">${grid}</div>
   <div class="themeProgress"><span></span></div>
   <div class="themeSelection"><small aria-live="polite"></small><a class="filmPrimary"></a></div>
   <p class="reelHint">${preview ? "照片仅在你的设备上预览，体验版不生成影片。" : "选好内容后上传本人正脸照，在「我的」查看进度。"}</p>
  </section>
  <div class="genreBand" aria-hidden="true"><div>${entries
    .map((t) => `<span>${e(t.entry)}</span>`)
    .join("")
    .repeat(5)}</div></div>
  ${
    films.length
      ? `<section class="reelSection filmGallery" id="films">
   <div class="reelTag">02　/　BULLET TIME</div>
   <div class="reelHeading"><h2>子弹时间${count(films.length)}</h2>${arrows("样片")}</div>
   <div class="filmTabs" aria-label="样片场地">${["全部", ...locations].map((x, i) => `<button data-location="${i}">${e(x)}</button>`).join("")}</div>
   <div class="reelTrack" aria-label="子弹时间样片"></div>
   <div class="filmCaption" aria-live="polite"></div>
  </section>`
      : ""
  }
  <div id="examples"><div class="reelTag">${films.length ? "03" : "02"}　/　SELECTED WORKS</div>
  ${shelf("hall", "互动创意示例")}${shelf("bespoke", "定制影像")}</div>
  <footer class="cinemaFoot"><span>咣当 AI 影像馆</span><a href="#/cooperate?product=hall">合作咨询 ${icon("arrow", 16)}</a><button data-jump="top">回到顶部 ↑</button></footer>
 </div>`;
  const root = $(".cinema"),
    video = $(".cinemaHero video"),
    motion = $(".filmMotion");
  const menu = $(".filmMenu"),
    links = $("#filmNav");
  const toggle = (open) => {
    links.hidden = !open;
    menu.setAttribute("aria-expanded", String(open));
  };
  on(document, "keydown", (ev) => {
    if (ev.key === "Escape") toggle(false);
  });
  on(document, "pointerdown", (ev) => {
    if (!ev.target.closest(".cinemaNav")) toggle(false);
  });
  const showMotion = () => {
    motion.innerHTML = video.paused
      ? icon("play", 14)
      : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2V14M11 2V14" stroke="currentColor" stroke-width="3"/></svg>';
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
      video.src = hero.src;
    }
    video.play().catch(showMotion);
  }
  showMotion();
  for (const type of ["pause", "play"]) on(video, type, showMotion);
  on(video, "playing", () => video.classList.add("playing"));
  on(video, "error", () => {
    video.classList.remove("playing");
    motion.hidden = true;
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
  on(dialog, "close", syncFilm);
  const modalWatch = new MutationObserver(syncFilm);
  modalWatch.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  function watch(i) {
    const v = films[i];
    modal(
      `<div class="cinemaPlayer"><video src="${e(v ? movie(v) : hero.src)}" controls playsinline webkit-playsinline autoplay></video>${v ? `<div><span><strong>${e(v.labels[0])}</strong><small>${e(v.labels[2])} · ${e(v.labels[1])}</small></span><button class="filmPrimary" data-apply="${i}">用这套 ${icon("arrow", 16)}</button></div>` : `<div><span><strong>雾港邂逅</strong><small>场景图预览 · 15 秒</small></span>${harborLink}</div>`}</div>`,
    );
  }
  const gallery = $(".filmGallery"),
    track = $(".filmGallery .reelTrack");
  let chosen = -1;
  const center = (row, index, instant = false) => {
    const tile = row.children[index];
    if (!tile) return;
    row.scrollTo({
      left:
        tile.getBoundingClientRect().left -
        row.getBoundingClientRect().left +
        row.scrollLeft -
        (row.clientWidth - tile.clientWidth) / 2,
      behavior: instant ? "instant" : behavior,
    });
  };
  function mark(i) {
    if (chosen === i) return;
    chosen = i;
    const v = films[i];
    const tiles = all("button", track);
    tiles.forEach((t) => t.classList.toggle("inFocus", +t.dataset.film === i));
    const pos = tiles.findIndex((t) => +t.dataset.film === i);
    $(".filmCaption").innerHTML =
      `<span><small>${two(pos + 1)} / ${two(tiles.length)}　·　${e(v.labels[2])}</small><strong>${e(v.labels[0])} · ${e(v.labels[1])}</strong></span><button class="filmPrimary" data-apply="${i}">用这套 ${icon("arrow", 16)}</button>`;
    $(".filmGallery .reelArrows").hidden = tiles.length <= 1;
  }
  function filter(location, start) {
    const place = locations[location - 1];
    state.location = location;
    all("[data-location]").forEach((b) =>
      b.setAttribute("aria-pressed", String(+b.dataset.location === location)),
    );
    const ids = films
      .map((v, i) => i)
      .filter((i) => !place || films[i].labels[2] === place);
    track.innerHTML = ids
      .map(
        (i) =>
          `<button data-film="${i}" aria-label="播放${e(films[i].labels.join("、"))}"><img loading="lazy" src="${e(still(films[i]))}" alt=""><span>${icon("play", 17)} ${duration(films[i].sampleSeconds)}</span></button>`,
      )
      .join("");
    chosen = -1;
    const pos = Math.max(0, ids.indexOf(start));
    mark(ids[pos]);
    center(track, pos, true);
  }
  if (gallery) {
    filter(locations[state.location - 1] ? state.location : 0, state.film ?? 0);
    on(track, "scroll", () => {
      const box = track.getBoundingClientRect();
      const dist = (t) =>
        Math.abs(
          t.getBoundingClientRect().left +
            t.clientWidth / 2 -
            box.left -
            box.width / 2,
        );
      const nearest = all("button", track).reduce((a, b) =>
        dist(a) < dist(b) ? a : b,
      );
      mark(+nearest.dataset.film);
    });
  }
  const intro = $(".harborIntro"),
    stage = $(".cinemaHero");
  let frame = 0;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function progress() {
    frame = 0;
    const bounds = intro.getBoundingClientRect();
    const p =
      reduced || bounds.height <= stage.clientHeight
        ? 0
        : clamp(-bounds.top / Math.max(1, bounds.height - stage.clientHeight));
    const crop = clamp((p - 0.1) / 0.72);
    stage.style.setProperty("--crop", crop * crop * (3 - 2 * crop));
    stage.style.setProperty("--fade", 1 - clamp(p * 3.6));
    stage.style.setProperty("--reveal", clamp((p - 0.61) / 0.27));
    stage.classList.toggle("shrunk", p > 0.29);
    body.classList.toggle("belowHero", bounds.bottom < 60);
    $(".genreBand div").style.transform =
      `translate3d(${-Math.max(0, scrollY) * 0.085}px,0,0)`;
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(progress);
  };
  on(window, "scroll", schedule);
  on(window, "resize", schedule);
  const themes = $(".themeGallery .grid"),
    tiles = all(".entryCard", themes);
  const tabs = all("[data-pick]", root);
  // A narrow view of the other end keeps the first and last themes connected.
  if (tiles.length > 1) {
    for (const [edge, index] of [
      ["left", tiles.length - 1],
      ["right", 0],
    ]) {
      const peek = document.createElement("button");
      peek.className = "themePeek " + edge;
      peek.dataset.pick = index;
      peek.setAttribute("aria-label", "切换至" + entries[index].entry);
      peek.append($("img", tiles[index]).cloneNode());
      themes.parentElement.append(peek);
    }
  }
  function markTheme(i) {
    state.theme = i;
    tiles.forEach((tile, j) => tile.classList.toggle("currentTheme", j === i));
    tabs.forEach((tab, j) => tab.setAttribute("aria-pressed", String(i === j)));
    const entry = entries[i];
    $(".themeProgress span").style.cssText =
      `width:${100 / tiles.length}%;transform:translateX(${100 * i}%)`;
    $(".themeSelection small").textContent =
      two(i + 1) +
      " / " +
      two(tiles.length) +
      (tiles.length > 1 ? "　左右切换主题" : "");
    const link = $(".themeSelection a");
    link.href = tiles[i].href;
    link.innerHTML = `体验${e(entry.entry)} ${icon("arrow", 16)}`;
    const parent = tabs[i].parentElement;
    parent.scrollLeft =
      tabs[i].offsetLeft - (parent.clientWidth - tabs[i].offsetWidth) / 2;
  }
  function selectTheme(i, instant = false) {
    markTheme(i);
    center(themes, i, instant);
  }
  function syncEdges() {
    if (tiles.length < 2) return;
    $(".themePeek.left").hidden = themes.scrollLeft > 1;
    $(".themePeek.right").hidden =
      themes.scrollWidth - themes.scrollLeft - themes.clientWidth > 1;
  }
  syncEdges();
  selectTheme(tiles[state.theme] ? state.theme : 0, true);
  on(themes, "scroll", () => {
    syncEdges();
    const box = themes.getBoundingClientRect();
    const dist = (t) =>
      Math.abs(
        t.getBoundingClientRect().left +
          t.clientWidth / 2 -
          box.left -
          box.width / 2,
      );
    const i = tiles.indexOf(
      tiles.reduce((a, b) => (dist(a) < dist(b) ? a : b)),
    );
    if (state.theme !== i) markTheme(i);
  });
  on(window, "resize", () => {
    center(themes, state.theme, true);
    syncEdges();
  });
  function clicks(ev) {
    const button = ev.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if (button === menu) toggle(links.hidden);
    if (data.harbor !== undefined && harbor) {
      dialog.close();
      state.restore = true;
      onHarbor(harbor);
    }
    if (data.pick !== undefined) selectTheme(Number(data.pick));
    if (data.jump) {
      toggle(false);
      if (data.jump === "top") window.scrollTo({ top: 0, behavior });
      else $("#" + data.jump).scrollIntoView({ behavior });
    }
    if (data.location) filter(+data.location);
    if (data.film) watch(+data.film);
    if (data.apply) {
      const film = films[+data.apply];
      if (!film) return;
      dialog.close();
      onApply(fit, film);
    }
    if (data.shift) {
      if (button.closest("#themes")) {
        selectTheme(
          (state.theme + Number(data.shift) + entries.length) % entries.length,
        );
        return;
      }
      const row = $(".reelTrack", button.closest("section"));
      if (row.children.length < 2) return;
      if (row === track) {
        const tiles = all("button", row),
          idx = tiles.findIndex((t) => +t.dataset.film === chosen);
        center(row, (idx + tiles.length + Number(data.shift)) % tiles.length);
      } else {
        const delta = +data.shift;
        const max = row.scrollWidth - row.clientWidth;
        row.scrollTo({
          left:
            delta > 0 && row.scrollLeft >= max - 1
              ? 0
              : delta < 0 && row.scrollLeft < 1
                ? max
                : row.scrollLeft +
                  delta *
                    (row.children[1].offsetLeft - row.children[0].offsetLeft),
          behavior,
        });
      }
    }
  }
  on(root, "click", clicks);
  on(dialog, "click", clicks);
  if (state.restore)
    window.scrollTo({ top: state.y || 0, behavior: "instant" });
  state.restore = false;
  progress();
  on(root, "click", (ev) => {
    if (ev.target.closest(".entryCard, .themeSelection a"))
      state.restore = true;
  });
  return () => {
    state.y = window.scrollY;
    state.film = chosen;
    cancelAnimationFrame(frame);
    abort.abort();
    observer.disconnect();
    modalWatch.disconnect();
    video.pause();
    video.removeAttribute("src");
    video.load();
    body.classList.remove("showcaseOpen", "belowHero");
  };
}

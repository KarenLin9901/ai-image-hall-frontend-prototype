import { $, all, app, head, icon, modal, dialog, brand, toast } from "./ui.js";

const narrow = matchMedia("(max-width: 760px)");
const demo = new URLSearchParams(location.search).get("mobile") === "1";
export const onPhone = () => demo || narrow.matches;
export const fitListener = (fn) => {
  if (!demo) narrow.addEventListener("change", fn);
};
let releaseFeed;
let channel = "all";
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const navs = [
  ["works", "film", "展厅"],
  ["experience", "camera", "体验"],
  ["cooperate", "mail", "咨询"],
  ["mine", "person", "我的"],
];
export function resetPhone(route) {
  releaseFeed?.();
  releaseFeed = null;
  document.body.classList.toggle("phone", route !== "admin" && onPhone());
  document.body.classList.remove("immersive", "keyboard");
  document.body.dataset.page = route;
}
export function phoneHeader(route) {
  const current =
    {
      category: "works",
      hall: "works",
      bespoke: "works",
      samples: "works",
      make: "experience",
      job: "mine",
      products: "works",
    }[route] ||
    route ||
    "works";
  head.innerHTML = `<div class="phoneHead">${brand}<div><a href="#/hall">互动影像馆</a><a href="#/bespoke">定制影像馆</a></div></div>
 <nav aria-label="手机导航" class="dock">${navs.map(([p, i, label]) => `<a href="#/${p}" ${current === p ? 'aria-current="page"' : ""}>${icon(i, 23)}<span>${label}</span></a>`).join("")}</nav>`;
}
export async function shareCase(c) {
  const url = location.origin + location.pathname + "#/category/" + c.id;
  if (navigator.share) {
    try {
      await navigator.share({ title: c.title, url });
      return true;
    } catch (err) {
      if (err.name === "AbortError") return true;
    }
  }
  return false;
}
export function phoneTheater({
  cases,
  byId,
  short,
  boot,
  available,
  href,
  fav,
  share,
  query,
  initial,
  remember,
}) {
  document.body.classList.add("immersive");
  const initialCase = byId(query.get("case")) || cases[initial] || cases[0];
  if (query.has("group"))
    channel = ["hall", "bespoke"].includes(query.get("group"))
      ? query.get("group")
      : "all";
  if (channel !== "all" && initialCase.line !== channel) channel = "all";
  let active,
    observer,
    shown = [],
    seq = 0,
    drawerOpen = false;
  const selector = `<div class="feedTools"><a class="miniLogo" href="#/works" aria-label="咣当首页"><img src="./assets/images/brand/guangdang-logo.png" alt=""></a><div class="channels">${[
    ["all", "精选"],
    ["hall", "互动"],
    ["bespoke", "定制"],
  ]
    .map(([k, label]) => `<button data-channel="${k}">${label}</button>`)
    .join(
      "",
    )}</div><button class="browse" aria-label="案例目录">${icon("grid", 21)}</button></div>`;
  app.innerHTML =
    selector + '<div class="vertical" aria-label="案例展厅"></div>';
  const reel = $(".vertical");
  function writeCase(c) {
    const i = cases.indexOf(c);
    remember(i);
    const url = "#/works?case=" + c.id + "&group=" + channel;
    history.replaceState(null, "", url);
    query.set("case", c.id);
    query.set("group", channel);
  }
  function stop() {
    if (!active) return;
    const v = $("video", active);
    v.pause();
    v.removeAttribute("src");
    v.load();
    active = null;
  }
  function resume() {
    if (!active || document.hidden || drawerOpen || paused) return;
    const v = $("video", active);
    const ticket = ++seq;
    v.muted = true;
    v.play().catch(() => {
      if (ticket === seq && v.isConnected && v === $("video", active || reel))
        v.closest("article").classList.add("paused");
    });
  }
  function activate(el) {
    if (active === el || !el?.isConnected) return;
    ++seq;
    stop();
    active = el;
    const c = byId(el.dataset.id);
    writeCase(c);
    const v = $("video", el);
    v.src = c.video;
    v.muted = true;
    v.onplaying = () => {
      if (el !== active || drawerOpen || document.hidden || paused) {
        v.pause();
        return;
      }
      el.classList.remove("paused");
      $(".tapVideo", el).setAttribute("aria-label", "暂停示例");
    };
    v.onpause = () => {
      el.classList.add("paused");
      $(".tapVideo", el).setAttribute("aria-label", "播放示例");
    };
    v.onerror = () => {
      if (el === active && v.hasAttribute("src")) el.classList.add("paused");
    };
    el.classList.toggle("paused", paused);
    resume();
  }
  function render(first) {
    observer?.disconnect();
    ++seq;
    stop();
    shown = cases.filter((c) => channel === "all" || channel === c.line);
    all("[data-channel]").forEach((el) =>
      el.setAttribute("aria-pressed", el.dataset.channel === channel),
    );
    reel.innerHTML = shown
      .map(
        (
          c,
          i,
        ) => `<article data-id="${c.id}" class="clip" aria-label="${c.title}">
  <img class="clipPoster" src="${c.poster}" alt="">
  <video playsinline webkit-playsinline loop muted preload="none" poster="${c.poster}" aria-hidden="true"></video>
  <button class="tapVideo" aria-label="暂停示例">${icon("play", 32)}</button>
  <div class="clipText">
  <div class="social">${fav(c)}${share(c)}</div>
  <a class="clipTag" href="#/${c.line}">${c.hasExperience ? "互动" : "定制"}影像馆 ${icon("next", 13)} <span>${short[cases.indexOf(c)]}</span></a>
  <h1>${c.title}</h1>
  <p>${c.intro}</p>
  <div class="clipButtons"><a class="btn primary" href="#/${href(c)}">${available(c) ? "体验这个主题" : c.hasExperience ? "咨询同类活动" : "咨询影片定制"} ${icon("arrow", 18)}</a><a class="btn glass" href="#/category/${c.id}">方案详情</a></div>
  <div class="filmnote"><span>创意示例 · 画面参考</span><span>${i + 1} / ${shown.length}　${i + 1 === shown.length ? "已到最后" : "上滑切换 ↑"}</span></div>
  </div></article>`,
      )
      .join("");
    const items = all("article", reel);
    const selected = items[Math.max(shown.indexOf(first), 0)];
    reel.scrollTop = selected.offsetTop;
    activate(selected);
    observer = new IntersectionObserver(
      (entries) => {
        for (const ent of entries)
          if (ent.intersectionRatio >= 0.6 && ent.target.isConnected)
            activate(ent.target);
      },
      { root: reel, threshold: 0.6 },
    );
    items.forEach((el) => observer.observe(el));
  }
  function jump(n) {
    const target = reel.children[n];
    if (target) {
      reel.scrollTo({ top: target.offsetTop, behavior: "instant" });
      activate(target);
    }
  }
  function key(ev) {
    if (dialog.open) return;
    if (["ArrowDown", "ArrowUp"].includes(ev.key)) {
      ev.preventDefault();
      jump(
        [...reel.children].indexOf(active) + (ev.key === "ArrowDown" ? 1 : -1),
      );
    }
  }
  function visibility() {
    if (document.hidden) {
      ++seq;
      active && $("video", active).pause();
    } else resume();
  }
  function closeTray() {
    drawerOpen = false;
    resume();
  }
  render(initialCase);
  window.addEventListener("keydown", key);
  document.addEventListener("visibilitychange", visibility);
  all("[data-channel]").forEach(
    (b) =>
      (b.onclick = () => {
        channel = b.dataset.channel;
        render();
      }),
  );
  reel.onclick = (ev) => {
    const button = ev.target.closest(".tapVideo");
    if (!button) return;
    activate(button.closest("article"));
    const v = $("video", active);
    if (v.paused) {
      paused = false;
      if (v.error) v.load();
      resume();
    } else {
      paused = true;
      v.pause();
    }
  };
  $(".browse").onclick = () => {
    ++seq;
    drawerOpen = true;
    $("video", active)?.pause();
    modal(
      `<section class="caseDrawer"><h2>案例目录</h2><div class="sheetLinks"><a href="#/hall">互动影像馆 ↗</a><a href="#/bespoke">定制影像馆 ↗</a>${boot.sampleList.length ? '<a href="#/works?view=published">正式样片 ↗</a>' : ""}</div><div class="drawerGrid">${cases.map((c, i) => `<button class="${active.dataset.id === c.id ? "marked" : ""}" data-jump="${i}"><img src="${c.poster}" alt=""><span>${short[i]}</span></button>`).join("")}</div></section>`,
    );
    dialog.addEventListener("close", closeTray, { once: true });
    all("[data-jump]", dialog).forEach(
      (b) =>
        (b.onclick = () => {
          const c = cases[+b.dataset.jump];
          if (!shown.includes(c)) {
            channel = "all";
            render(c);
          } else jump(shown.indexOf(c));
          dialog.close();
        }),
    );
  };
  releaseFeed = () => {
    ++seq;
    observer.disconnect();
    stop();
    window.removeEventListener("keydown", key);
    document.removeEventListener("visibilitychange", visibility);
    dialog.removeEventListener("close", closeTray);
  };
}

function keyboard() {
  const open =
    onPhone() &&
    document.activeElement?.matches(
      "textarea,input:not([type=file],[type=checkbox])",
    ) &&
    (!window.visualViewport ||
      window.visualViewport.height < innerHeight - 100 ||
      (navigator.maxTouchPoints > 0 &&
        !document.activeElement.closest(".portraitFlow")));
  document.body.classList.toggle("keyboard", !!open);
}
window.visualViewport?.addEventListener("resize", keyboard);
document.addEventListener("focusin", keyboard);
document.addEventListener("focusout", () => requestAnimationFrame(keyboard));

export function enableMovieShare(jid) {
  const anchor = $("a[download]", app);
  if (!navigator.share || !navigator.canShare || !anchor) return;
  const button = document.createElement("button");
  button.className = "btn full";
  button.style.marginTop = "10px";
  button.textContent = "通过系统分享视频";
  anchor.after(button);
  let file;
  button.onclick = async () => {
    button.disabled = true;
    try {
      if (!file) {
        button.textContent = "正在准备视频…";
        const res = await fetch("./api/media/" + jid + "/film");
        const bytes = Number(res.headers.get("content-length"));
        if (!res.ok || !bytes || bytes > 60 * 1024 * 1024) {
          await res.body?.cancel();
          throw Error();
        }
        file = new File([await res.blob()], jid + ".mp4", {
          type: "video/mp4",
        });
      }
      if (!button.isConnected) return;
      if (!navigator.canShare({ files: [file] })) throw Error();
      if (navigator.userActivation && !navigator.userActivation.isActive) {
        toast("视频已准备好，请再次点击分享");
        return;
      }
      await navigator.share({ files: [file] });
    } catch (err) {
      if (err.name !== "AbortError")
        toast("请先下载视频，再通过系统相册或文件分享");
    } finally {
      button.textContent = "通过系统分享视频";
      button.disabled = false;
    }
  };
}

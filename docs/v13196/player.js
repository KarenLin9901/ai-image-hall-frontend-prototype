import { $, icon, esc as e, dialog, modal } from "./ui.js";
import { heart, remember } from "./nav.js";
const clock = (n) =>
  Number.isFinite(n)
    ? Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0")
    : "0:00";
const pause =
  '<svg width="18" height="18" viewBox="0 0 16 16" fill="none"><path d="M5 2V14M11 2V14" stroke="currentColor" stroke-width="3"/></svg>';
let cleanup;
export function playSample(row, { apply, back } = {}) {
  if (!row?.video) return;
  if (row.sampleId)
    row = {
      ...row,
      id: row.sampleId,
      title: row.title + " · " + row.sampleTitle,
      href: row.sampleHref,
    };
  cleanup?.();
  document.querySelectorAll("video").forEach((v) => v.pause());
  const action = apply || row.href;
  modal(`<div class="samplePlayer">
 <video src="${e(row.video)}" playsinline webkit-playsinline preload="auto" aria-label="${e(row.title)}"></video>
 <div class="sampleCaption">${e(row.title)}</div>
 <button class="playAgain" hidden></button>
 <div class="sampleTools">
 <label class="scrub"><span>0:00</span><input type="range" aria-label="播放进度" min="0" max="1" value="0" step="0.05"><span>0:00</span></label>
 <button class="sampleToggle" aria-label="播放"></button><button class="sampleSound" aria-label="静音"></button>
 <button class="sampleExpand" aria-label="全屏播放">${icon("expand")}</button>
 ${row.id ? heart(row.id) : ""}
 ${back ? '<button class="toList">列表</button>' : ""}
 ${action ? `<button class="filmPrimary">${apply ? "用这套" : "立即体验"} ${icon("arrow", 15)}</button>` : ""}
 </div></div>`);
  const root = $(".samplePlayer", dialog),
    v = $("video", root),
    toggle = $(".sampleToggle", root),
    sound = $(".sampleSound", root),
    expand = $(".sampleExpand", root),
    seek = $("input", root),
    again = $(".playAgain", root);
  let timer,
    drag = false,
    started = false;
  const show = (yes = true) => {
    clearTimeout(timer);
    dialog.classList.toggle("filmOnly", !yes);
    if (yes && !v.paused && !v.ended && !drag && !v.error)
      timer = setTimeout(() => show(false), 2650);
  };
  const sync = () => {
    toggle.innerHTML = v.ended
      ? icon("refresh")
      : v.paused
        ? icon("play")
        : pause;
    toggle.ariaLabel = v.ended ? "重播" : v.paused ? "播放" : "暂停";
    sound.ariaLabel = v.muted ? "开启声音" : "静音";
    sound.innerHTML = icon(v.muted ? "muted" : "sound");
    again.hidden = !v.paused && !v.error;
    again.innerHTML = v.error
      ? "加载失败，点击重试"
      : v.ended
        ? icon("refresh") + " 重播"
        : icon("play", 25);
    again.ariaLabel = v.error ? "重试" : v.ended ? "重播" : "继续播放";
    show();
  };
  function resume() {
    if (v.error) v.load();
    v.play().catch(sync);
  }
  toggle.onclick = () => (v.paused ? resume() : v.pause());
  again.onclick = resume;
  sound.onclick = () => {
    v.muted = !v.muted;
  };
  expand.hidden = !v.requestFullscreen && !v.webkitEnterFullscreen;
  expand.onclick = async () => {
    v.controls = true;
    try {
      if (v.requestFullscreen) await v.requestFullscreen();
      else v.webkitEnterFullscreen();
    } catch {
      v.controls = false;
    }
  };
  v.onfullscreenchange = () => (v.controls = document.fullscreenElement === v);
  v.addEventListener("webkitendfullscreen", () => (v.controls = false));
  v.onclick = (ev) => {
    if (!v.controls)
      ev.pointerType === "mouse" || v.paused
        ? toggle.click()
        : show(dialog.classList.contains("filmOnly"));
  };
  root.onpointermove = (ev) => {
    if (ev.pointerType === "mouse") show();
  };
  v.ontimeupdate = v.ondurationchange = () => {
    seek.max = v.duration || 1;
    if (!drag) seek.value = v.currentTime;
    seek.previousElementSibling.textContent = clock(v.currentTime);
    seek.nextElementSibling.textContent = clock(Math.round(v.duration));
    seek.style.setProperty("--pct", (100 * seek.value) / seek.max + "%");
  };
  seek.onpointerdown = () => {
    drag = true;
    show();
  };
  seek.onpointerup =
    seek.onpointercancel =
    seek.onchange =
      () => {
        drag = false;
        show();
      };
  seek.oninput = () => {
    v.currentTime = +seek.value;
    show();
  };
  const keys = (ev) => {
    if (v.controls || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    show();
    if (
      ev.key === "Tab" ||
      (ev.code === "Space" &&
        ev.target.closest("button:focus-visible:not(.close)"))
    )
      return;
    if (ev.code === "Space" || ev.code === "KeyK") {
      ev.preventDefault();
      if (!ev.repeat) toggle.click();
    }
    if (ev.code === "KeyM") sound.click();
    if (["ArrowLeft", "ArrowRight"].includes(ev.key) && v.duration) {
      ev.preventDefault();
      v.currentTime += ev.key === "ArrowLeft" ? -5 : 5;
    }
  };
  for (const event of ["play", "pause", "ended", "volumechange", "error"])
    v.addEventListener(event, sync);
  v.onplaying = () => {
    if (row.id && !started) remember(row.id);
    started = true;
    sync();
  };
  const leave = () => {
    if (document.hidden) v.pause();
  };
  const stop = () => {
    clearTimeout(timer);
    dialog.removeEventListener("keydown", keys);
    dialog.removeEventListener("close", stop);
    document.removeEventListener("visibilitychange", leave);
    for (const event of ["play", "pause", "ended", "volumechange", "error"])
      v.removeEventListener(event, sync);
    v.onplaying = v.ontimeupdate = v.ondurationchange = null;
    v.pause();
    v.removeAttribute("src");
    v.load();
    dialog.classList.remove("filmOnly");
    cleanup = null;
  };
  cleanup = stop;
  dialog.addEventListener("keydown", keys);
  document.addEventListener("visibilitychange", leave);
  dialog.addEventListener("close", stop, { once: true });
  if (back)
    $(".toList", root).onclick = () => {
      stop();
      back();
    };
  if (action)
    $(".filmPrimary", root).onclick = () => {
      stop();
      dialog.close();
      if (apply) apply();
      else location.hash = row.href;
    };
  sync();
  resume();
}

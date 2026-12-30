const paths = {
  home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  expand: "M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  prev: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  person: "M5 20v-1a7 6 0 0 1 14 0v1M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  heart: "M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z",
  share: "M9 8V4h11v11h-4M20 4 9 15M6 8H4v12h12v-2",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  play: "M7 4 20 12 7 20Z",
  close: "m6 6 12 12M18 6 6 18",
  camera:
    "M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  film: "M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10",
  plus: "M4 12h16M12 4v16",
  ok: "m4 12 5 5 11-11",
  refresh: "M20 10A8 8 0 1 0 19 16M20 4v6h-6",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  menu: "M4 6h16M4 12h16M4 18h16",
  edit: "m4 16 12-12 4 4-12 12-5 1zm9-9 4 4",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};
export const icon = (n, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${n === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
export const $ = (q, p = document) => p.querySelector(q),
  all = (q, p = document) => [...p.querySelectorAll(q)];
export const app = $("#app"),
  head = $("#header"),
  dialog = $("#dialog");
export const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const date = (v) =>
  new Date(v * 1000).toLocaleString("zh-CN", {
    hour12: false,
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export const states = {
  received: "待联系",
  contacted: "已联系",
  making: "制作中",
  closed: "已关闭",
  verify: "待本人认证",
  queued: "排队中",
  running: "处理中",
  remote: "生成中",
  failed: "制作未完成",
  unknown: "确认中",
  done: "可取片",
};
export const badge = (s) => `<span class="status ${s}">${states[s]}</span>`;
export const opts = (list, sel) =>
  list
    .map((x) => {
      const [v, k] = Array.isArray(x) ? x : [x, x];
      return `<option value="${esc(v)}" ${String(sel) === String(v) ? "selected" : ""}>${esc(k)}</option>`;
    })
    .join("");
export const brand = `<a class="brand" href="#/experience?section=top"><img src="../v13196/assets/images/brand/guangdang-logo.png" alt="咣当"><strong>让真实故事成为影像</strong></a>`;
let timer;
export function toast(s) {
  clearTimeout(timer);
  const el = $("#toast");
  el.textContent = s;
  el.hidden = false;
  timer = setTimeout(() => (el.hidden = true), 3300);
}
export const service = !!document.querySelector('meta[name="studio-mode"][content="service"]');
export const coverUrl = t => service ? `/api/cover/${t.release}` : `../v13196/display/cover/${t.release}.jpg`;
export const artUrl = (t, index) => service ? `/api/art/${t.release}/${index}` : `../v13196/display/art/${t.release}/${index}.jpg`;
export const sampleUrl = (t, key) => service ? `/api/showreel/${t.release}/${key}` : `../v13196/display/showreel/${t.release}/${key}.mp4`;

export async function api(path, data) {
  if (!service && (path !== "start" || data !== undefined)) throw Error("仅供前台体验");
  const form = data instanceof FormData;
  const r = await fetch(service ? "/api/" + path : "./display/start.json",
    data === undefined ? {cache:"no-store"} : {
      method: "POST",
      headers: {"X-Studio":"1", ...(form ? {} : {"Content-Type":"application/json"})},
      body: form ? data : JSON.stringify(data)
    });
  const b = await r.json().catch(() => ({ detail: "暂时无法完成操作，请稍后再试。" }));
  if (!r.ok)
    throw Object.assign(
      new Error(typeof b.detail === "string" ? b.detail : "请核对输入"),
      { status: r.status },
    );
  return b;
}
export function modal(html) {
  dialog.innerHTML =
    `<button class="round close" aria-label="关闭">${icon("close")}</button>` +
    html;
  $(".close", dialog).onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
}
dialog.onclose = () => {
  if (!dialog.open) dialog.innerHTML = "";
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
export function play(src) {
  modal(`<video autoplay controls playsinline src="${esc(src)}"></video>`);
}
export async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    toast("已复制");
  } catch {
    prompt("请复制以下内容", s);
  }
}
export const go = (path) => {
  location.hash = "#/" + path;
};
export function busy(el, fn) {
  if (el.disabled) return;
  el.disabled = true;
  return Promise.resolve()
    .then(fn)
    .catch((e) => {
      if (!e.status) return toast("连接中断，请检查网络后重试。");
      if (e.status === 409 && el.id === "deleteOrder") return toast("影片正在制作中，暂时无法删除。");
      toast(e.status >= 500 ? "暂时无法完成操作，请稍后再试。" : e.message);
    })
    .finally(() => (el.disabled = false));
}
export const formValues = (f) => Object.fromEntries(new FormData(f));
export const back = (path, title) =>
  `<a class="back" href="#/${path}">${icon("back", 16)}${title}</a>`;
export const dataList = (obj) =>
  `<dl>${Object.entries(obj)
    .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
    .join("")}</dl>`;
export const historyList = (h) =>
  `<ol class="history">${h.map((e) => `<li><b>${states[e.state]}</b><small>${date(e.stamp)}</small>${e.note ? `<p>${esc(e.note)}</p>` : ""}</li>`).join("")}</ol>`;
export const nonce = () => {
  // Some mobile browsers only expose randomUUID on HTTPS.
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return Array.from(
    globalThis.crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
};

// Static contact sheets are display art only. A published operator photo takes precedence.
export function choiceArt(catalog, t, group, label, fallback, draft = false) {
  const row = t.pictures?.find((p) => p.group === group && p.label === label);
  if (row) {
    const src = artUrl(t, row.index);
    const fabric = group === 0 && t.theme === "brand"
      ? ` style="--fabric:url('${src}')"` : "";
    return `<span${fabric} class="choiceArt${row.portrait ? " leftPortrait" : ""}"><img alt="" src="${src}"></span>`;
  }
  const c = catalog.cases.find((c) => c.id === t.theme);
  const tile = c?.tileAliases?.[label] ?? label;
  const pos = c?.tiles?.indexOf(tile) ?? -1;
  const image = c?.optionImages?.[label] ?? fallback;
  if (pos < 0)
    return `<span class="choiceArt"><img alt="" src="${esc(image)}"></span>`;
  const width = c.id === "event" ? 3 : 4,
    height = c.id === "brand" ? 2 : 4;
  return `<span class="choiceArt sheetArt ${c.id === "brand" ? "tallArt" : ""}"><img alt="" src="../v13196/assets/choices/${c.id}.jpg" style="--tileY:${((Math.floor(pos / width) + 0.5) * 100) / height}%;width:${width * 100}%;height:${height * 100}%;left:-${(pos % width) * 100}%;top:-${Math.floor(pos / width) * 100}%"></span>`;
}

// A step change replaces the choices. Keep their heading below the pinned navigation.
export function revealChoices() {
  const catalog = $(".fitCatalog");
  const tabs = $(".fitTabs");
  const offset = $("#header").offsetHeight +
    (getComputedStyle(tabs).position === "sticky" ? tabs.offsetHeight : 0);
  const top = catalog.getBoundingClientRect().top;
  if (top < offset || top > innerHeight - 140)
    window.scrollBy({top: top - offset - 6, behavior: "instant"});
}

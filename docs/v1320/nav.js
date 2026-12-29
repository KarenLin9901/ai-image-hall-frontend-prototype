import { icon, brand, all, $, esc as e, toast } from "./ui.js";
export const slogan = "咣当，让真实故事成为影像。";
export const sections = [
  ["top", "首页"],
  ["themes", "AI影像馆"],
  ["custom", "AI高定影像"],
];
export function header(home = false) {
  const jump = (menu = false) =>
    sections
      .map(([id, title]) => {
        const name = menu && id !== "top" ? title + "样片" : title;
        return home
          ? `<button data-jump="${id}">${name}</button>`
          : `<a href="#/experience?section=${id}">${name}</a>`;
      })
      .join("");
  return `<div class="cinemaNav${home ? "" : " innerNav"}">
 <div class="brandLockup">${brand}</div>
 ${
   home
     ? `<nav class="floatNav" aria-label="首页板块">${jump()}</nav>
 <div class="coverTools">
 <button class="filmSound" aria-label="开启首页声音">${icon("muted", 17)}</button>
 <button class="filmMotion" aria-label="播放动态封面"></button>
 <button class="viewFilm" aria-label="沉浸观看">${icon("expand", 17)}</button></div>`
     : `<nav class="sectionLinks" aria-label="产品导航">${jump()}</nav>`
 }
 <button class="filmMenu" aria-label="打开导航" aria-expanded="false" aria-controls="filmNav">${icon("menu", 22)}</button>
 <nav id="filmNav" aria-label="完整导航" hidden>${jump(true)}
 <a href="#/hall">AI影像馆介绍</a><a href="#/bespoke">AI高定影像介绍</a>
 <a href="#/capabilities">能力展示</a><button data-contact>合作咨询</button><a href="#/mine">我的</a>
 </nav></div>`;
}
export function toggle(open = false) {
  const links = $("#filmNav"),
    menu = $(".filmMenu");
  if (!links) return;
  links.hidden = !open;
  menu.innerHTML = icon(open ? "close" : "menu", 22);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
}
document.addEventListener("click", (ev) => {
  const menu = $(".filmMenu");
  if (!menu) return;
  if (menu.contains(ev.target)) toggle($("#filmNav").hidden);
  else if (!$("#filmNav").hidden) toggle();
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && $("#filmNav:not([hidden])")) {
    toggle();
    $(".filmMenu").focus();
  }
});
document.addEventListener("focusin", (ev) => {
  if (!ev.target.closest(".cinemaNav") && $("#filmNav:not([hidden])")) toggle();
});
export function stored(key) {
  try {
    let ids = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
export function remember(id) {
  try {
    localStorage.gd_recent = JSON.stringify(
      [id, ...stored("gd_recent").filter((v) => v !== id)].slice(0, 12),
    );
  } catch {}
}
export function heart(id) {
  const active = stored("gd_fav").includes(id);
  return `<button class="saveFilm" data-fav="${e(id)}" aria-label="${active ? "取消收藏" : "收藏样片"}" aria-pressed="${active}">${icon("heart", 19)}</button>`;
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-fav]");
  if (!b) return;
  const id = b.dataset.fav,
    ids = new Set(stored("gd_fav"));
  ids.has(id) ? ids.delete(id) : ids.add(id);
  try {
    localStorage.gd_fav = JSON.stringify([...ids]);
  } catch {
    return toast("当前浏览器无法保存收藏");
  }
  all("[data-fav]")
    .filter((n) => n.dataset.fav === id)
    .forEach((n) => {
      n.setAttribute("aria-pressed", String(ids.has(id)));
      n.setAttribute("aria-label", ids.has(id) ? "取消收藏" : "收藏样片");
    });
  window.dispatchEvent(new Event("librarychange"));
});

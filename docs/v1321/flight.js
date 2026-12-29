import {
  app,
  back,
  esc as e,
  go,
  icon,
  all,
  $,
  dialog,
  modal,
  toast,
} from "./ui.js";

const title = (t) => t.title.split(" · ").pop();
const roleName = (s) => s.replace(/^出演/, "");
const sparkle =
  '<svg aria-hidden="true" viewBox="0 0 30 22" width="31" height="22" fill="currentColor"><path d="M11 0Q12 10 22 11Q12 12 11 22Q10 12 0 11Q10 10 11 0M24 0Q24 5 29 5Q24 6 24 10Q23 6 19 5Q23 5 24 0"/></svg>';
const bar = (href, label) =>
  `<nav class="storyNav">${back(href, label)}<a href="#/mine">${icon("film", 16)}我的收藏</a></nav>`;
const eyebrow = (name) => `<div class="crest">${sparkle}${e(name)}</div>`;
const artUrl = (t, p) => "../v13196/display/art/" + t.release + "/" + p.index + ".jpg";

const lines = {
  flight17: "飞越草坪，抢在玻璃球落地前接住它。",
  feather4: "轻轻一挑魔杖，白羽毛从桌面升到眼前。",
  race4: "贴地加速，抢在对手前伸手夺球。",
};

export function flightPicker(t, draft, save, scenes, mode) {
  const rank = ["flight17", "feather4", "race4"];
  const list = [...scenes].sort(
    (a, b) => rank.indexOf(a.id) - rank.indexOf(b.id),
  );
  const rehearsal = mode === "rehearsal",
    closed = mode === "closed";
  const route = "make/" + t.id;
  const hero = t.variants.find((v) => v.id === "male") || t.variants[0];
  let selected = draft.variant;
  const tabs = list
    .map(
      (
        row,
      ) => `<a href="#/make/${row.id}" ${t.id === row.id ? 'aria-current="page"' : ""}>
    <img src="../v13196/display/cover/${row.release}.jpg" alt=""><span>${e(title(row))}</span>${t.id === row.id ? "<i>" + icon("ok", 14) + "</i>" : ""}</a>`,
    )
    .join("");
  app.innerHTML = `<section class="story school">
    ${bar("world/film", "影视世界")}
    <header>${eyebrow("哈利·波特的魔法世界")}<h1>选择经典场景</h1></header>
    <div class="schoolGrid">
      <section class="flightScene">
        <div class="screen"><video poster="../v13196/display/cover/${t.release}.jpg" aria-label="${e(title(t))}样片" playsinline preload="metadata" src="../v13196/display/showreel/${t.release}/${hero.id}.mp4"></video>
        <button class="watch" aria-label="播放样片">${icon("play", 22)}</button></div>
        <div class="synopsis"><h2>${e(title(t))}<small>样片 · 35 秒</small></h2><p>${e(lines[t.id] || t.intro)}</p></div>
      </section>
      <section class="storyChoices">
        <div class="academyScenes" aria-label="选择故事">${tabs}</div>
        ${closed ? "" : `<div class="flightRoles" role="group" aria-label="选择主角"><h2>选择主角</h2>${t.variants.map((v) => `<button data-role="${e(v.id)}" aria-pressed="${selected === v.id}">${e(v.labels[0])}${icon("ok", 16)}</button>`).join("")}</div>`}
        <div class="storyAction">
          <p>${rehearsal ? "真人制作暂未开放。你可以选好角色，在本机预览照片。" : closed ? "现在可以观看样片，影片制作暂未开放。" : "用一张正脸照，出演前后两幕。"}</p>
          ${closed ? "" : `<button class="storyCTA" id="nextPhoto">${rehearsal ? "选择照片预览" : "上传照片"} ${icon("arrow", 19)}</button>`}
        </div>
      </section>
    </div>
  </section>`;
  const movie = $(".screen video"),
    play = $(".watch");
  const reset = () => {
    movie.controls = false;
    play.hidden = false;
  };
  play.onclick = async () => {
    play.hidden = true;
    movie.controls = true;
    try {
      await movie.play();
    } catch {
      reset();
      toast("样片暂时无法播放，请稍后再试");
    }
  };
  movie.onended = reset;
  if (closed) return;
  const next = $("#nextPhoto");
  const update = () => {
    all("[data-role]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.role === selected)),
    );
    next.disabled = !t.variants.some((v) => v.id === selected);
  };
  all("[data-role]").forEach(
    (b) =>
      (b.onclick = () => {
        selected = b.dataset.role;
        save({ ...draft, variant: selected, selectedMode: mode });
        update();
      }),
  );
  next.onclick = () => {
    save({ ...draft, variant: selected, selectedMode: mode });
    go(route + "?step=photo");
  };
  update();
}

// Resolve the ordered scene IDs against the current role every time.
export function itinerary(t, draft, save, fallback) {
  const roles = [...new Set(t.variants.map((v) => v.labels[0]))];
  const names = [...new Set(t.variants.map((v) => v.labels[1]))];
  let role = roles.includes(draft.role)
    ? draft.role
    : roles.length === 1
      ? roles[0]
      : "";
  const chosen = [...new Set(draft.scenes || [])]
    .filter((n) => names.includes(n))
    .slice(0, 3);
  const url = (g, n) => {
    const pic = t.pictures?.find((p) => p.group === g && p.label === n);
    return e(pic ? artUrl(t, pic) : fallback);
  };
  const can = (r, n) =>
    t.variants.find((v) => v.labels[0] === r && v.labels[1] === n);
  const options = (n) =>
    roles.filter((r) => [...chosen, n].every((s) => can(r, s)));
  const nav = t.festival
    ? bar("make/" + t.id, "切换世界")
    : bar("experience", "全部体验");
  app.innerHTML = `<section class="story journey">
    ${nav}
    <header>${eyebrow(t.theme === "event" ? "场景组合" : t.title)}<h1>编排你的冒险</h1></header>
    <div class="tripGrid">
      <section class="stops">
        <div class="heading"><h2>选 2–3 个场景</h2><button id="seeScene">${icon("expand", 15)} 看大图</button></div>
        <div class="destinations">${names.map((n, i) => `<button type="button" data-choice="${i}" aria-pressed="false"><img src="${url(1, n)}" alt=""><span>${e(n)}</span><b class="rank"></b></button>`).join("")}</div>
      </section>
      <section class="cast">
        <h2>选择角色</h2>
        <div class="castGrid" role="group" aria-label="选择角色">${roles.map((r, i) => `<button data-cast="${i}" aria-pressed="false"><span class="portraitCrop"><img src="${url(0, r)}" alt=""></span><span>${e(roleName(r))}</span><i>${icon("ok", 14)}</i></button>`).join("")}</div>
      </section>
      <section class="sequence">
        <div class="heading"><h2>播放顺序 <small id="duration"></small></h2><button id="clearScenes">清空</button></div>
        <div id="playlist" aria-live="polite"></div>
        <div class="storyAction">
         <p>${t.preview ? "你的照片将与角色图同框。" : "用一张照片出演全部场景。"}${!draft.code ? "需活动体验码。" : ""}</p>
         <button class="storyCTA" id="nextPhoto" disabled></button>
        </div>
      </section>
    </div>
  </section>`;
  const next = $("#nextPhoto"),
    order = $("#playlist");
  function paint() {
    all("[data-cast]").forEach((b, i) =>
      b.setAttribute("aria-pressed", String(role === roles[i])),
    );
    all("[data-choice]").forEach((b, i) => {
      const n = names[i],
        rank = chosen.indexOf(n);
      b.setAttribute("aria-pressed", String(rank >= 0));
      $(".rank", b).textContent = rank >= 0 ? rank + 1 : "+";
      b.setAttribute(
        "aria-label",
        rank >= 0 ? n + "，第" + (rank + 1) + "场，点击移除" : "添加" + n,
      );
    });
    $("#clearScenes").disabled = !chosen.length;
    order.innerHTML = Array.from({ length: 3 }, (_, i) => {
      const s = chosen[i];
      return `<div class="stop ${s ? "" : "vacant"}"><b>0${i + 1}</b><span>${s ? e(s) : i === 2 ? "可选" : "待选择"}</span>
      ${s ? `<button data-move="${i}" ${!i ? "disabled" : ""} aria-label="将${e(s)}提前">${icon("back", 17)}</button><button data-drop="${i}" aria-label="移除${e(s)}">${icon("close", 16)}</button>` : ""}</div>`;
    }).join("");
    all("[data-move]").forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.move);
          if (!i) return;
          [chosen[i], chosen[i - 1]] = [chosen[i - 1], chosen[i]];
          paint();
          $('button[data-choice="' + names.indexOf(chosen[i - 1]) + '"]').focus(
            { preventScroll: true },
          );
        }),
    );
    all("[data-drop]").forEach(
      (b) => (b.onclick = () => toggle(chosen[Number(b.dataset.drop)])),
    );
    const ids = role ? chosen.map((n) => can(role, n)?.id) : [];
    next.disabled = ids.length < 2 || ids.some((id) => !id);
    $("#duration").textContent =
      chosen.length >= 2
        ? "约 " + Math.round(15 * chosen.length + t.bookendSeconds) + " 秒"
        : "";
    const action =
      chosen.length < 2
        ? chosen.length
          ? "再选 1 个场景"
          : "至少选 2 个场景"
        : !role
          ? "请选择角色"
          : "上传照片";
    next.innerHTML = action + (next.disabled ? "" : " " + icon("arrow", 18));
    save({ ...draft, role, scenes: [...chosen], variants: ids });
  }
  function toggle(n) {
    if (chosen.includes(n)) chosen.splice(chosen.indexOf(n), 1);
    else if (chosen.length === 3)
      return toast("最多选 3 个场景，先移除一个再换");
    else if (role ? !can(role, n) : !options(n).length)
      return toast("这个场景与当前组合不匹配，请换一个");
    else chosen.push(n);
    paint();
  }
  all("[data-cast]").forEach(
    (b, i) =>
      (b.onclick = () => {
        const r = roles[i];
        if (chosen.some((n) => !can(r, n)))
          return toast("这个角色无法出演已选场景，请先调整场景");
        role = r;
        paint();
      }),
  );
  all("[data-choice]").forEach((b, i) => (b.onclick = () => toggle(names[i])));
  $("#clearScenes").onclick = () => {
    chosen.length = 0;
    paint();
  };
  $("#seeScene").onclick = () => {
    let i = 0;
    modal(
      `<section class="sceneLightbox"><img alt=""><div class="heading"><button id="optPrev" aria-label="上一张">${icon("prev")}</button><h3></h3><button id="optNext" aria-label="下一张">${icon("next")}</button></div><button id="choosePhoto" class="storyCTA"></button></section>`,
    );
    function frame() {
      $(".sceneLightbox img").src = url(1, names[i]);
      $(".sceneLightbox h3").textContent =
        names[i] + "　" + (i + 1) + "/" + names.length;
      $("#choosePhoto").textContent = chosen.includes(names[i])
        ? "移除这一场"
        : "加入这一场";
    }
    $("#optPrev").onclick = () => {
      i = (i + names.length - 1) % names.length;
      frame();
    };
    $("#optNext").onclick = () => {
      i = (i + 1) % names.length;
      frame();
    };
    $("#choosePhoto").onclick = () => {
      dialog.close();
      toggle(names[i]);
    };
    frame();
  };
  next.onclick = () => go("make/" + t.id + "?step=photo");
  paint();
}

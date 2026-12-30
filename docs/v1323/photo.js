import {
  $,
  all,
  app,
  esc as e,
  icon,
  back,
  go,
  api, service, nonce,
} from "./ui.js";


const guide = `<svg viewBox="0 0 196 194" class="faceGuide" aria-hidden="true" fill="none">
<defs><linearGradient id="bronze" x2="0" y2="1"><stop stop-color="#f4cf84" stop-opacity=".55"/><stop offset="1" stop-color="#cea16c" stop-opacity="0"/></linearGradient></defs>
<path d="M17 42V24Q17 13 28 13H51M145 13H168Q179 13 179 24V42M17 146V164Q17 175 28 175H51M145 175H168Q179 175 179 164V146" stroke="#ffe3ab" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="98" cy="80" rx="53" ry="64" stroke="#ffda8366" stroke-dasharray="3 5"/>
<path d="M27 181Q29 151 59 145L77 137L79 118Q59 101 60 67Q60 31 98 31Q136 31 136 67Q137 101 117 118L119 137L137 145Q167 151 169 181" fill="url(#bronze)" stroke="#ffda83aa"/>
<path d="M62 69Q89 67 107 46Q113 61 135 70M74 83Q81 79 88 83M108 83Q115 79 122 83M90 106Q98 110 106 106" stroke="#ffe2a4" stroke-width="2" stroke-linecap="round"/>
<path d="M25 94H171" stroke="#ffe2a4" opacity=".25"/></svg>`;

// Both the selection CTA and the photo route must use the selected recipe,
// never the presence of a sample or a different recipe on the same template.
export function canGenerate(boot, variant) {
  return !!(service && variant?.id && variant.engine && variant.engine !== "preview"
    && boot.ready?.[variant.engine] === true);
}

export function nextAction(boot, variant, href, previewAction = "查看场景") {
  const open = canGenerate(boot, variant);
  const action = open ? "选择照片" : previewAction;
  const status = $("#fitStatus");
  $(".pickNav .nextStep").textContent = action;
  if (!open) {
    if (!status.querySelector("button")) status.textContent = "";
    const notice = document.createElement("span");
    notice.className = "previewStatus";
    notice.textContent = "仅供预览";
    status.append(notice);
  }
  const button = $("#nextPhoto");
  button.innerHTML = action + " " + icon("arrow",16);
  button.onclick = () => go(href);
}

function review(labels, choiceLink) {
  return `<div class="pickReview"><span class="reviewLabels">${e(labels.join(" · "))}</span><a href="#/${choiceLink}">修改</a></div>`;
}

function previewOnly({choiceLink, fitting, labels, reference, sample, note}) {
  app.innerHTML = `<div class="wrap page portraitFlow previewOnly">
    <div class="pickNav">${back(choiceLink, fitting ? "返回搭配" : "返回选择")}<small>01 选择内容　/　<b>02 ${fitting ? "查看搭配" : "查看场景"}</b></small></div>
    <section id="make">
      <div class="photoHead">
        <h1 id="photoTitle">${fitting ? "红毯之夜" : e(labels[1])}</h1>
        ${review(fitting ? labels : labels.filter((_, i) => i !== 1), choiceLink)}
      </div>
      <div class="photoZone">
        <div class="selectedArt">${reference}</div>
        ${note ? `<p class="sceneNote">${e(note)}</p>` : ""}
      </div>
      <div class="photoActions">
        <div class="previewLinks">
          ${sample ? `<button type="button" data-play="${e(sample)}">${icon("play",14)} 看样片</button>` : ""}
          <a href="#/experience?section=themes">浏览其他主题 ${icon("arrow",16)}</a>
        </div>
        <div class="submitArea"><button id="generate" class="btn primary full" type="button" disabled>${icon("lock",18)} 视频生成暂未开放</button></div>
      </div>
    </section>
  </div>`;
  return () => {};
}

export function photoStep({
  t,
  chosen,
  reference,
  labels,
  choiceLink,
  initialCode,
  key,
  prior,
  boot,
  sample,
  note: sceneNote,
  fitting,
  remember,
  clear,
}) {
  if (!canGenerate(boot, chosen)) {
    return previewOnly({choiceLink, fitting, labels, reference, sample, note:sceneNote});
  }
  const engine = chosen.engine;
  const intro = `提交后，照片将发送至${boot.names[engine]}制作影片。本站保留照片 ${boot.days} 天。${engine==="ark"?"制作前需完成本人认证。":""}`;
  const permission = "我确认使用本人照片，并同意上传至上述平台制作本次影片。删除本站记录不会删除平台保留的副本。";
  const submitText = engine==="ark" ? "提交并认证" : "确认生成";
  const guideText = "单人正脸，光线明亮，无遮挡";
  app.innerHTML = `<div class="wrap page portraitFlow">
  <div class="pickNav">${back(choiceLink, fitting ? "返回搭配" : "返回选择")}<small>01 选择内容　/　<b>02 选择照片</b></small></div>
  <form id="make">
   <div class="photoHead"><h1 id="photoTitle">选择一张正脸照</h1>${review(labels, choiceLink)}${intro ? '<p class="flightNotice">' + e(intro) + "</p>" : ""}</div>
   <div class="photoZone">
    <div class="photoFrames">
     <label class="drop">
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" aria-label="从相册选择照片">
      <img hidden alt="本次照片预览">
      <div class="emptyPhoto">${guide}<strong class="dropHint">点击或拖入照片</strong><strong>${guideText}</strong><small>JPG、PNG、WebP · 10 MB 以内</small></div>
      <b class="cardTag">本人照片</b>
     </label>
     <div class="photoReference">${reference}<b class="cardTag">${t.flight?"所选场景":"所选画面"}</b></div>
    </div>
    <div class="photoTools">
     <label for="pickPhoto" class="album">${icon("grid", 19)} <span id="albumText">从相册选择</span></label>
     <label class="takePhoto">${icon("camera", 21)} 拍照<input type="file" name="camera" capture="user" accept="image/*" aria-label="拍照"></label>
     <button type="button" id="removePortrait" hidden>移除</button>
    </div>
    <p class="inputError" role="alert" hidden></p>
   </div>
   <div class="photoActions">
    <label class="codeField">活动体验码<input name="code" required maxlength="60" placeholder="请输入主办方提供的体验码" autocomplete="off"></label>
    <label class="check"><input name="agree" type="checkbox" required><span>${permission}</span></label>
    <div class="submitArea"><button id="generate" class="btn primary full" type="submit" disabled>${submitText} ${icon("arrow", 18)}</button></div>
   </div>
  </form>
 </div>`;
  const f = $("#make"),
    photo = f.elements.photo,
    im = $(".drop img", f),
    send = $("#generate"),
    note = $(".inputError", f),
    remove = $("#removePortrait"),
    agree = f.elements.agree,
    code = f.elements.code;
  photo.id = "pickPhoto";
  $(".album", f).setAttribute("role", "button");
  $(".album", f).tabIndex = 0;
  $(".album", f).onkeydown = (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      photo.click();
    }
  };
  const caption = send.innerHTML;
  let url,
    picked,
    revision = 0,
    busy = false,
    active = true;
  const warn = (message) => {
    note.textContent = message;
    note.hidden = false;
    note.scrollIntoView({ block: "nearest" });
  };
  const zone = $(".drop", f);
  const compact = matchMedia("(max-width: 760px), (pointer: coarse)");
  function albumLabel() {
    $("#albumText").textContent = picked
      ? "更换照片"
      : compact.matches ? "从相册选择" : "选择照片";
  }
  compact.addEventListener("change", albumLabel);
  zone.ondragover = (ev) => {
    ev.preventDefault();
    ev.dataTransfer.dropEffect = "copy";
    zone.classList.add("dragging");
  };
  zone.ondragleave = (ev) => {
    if (!zone.contains(ev.relatedTarget)) zone.classList.remove("dragging");
  };
  zone.ondrop = (ev) => {
    ev.preventDefault();
    zone.classList.remove("dragging");
    const files = ev.dataTransfer.files;
    if (files.length !== 1) return warn("请一次拖入一张照片。");
    previewPhoto(files[0]);
  };
  function sync() {
    f.classList.toggle("hasPhoto", !!picked);
    remove.hidden = !picked;
    send.disabled =
      busy ||
      !picked ||
      !agree?.checked ||
      !code.value.trim();
    $("#photoTitle").textContent = picked ? "确认照片" : "选择一张正脸照";
    remember({
      ...prior,
      file: picked,
      code: code?.value ?? initialCode,
      key,
    });
  }
  function release() {
    if (url) URL.revokeObjectURL(url);
    url = null;
    im.removeAttribute("src");
    im.hidden = true;
    picked = null;
    if (agree) agree.checked = false;
  }
  async function previewPhoto(file) {
    if (!file || busy) return;
    if (file !== prior.file) key = nonce();
    const turn = ++revision;
    release();
    note.hidden = true;
    sync();
    try {
      if (file.size > 10485760)
        throw Error("照片超过 10 MB，请换一张较小的照片。");
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
        throw Error("请选择 JPG、PNG 或 WebP 格式的照片。");
      url = URL.createObjectURL(file);
      im.src = url;
      await im.decode().catch(() => {
        throw Error("无法读取这张照片，请重新选择。");
      });
      if (!active || turn !== revision) return;
      if (
        Math.min(im.naturalWidth, im.naturalHeight) < 128 ||
        im.naturalWidth * im.naturalHeight > 32000000
      )
        throw Error("请使用短边至少 128 像素、总像素不超过 3200 万的照片。");
      picked = file;
      im.hidden = false;
    } catch (error) {
      if (!active || turn !== revision) return;
      release();
      warn(error.message);
    } finally {
      if (active && turn === revision) sync();
    }
  }
  all("input[type=file]", f).forEach(
    (input) =>
      (input.onchange = () => {
        const file = input.files[0];
        input.value = "";
        previewPhoto(file);
      }),
  );
  remove.onclick = () => {
    if (!busy) {
      ++revision;
      release();
      note.hidden = true;
      sync();
    }
  };
  if (code) {
    code.value = prior.code || initialCode || "";
    code.oninput = sync;
  }
  if (agree) agree.onchange = sync;
  if (prior?.file) previewPhoto(prior.file);
  else sync();

  f.onsubmit = async (ev) => {
    ev.preventDefault();
    if (busy || !picked || !agree?.checked) return;
    const data = {id:t.id, release:t.release, variant:chosen.id, consent:true,
      code: code.value.trim(), nonce:key,
      intent:"generate"};
    busy = true;
    sync();
    send.textContent = "正在提交…";
    note.hidden = true;
    const inputs = all("input,button", f).filter(input=>!input.disabled);
    inputs.forEach(input=>input.disabled = true);
    try {
      if (!prior.pendingUpload) await api("check",data);
      if (!active) return;
      const body = new FormData();
      body.set("data",JSON.stringify(data));
      body.set("photo",picked);
      prior.pendingUpload = true;
      const job = await api("films",body);
      if (!active) return;
      clear();
      go("job/"+job.id);
    } catch (err) {
      if (!active) return;
      if (err.status) prior.pendingUpload = false;
      warn(submissionMessage(err));
    } finally {
      if (active) {
        busy = false;
        inputs.forEach(input=>input.disabled=false);
        send.innerHTML=caption;
        sync();
      }
    }
  };
  return () => {
    compact.removeEventListener("change", albumLabel);
    active = false;
    ++revision;
    release();
  };
}

function submissionMessage({status, message}) {
  if (!status) return "连接中断，请先到「我的」查看制作进度，确认尚未提交后再试。";
  if (status === 403 && message.includes("体验码"))
    return "此体验码无法使用，请核对后重试，或联系活动主办方。";
  if (status === 409 && !message.includes("模板"))
    return "请先到「我的」查看制作进度，避免重复提交。";
  if (status === 404 || status === 409)
    return "场景已更新，请刷新页面后重新选择。";
  if (status === 403 || status === 503)
    return "视频生成暂时不可用，请稍后再试或联系活动主办方。";
  if (status === 429) return "操作过于频繁，请稍后再试。";
  if (status >= 500) return "暂时无法确认提交结果，请到「我的」查看制作进度。";
  return message;
}

export function productionStatus(r) {
  if (r.kind !== "film") return "";
  const labels = {
    queued: "排队中",
    running: r.preview ? "正在合成预览" : "正在生成",
    remote: "正在生成",
    verify: "等待本人认证",
    failed: "生成未完成",
    unknown: "等待平台确认",
    done: r.preview ? "预览片已完成" : "你的影片已完成",
  };
  const active = ["queued", "running", "remote"].includes(r.state);
  return `<div class="productionStatus ${active ? "processing" : ""}"><div class="productionGlyph">${icon(r.hasFilm ? "ok" : "film", 22)}</div>
 <div><b>${labels[r.state] || "制作进度"}</b><small>${r.preview ? "预览片 · 非 AI 生成" : "AI 影像制作"}</small></div>
 ${active ? '<div class="processingBar"></div>' : ""}</div>`;
}

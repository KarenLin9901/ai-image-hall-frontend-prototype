import { $, app, api, back, badge, busy, copy, date, esc, go, historyList, toast } from "./ui.js";

export async function orders(root) {
  root.innerHTML = `<section class="orderShelf"><h2>我的影片</h2>
    <form class="claimOrder"><input name="receipt" required maxlength="32" aria-label="私密查询码" placeholder="输入查询码找回影片" autocomplete="off" spellcheck="false"><button class="btn">找回</button></form>
    <div class="orderList">正在查询…</div><button class="logoutOrders">退出本机取片</button></section>`;
  const list = $(".orderList", root);
  const form = $("form",root);
  form.onsubmit = ev => {
    ev.preventDefault();
    busy($("button",form), async () => {
      const r = await api("claim",{receipt:form.elements.receipt.value.trim()});
      go("job/"+r.id);
    });
  };
  $(".logoutOrders",root).onclick = ev => {
    if (confirm("请先保存查询码。退出后需要凭码找回影片，是否继续？"))
      busy(ev.currentTarget,async () => {await api("leave",{}); location.reload()});
  };
  try {
    const rows = (await api("mine")).filter(row=>row.kind==="film");
    list.innerHTML = rows.map(r => `<a href="#/job/${r.id}"><span>${esc(r.title)}
      <small>${date(r.created)} · ${r.preview?"本机预览":"互动影片"}</small></span>${badge(r.state)}</a>`).join("") || "<p>还没有提交记录。</p>";
  } catch {
    list.textContent="无法获取影片记录，请刷新重试。";
  }
}

export function jobPage(id) {
  let left = false, timer, revision;
  const url = "job/"+id;
  app.innerHTML = '<div class="editorial">正在查询制作进度…</div>';
  async function draw() {
    let r;
    try {
      r = await api(url);
    } catch (error) {
      if (left) return;
      if (error.status===404) {
        app.innerHTML = `<div class="editorial">${back("mine","返回我的")}<h2>当前设备无法查看这条记录</h2><p>可在「我的」输入查询码找回。删除或到期后无法恢复。</p></div>`;
      } else {
        if (!revision) app.innerHTML = `<div class="editorial">${back("mine","返回我的")}<p>连接中断，正在重试…</p></div>`;
        timer=setTimeout(draw,5000);
      }
      return;
    }
    if (left) return;
    const waiting=["queued","running","remote"].includes(r.state);
    if (waiting) timer=setTimeout(draw,3000);
    if (revision===r.revision) return;
    revision=r.revision;
    const text={
      verify:"完成火山方舟本人认证后自动排队。如已返回但未通过，请重新认证。",
      unknown:"平台提交状态待核实，请保留查询码，不要重复提交。",
      failed:"本次制作需要人工处理，请保留查询码并联系活动主办方。",
      done:r.preview?"本机预览已就绪，未调用 AI 生成。":"影片已完成，可播放或下载。"
    };
    const message=waiting ? "进度会自动更新。可离开此页，稍后到「我的」取片。" : text[r.state];
    app.innerHTML=`<div class="editorial pickup">${back("mine","我的影片")}
    <div class="row">${badge(r.state)}<small>${id}</small></div><h1>${esc(r.title)}</h1>
    <p role="status">${esc(message)}${waiting && r.actsDone!=null ? " 已完成 "+r.actsDone+" / 2 幕。" : ""}</p>
    ${r.state==="verify"?'<button id="verify" class="btn primary">前往本人认证</button>':""}
    ${r.hasFilm?`<video controls playsinline preload="metadata" src="/api/media/${id}/film"></video><a class="btn primary" href="/api/media/${id}/film?download=1" download>下载${r.preview?"预览":"成片"}</a>`:""}
    <div class="orderShelf"><span>私密查询码 · 请勿转发</span>
    <button class="copyReceipt" aria-label="复制私密查询码">${r.receipt.match(/.{4}/g).join("-")}　复制</button>
    <small>持码可在其他设备查看，本站保留至 ${date(r.expires)}。</small></div>
    <details><summary>制作记录</summary>${historyList(r.history)}</details>
    ${["running","remote","unknown"].includes(r.state)?"":'<button id="deleteOrder">删除本站记录与文件</button>'}</div>`;
    $(".copyReceipt").onclick=()=>copy(r.receipt);
    if ($("#verify")) $("#verify").onclick=event=>busy(event.currentTarget, async()=>{
      const {url:target}=await api("verify/"+id,{});
      location.assign(target);
    });
    if ($("#deleteOrder")) $("#deleteOrder").onclick=event=>{
      if (confirm("删除本站记录、照片及影片后无法找回。已送至制作平台的任务不受影响。确认删除？"))
        busy(event.currentTarget,async()=>{await api(url+"/delete",{});go("mine")});
    };
  }
  draw();
  return ()=>{left=true;clearTimeout(timer)};
}

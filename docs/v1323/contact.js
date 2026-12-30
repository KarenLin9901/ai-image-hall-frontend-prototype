import "./light-form.js";
import { icon, esc as e, service, api, nonce } from "./ui.js";
import { slogan } from "./nav.js";

export function cooperationFooter(data, numbered = false, line = "hall") {
  const { email, phone, days } = data.contact;
  const number = phone?.replace(/[ ()-]/g, "");
  const dial = /^\+?\d{7,15}$/.test(number || "");
  return `<footer id="contact" class="collab" tabindex="-1" aria-labelledby="consultTitle">
 <div class="reelHeading">
   <div><div class="reelTag">${numbered ? "03　/　" : ""}CONTACT</div>
   <h2 id="consultTitle">合作咨询</h2></div>
 </div>
 <contact-light>
 <button type="button" aria-label="切换光环形态" title="轻触变形，左右拖动旋转">
 <canvas aria-hidden="true"></canvas>
 </button>
 </contact-light>
 <div class="contactBody">
 <form class="consultForm" data-direction="${e(data.directions.other)}">
   <div class="leadFields">
     <label>您的称呼<input required name="contact" autocomplete="name" maxlength="50" placeholder="怎么称呼您"></label>
     <label>联系方式<input required name="phone" minlength="3" maxlength="100" placeholder="手机、微信或邮箱"></label>
   </div>
   <label>意向产品<select name="product">${["hall","bespoke"].map(k =>
     `<option value="${k}" ${line===k?"selected":""}>${e(data[k].title)}</option>`).join("")}</select></label>
   <label>合作需求<textarea required rows="3" maxlength="2000" name="description" placeholder="简单说说想拍的内容、用途或活动时间"></textarea></label>
   ${service ? `<label class="leadConsent"><input required name="consent" type="checkbox">同意就本次合作联系我，留言保留 ${e(days)} 天。</label>` :
     '<small>请复制留言，通过邮件发送至下方商务邮箱。</small>'}
   <button class="btn primary" type="submit">${service?"提交留言":"复制留言"} ${icon(service?"arrow":"copy",17)}</button>
   <output role="status"></output>
 </form>
 <div class="contactLine"><span>商务邮箱</span><strong>${e(email)}</strong>
 <button type="button" class="copyMail" aria-label="复制邮箱">${icon("copy",17)} 复制</button></div>
 ${dial ? `<div class="contactLine"><span>咨询电话</span><a href="tel:${number}">${e(phone)}</a></div>` : ""}
 <p class="consultStatus" role="status"></p>
 </div>
 <div class="contactEnd"><span>${e(slogan)}</span><button class="toTop" data-top aria-label="回到顶部">${icon("arrow", 19)}</button></div>
 </footer>`;
}
export function bindContact(footer) {
  const body = footer.querySelector(".contactBody");
  footer.querySelector("[data-top]").onclick = () =>
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  const form = body.querySelector(".consultForm");
  const output = form.querySelector("output");
  const submit = form.querySelector("button");
  let key;
  form.oninput = () => { output.textContent = ""; key = undefined; };
  form.onsubmit = async ev => {
    ev.preventDefault();
    if (submit.disabled) return;
    const values = new FormData(form);
    const contact = values.get("contact").trim(), phone = values.get("phone").trim(),
      description = values.get("description").trim(), product = values.get("product");
    if (!contact || phone.length < 3 || !description) {
      output.textContent = "请填写称呼、有效联系方式和合作需求。";
      return;
    }
    const fields = Array.from(form.elements).filter(el => el !== output);
    fields.forEach(el => el.disabled = true);
    output.textContent = service ? "提交中…" : "";
    try {
      if (service) {
        key ||= nonce();
        await api("consult", {contact, phone, description, product,
          direction:form.dataset.direction, consent:values.has("consent"), nonce:key});
        key = undefined;
        form.reset();
        output.textContent = "留言已提交，我们会通过您留下的方式联系您。";
      } else {
        const text = [form.elements.product.selectedOptions[0].textContent,contact,phone,description].join("\n");
        try {
          await navigator.clipboard.writeText(text);
          output.textContent = "已复制，请粘贴到邮件中发送。";
        } catch {
          const box = document.createElement("textarea");
          box.value = text;
          box.readOnly = true;
          output.textContent = "请长按复制以下内容，粘贴到邮件中发送。";
          output.append(box);
          box.select();
        }
      }
    } catch (err) {
      output.textContent = err.status && err.status < 500 ? err.message : "暂时无法提交，请稍后再试，或通过下方邮箱联系我们。";
    } finally {
      fields.forEach(el => el.disabled = false);
    }
  };
  const status = body.querySelector(".consultStatus");
  const source = body.querySelector(".contactLine strong");
  body.querySelector(".copyMail").onclick = async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
    } catch {
      if (!body.isConnected) return;
      const selection = window.getSelection(),
        range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {}
      if (!copied) {
        status.textContent = "请长按或选中上方邮箱，手动复制。";
        return;
      }
      selection.removeAllRanges();
    }
    status.textContent = "邮箱已复制，可粘贴到邮件收件人栏。";
  };
}
function scrollBehavior() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";
}
export function scrollContact(footer, instant = false) {
  footer.focus({ preventScroll: true });
  footer.scrollIntoView({
    behavior: instant ? "instant" : scrollBehavior(),
    block: "start",
  });
}

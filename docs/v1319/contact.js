import "./light-form.js";
import { icon, esc as e } from "./ui.js";
import { slogan } from "./nav.js";

export function cooperationFooter(data, numbered = false) {
  const email = data.contact.email;
  const mailto =
    "mailto:" + email + "?subject=" + encodeURIComponent("咣当 · 商务合作咨询");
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
 <div class="contactLine"><span>商务邮箱</span><strong>${e(email)}</strong></div>
 <div class="contactBtns">
 <button class="copyMail sampleAction">${icon("copy", 17)}复制邮箱</button>
 <a class="writeMail filmPrimary" href="${e(mailto)}">${icon("mail", 18)}写邮件</a>
 </div>
 <p class="consultStatus" role="status"></p>
 </div>
 <div class="contactEnd"><span>${e(slogan)}</span><button class="toTop" data-top aria-label="回到顶部">${icon("arrow", 19)}</button></div>
 </footer>`;
}
export function bindContact(footer) {
  const body = footer.querySelector(".contactBody");
  footer.querySelector("[data-top]").onclick = () =>
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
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

const narrow = matchMedia("(max-width: 760px)");
const demo = new URLSearchParams(location.search).get("mobile") === "1";
export const onPhone = () => demo || narrow.matches;
export const fitListener = (fn) => {
  if (!demo) narrow.addEventListener("change", fn);
};
export function resetPhone(route) {
  document.body.classList.toggle("phone", route !== "admin" && onPhone());
  document.body.classList.remove("immersive", "keyboard");
  document.body.dataset.page = route;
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

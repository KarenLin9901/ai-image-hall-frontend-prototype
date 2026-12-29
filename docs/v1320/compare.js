const frames = document.querySelectorAll("iframe");
const presets = document.querySelectorAll("[data-route]");
const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const frame = target.querySelector("iframe");
    const scale = contentRect.width / Number(frame.width);
    frame.style.transform = `scale(${scale})`;
    target.style.height = `${Number(frame.height) * scale}px`;
  }
});
for (const frame of frames) observer.observe(frame.parentElement);
for (const button of presets) {
  button.onclick = () => {
    const url = "./#/" + button.dataset.route;
    for (const preset of presets)
      preset.setAttribute("aria-pressed", String(preset === button));
    for (const frame of frames) {
      // Reload even when the frame has moved within a route without changing its hash.
      const destination = new URL(url, location.href);
      if (frame.contentWindow.location.href === destination.href)
        frame.contentWindow.location.reload();
      else frame.contentWindow.location.replace(destination.href);
    }
    document.querySelector("header a").href = url;
  };
}

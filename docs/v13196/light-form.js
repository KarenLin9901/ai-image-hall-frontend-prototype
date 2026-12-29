// A projected ribbon with an animated twist. Its canvas is decorative; the
// enclosing native button provides the same shape change for keys and taps.
const { sin, cos, PI } = Math,
  TAU = 2 * PI;
const clamp = (v, max) => Math.max(-max, Math.min(max, v));
const steps = 176;
const samples = Array.from({ length: steps + 1 }, (_, i) => {
  const t = (TAU * i) / steps;
  return { t, ct: cos(t), st: sin(t) };
});
function mount(el) {
  const control = el.querySelector("button");
  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    el.hidden = true;
    return () => {};
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const on = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal });
  let width,
    height,
    scale,
    raf = 0,
    visible = false,
    last = 0,
    time = 0;
  let turn = 0,
    target = 0,
    tilt = 0,
    hoverX = 0,
    hoverY = 0,
    drag = null,
    moved = false;
  let pose = 0,
    morph = 0,
    pulse = 0;
  const dots = Array.from({ length: 95 }, (_, i) => [
    i * 2.39996,
    0.84 + (0.64 * ((i * 37) % 97)) / 97,
    ((i * 23) % 17) / 17,
  ]);
  const path = new Float32Array((steps + 1) * 3);
  function draw() {
    const phase = time * 0.42,
      spin = turn + phase * 0.42;
    const angle = 0.89 + tilt + 0.09 * sin(phase * 0.7) - 0.44 * morph;
    const ca = cos(angle),
      sa = sin(angle),
      cb = cos(spin),
      sb = sin(spin);
    const radius = Math.min(width * 0.324, height * 0.43) * (1 + 0.05 * pulse);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    // Fit the projected silhouette as the viewer rotates the ribbon.
    const roll = -0.21 + 0.1 * sin(phase),
      cr = cos(roll),
      sr = sin(roll);
    let fit = 1;
    for (const v of [-1, -0.5, 0, 0.5, 1]) {
      curve(v);
      for (let i = 0; i < path.length; i += 3) {
        const x = path[i],
          y = path[i + 1];
        fit = Math.max(
          fit,
          Math.abs(cr * x - sr * y) / (width * 0.455),
          Math.abs(sr * x + cr * y) / (height * 0.44),
        );
      }
    }
    ctx.scale(1 / fit, 1 / fit);
    ctx.rotate(roll);
    const grad = ctx.createLinearGradient(
      -radius,
      -radius * 0.2,
      radius,
      radius * 0.22,
    );
    grad.addColorStop(0, "#40bfff");
    grad.addColorStop(0.26, "#536bff");
    grad.addColorStop(0.52, "#9176ff");
    grad.addColorStop(0.82, "#c273ff");
    grad.addColorStop(1, "#ff76b9");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = grad;
    for (const [a, d, s] of dots) {
      const t = a + phase * (0.08 + s * 0.12) + turn * 0.2;
      ctx.globalAlpha = 0.16 + s * 0.43 + 0.14 * sin(t * 12 + phase * 3);
      ctx.beginPath();
      ctx.arc(
        radius * d * cos(t),
        radius * 0.6 * d * sin(t),
        0.34 + s * 0.66,
        0,
        TAU,
      );
      ctx.fill();
    }
    // Rotate about the vertical axis, tilt toward the camera, then project.
    function curve(v) {
      for (let i = 0; i <= steps; i++) {
        const { t, ct, st } = samples[i],
          k = t * 2 + phase + v * 0.69;
        const z =
          0.32 * sin(k) +
          0.16 * v * cos(t * 3 - phase) +
          morph * 0.25 * sin(t * 3 - phase * 0.5);
        const r =
          1 +
          0.16 * cos(k + 1.1) +
          0.2 * v * sin(t * 2 + phase * 0.65) +
          morph * 0.25 * cos(t * 3 + phase * 0.6);
        const x = r * (ct * cb - st * sb),
          y = r * (st * cb + ct * sb);
        const depth = y * sa + z * ca,
          f = radius / (1 - depth * 0.105);
        path[3 * i] = x * f;
        path[3 * i + 1] = (y * ca - z * sa) * f;
        path[3 * i + 2] = depth;
      }
    }
    function stroke(alpha, size, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(path[0], path[1]);
      for (let i = 3; i < path.length; i += 3) ctx.lineTo(path[i], path[i + 1]);
      ctx.stroke();
    }
    for (let j = -2; j <= 2; j++) {
      curve(j * 0.41);
      stroke(0.022, Math.max(12, radius * 0.19), grad);
      stroke(0.047, 6, grad);
    }
    const count = width < 450 ? 32 : 46;
    for (let j = 0; j <= count; j++) {
      const v = (2 * j) / count - 1;
      curve(v);
      stroke(0.3 + 0.16 * Math.abs(v) + 0.12 * pulse, 0.72, grad);
      if (j % 8 === 0 || j === count) stroke(0.52, 1, grad);
      if (j % 4 === 0) {
        ctx.fillStyle = "#d2ddff";
        for (let n = 0; n < 3; n++) {
          const idx =
            ((Math.floor(
              (time * 18 + j * 4.2 + (n * steps) / 3 + turn * 12) % steps,
            ) +
              steps) %
              steps) *
            3;
          const x = path[idx],
            y = path[idx + 1],
            r = 1 + 0.26 * path[idx + 2];
          ctx.globalAlpha = 0.74;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.fill();
          if (n === 0 && j % 12 === 0) {
            const halo = ctx.createRadialGradient(x, y, 0, x, y, 12);
            halo.addColorStop(0, "#e9e3ff");
            halo.addColorStop(0.23, "#8c8cff70");
            halo.addColorStop(1, "#635aff00");
            ctx.fillStyle = halo;
            ctx.fillRect(x - 12, y - 12, 24, 24);
            ctx.fillStyle = "#d2ddff";
          }
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
  function schedule() {
    if (visible && !document.hidden && !raf && width && height)
      raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    if (dt < 0.03 && !drag && !reduce.matches) {
      schedule();
      return;
    }
    last = now;
    const speed = reduce.matches ? 1 : 1 - Math.exp(-dt * 9);
    if (!reduce.matches) time += dt;
    turn += (target + hoverX - turn) * speed;
    tilt += (hoverY - tilt) * speed;
    morph += (pose - morph) * speed;
    pulse *= 1 - speed * 0.48;
    draw();
    if (!reduce.matches) schedule();
  }
  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    schedule();
  }
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  watch.observe(el);
  on(document, "visibilitychange", schedule);
  on(reduce, "change", schedule);
  on(control, "pointerdown", (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return;
    drag = { start: ev.clientX, base: target, id: ev.pointerId };
    moved = false;
    control.setPointerCapture(ev.pointerId);
  });
  on(control, "pointermove", (ev) => {
    if (!ev.isPrimary) return;
    const box = canvas.getBoundingClientRect();
    if (drag) {
      const delta = ev.clientX - drag.start;
      if (Math.abs(delta) > 5) moved = true;
      if (moved) target = drag.base + (delta / width) * TAU;
    } else if (!reduce.matches)
      hoverX = clamp((ev.clientX - box.left) / width - 0.5, 0.5) * 1.25;
    if (!reduce.matches)
      hoverY = clamp((ev.clientY - box.top) / height - 0.5, 0.5) * 0.65;
    schedule();
  });
  const release = () => {
    drag = null;
    hoverX = hoverY = 0;
    schedule();
  };
  on(control, "lostpointercapture", release);
  on(control, "pointercancel", release);
  on(control, "pointerleave", () => {
    if (!drag) release();
  });
  on(control, "click", (ev) => {
    if (moved && ev.detail) {
      moved = false;
      return;
    }
    pose = 1 - pose;
    target += 1.1;
    pulse = reduce.matches ? 0 : 1;
    schedule();
  });
  return () => {
    abort.abort();
    watch.disconnect();
    resize.disconnect();
    cancelAnimationFrame(raf);
  };
}

class ContactLight extends HTMLElement {
  connectedCallback() {
    this.stop = mount(this);
  }
  disconnectedCallback() {
    this.stop?.();
  }
}
customElements.define("contact-light", ContactLight);

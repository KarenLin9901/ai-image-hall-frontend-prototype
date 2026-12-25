// A client-only fashion illustration. Artwork and model inputs are kept separate.
const looks = {
  冰银流苏裙: ["#424856", "#9ca9bf", "#fafcff", 56, "silver"],
  雾紫百褶裙: ["#512657", "#b378bc", "#fce1ff", 102, "tulle"],
  绯红礼服: ["#560313", "#d50535", "#ff7381", 126, "satin"],
  月白长裙: ["#787184", "#e4dde1", "#fffdfd", 79, "white"],
  黛青银绣裙: ["#06191e", "#134047", "#80babd", 60, "lace"],
  孔雀蓝斗篷: ["#011521", "#005369", "#51bbcf", 72, "cape"],
};
// Each arm has elbow, wrist and fingertip coordinates, followed by head tilt and train offset.
const poses = {
  展臂触肩: [
    [92, 177, 33, 156, 13, 163],
    [223, 185, 163, 125, 147, 117],
    -8,
    15,
  ],
  送纱迎光: [
    [93, 191, 48, 173, 27, 166],
    [259, 88, 225, 33, 219, 11],
    -14,
    -36,
  ],
  扬裙甩发: [
    [87, 173, 47, 235, 31, 243],
    [263, 187, 311, 202, 330, 194],
    22,
    -42,
  ],
  摆裙回眸: [
    [106, 188, 78, 244, 58, 251],
    [254, 187, 285, 224, 304, 221],
    -19,
    34,
  ],
  轻拂拖尾: [
    [126, 190, 96, 247, 77, 260],
    [252, 169, 218, 206, 209, 219],
    9,
    -51,
  ],
  摊掌抬眸: [
    [119, 202, 108, 258, 99, 277],
    [254, 188, 286, 130, 311, 128],
    12,
    8,
  ],
  展开斗篷: [[85, 133, 32, 95, 13, 90], [275, 133, 328, 95, 347, 90], -3, 0],
};
export function illustration([garment, action, scene]) {
  const fabric = looks[garment],
    pose = poses[action];
  if (!Array.isArray(fabric) || !Array.isArray(pose)) return "";
  const [dark, mid, light, width, kind] = fabric;
  const [left, right, tilt, sweep] = pose;
  const swirl = action === "扬裙甩发" || action === "摆裙回眸";
  const cape = kind === "cape" || action === "展开斗篷";
  const bottom = 180 + sweep;
  const x1 = Math.max(8, bottom - width),
    x2 = Math.min(352, bottom + width);
  const train = `M156 197 C130 251 159 344 ${x1} 489 Q${bottom} 539 ${x2} 494 C210 328 229 266 204 197Z`;
  const pleats = Array.from(
    { length: kind === "tulle" ? 38 : 20 },
    (_, i) => i,
  );
  const folds = pleats
    .map((i) => {
      const p = i / (pleats.length - 1),
        x = 156 + 48 * p,
        end = x1 + (x2 - x1) * p;
      return `<path d="M${x} 201 Q${x + 6 - 12 * p} 351 ${end} 522 Q${x + 7} 355 ${x + 2} 201" fill="${i % 2 ? dark : light}" opacity="${i % 3 === 0 ? 0.32 : 0.17}"/>`;
    })
    .join("");
  const arm = (a, side) => {
    const [ex, ey, wx, wy, fx, fy] = a;
    const shoulder = 180 + side * 39;
    const angle = (Math.atan2(fy - wy, fx - wx) * 180) / Math.PI;
    return `<g fill="url(#skin)">
  <path d="M${shoulder} 123 L${ex} ${ey} L${wx} ${wy}" fill="none" stroke="#d79877" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M${shoulder} 123 L${ex} ${ey}" fill="none" stroke="#efbd97" stroke-width="17" stroke-linecap="round"/>
  <path d="M${shoulder - 3} 119 L${ex - 2} ${ey - 3} L${wx} ${wy - 2}" fill="none" stroke="#ffe1bf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(${wx} ${wy}) rotate(${angle})">
  <path d="M-3 -5 Q5 -7 12 -4 L24 -3 Q28 0 14 1 L22 4 L7 5 L2 8 L-3 5Z"/>
  <path d="M-5 -6 V6 M-8 -6 V6" stroke="#fff0c0" stroke-width="2"/></g></g>`;
  };
  const necklines = {
    silver: "M147 149 L207 107 L220 119 L206 170 L204 201 H156Z",
    tulle: "M143 135 Q162 116 180 151 Q193 123 217 130 L204 200 H156Z",
    satin: "M146 132 Q162 122 180 145 Q196 122 214 132 L204 201 H156Z",
    white: "M143 115 Q173 146 216 133 L204 201 H156Z",
    lace: "M167 98 H193 L194 108 L211 115 L214 140 L204 201 H156 L146 140 L150 115 L166 108Z",
    cape: "M141 132 Q177 163 219 132 L204 201 H156Z",
  };
  const jewels = Array.from(
    { length: 13 },
    (_, i) =>
      `<path d="M${154 + i * 4.4} ${147 - i * 2.45} q4 12 -3 ${10 + 3 * (i % 5)}" fill="none" stroke="${light}" stroke-width="1.3"/>`,
  ).join("");
  const embroidery = Array.from(
    { length: 15 },
    (_, i) =>
      `<g transform="translate(${160 + 12 * Math.sin(i * 0.49)} ${126 + i * 9}) rotate(${i * 30})"><path d="M0 0 Q-13 -1 -9 -8 Q-2 -10 0 0 Q0 10 8 8 Q11 2 0 0" fill="#e7edf3" opacity=".9"/><circle r="2.1" fill="#fff7ca"/></g>`,
  ).join("");
  return `<svg class="sketch" data-platform="${scene === "黑背景"}" viewBox="0 0 360 560" aria-hidden="true">
  <defs>
  <linearGradient id="silk"><stop stop-color="${dark}"/><stop offset=".22" stop-color="${mid}"/><stop offset=".35" stop-color="${light}"/><stop offset=".51" stop-color="${mid}"/><stop offset=".68" stop-color="${dark}"/><stop offset=".88" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/></linearGradient>
  <linearGradient id="skin"><stop stop-color="#af6853"/><stop offset=".3" stop-color="#ffe2c5"/><stop offset=".7" stop-color="#efb88d"/><stop offset="1" stop-color="#bf755b"/></linearGradient>
  <linearGradient id="hair"><stop stop-color="#130e16"/><stop offset=".54" stop-color="#50332d"/><stop offset=".72" stop-color="#352129"/><stop offset="1" stop-color="#100d19"/></linearGradient>
  <radialGradient id="shadow"><stop stop-opacity=".86"/><stop offset="1" stop-opacity="0"/></radialGradient>
  <clipPath id="skirt"><path d="${train}"/></clipPath>
  </defs>
  <ellipse cx="${bottom}" cy="501" rx="140" ry="29" fill="url(#shadow)"/>
  ${cape ? `<path d="M${left[2]} ${left[3]} Q160 135 180 118 Q222 141 ${right[2]} ${right[3]} Q341 354 320 434 Q189 357 40 459 Q17 320 ${left[2]} ${left[3]}" fill="url(#silk)" stroke="${light}" opacity=".9"/>` : ""}
  <path d="M161 47 ${action === "扬裙甩发" ? "C110 47 102 127 40 90 Q59 122 97 108 C81 127 59 123 41 120 Q86 150 141 107 Q175 89 178 74" : "C141 78 162 100 119 149 Q145 140 148 126 L137 151 Q176 132 182 84"} L199 101 Q224 110 222 161 C242 126 207 103 205 62Z" fill="url(#hair)"/>
  ${arm(left, -1)}
  <path d="M170 80 L190 80 Q187 109 212 113 Q228 114 216 137 L202 177 H158 L140 127 Q130 116 149 113 Q172 110 170 80Z" fill="url(#skin)"/>
  <g transform="rotate(${tilt} 180 89)">
   <path d="M154 72 Q146 33 176 33 Q210 29 207 71 L197 89 L157 88Z" fill="url(#hair)" stroke="#976853"/>
   <path d="M159 54 Q185 36 201 55 C207 81 190 97 180 98 Q158 90 159 54" fill="url(#skin)"/>
   <path d="M155 91 Q141 28 181 32 Q209 31 205 71 Q199 61 185 47 Q153 73 155 91" fill="url(#hair)"/>
   <path d="M157 64 Q154 42 177 37 M182 36 Q196 39 200 48" fill="none" stroke="#a2785e" stroke-width="1.5"/>
   <path d="M163 67 q6 3 11 0 M186 67 q5 3 11 -1" stroke="#382723" stroke-width="1.6" fill="none"/>
   <path d="M174 84 Q180 82 186 84 Q180 89 174 84" fill="#983546"/>
   <path d="M159 75 l-2 19 M201 75 l2 19" stroke="#fff1ae" stroke-width="2"/>
   <g fill="#fff"><circle cx="157" cy="94" r="3"/><circle cx="203" cy="94" r="3"/></g>
  </g>
  <path d="${train}" fill="url(#silk)" stroke="${light}" stroke-width="1.3"/>
  <g clip-path="url(#skirt)">${folds}</g>
  ${swirl || action === "轻拂拖尾" || kind === "tulle" ? `<path d="M${left[2]} ${left[3]} Q145 285 163 206 C196 321 167 388 15 462 Q49 358 ${left[2]} ${left[3]}" fill="url(#silk)" stroke="${light}" opacity="${kind === "tulle" ? 0.72 : 0.94}"/>` : ""}
  <path d="${necklines[kind]}" fill="url(#silk)" stroke="${light}" stroke-width="1.5"/>
  <path d="M151 157 Q182 185 210 151 M154 172 Q170 188 207 169 M156 186 Q184 200 206 183" stroke="${light}" stroke-width="2" fill="none" opacity=".54"/>
  ${kind === "lace" ? embroidery : kind === "silver" ? jewels : ""}
  ${arm(right, 1)}
  </svg>`;
}

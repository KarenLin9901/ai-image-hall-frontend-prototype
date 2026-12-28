import { themeNames } from "./directory.js";
import { app, back, esc as e, icon } from "./ui.js";

// Only templates with a live release can accept a portrait. Artwork never routes an order.
const films = [
  {
    id: "magic",
    name: "哈利·波特",
    line: "走进魔法世界",
    templates: ["flight17", "feather4", "race4"],
  },
  {
    id: "titanic",
    name: "泰坦尼克号",
    line: "从南安普敦到大西洋",
    row: 0,
    scenes: [
      [
        "登船倒计时",
        "汽笛响了。你攥紧刚赢来的船票，穿过码头的人群，向即将收起的舷梯跑去。",
      ],
      [
        "船头迎风",
        "夕阳贴着海面。你站上船头，慢慢张开双臂，脚下的甲板消失了，眼前只剩大海。",
      ],
      [
        "甲板终曲",
        "救生艇一艘艘离开。倾斜的甲板上，乐手们重新站到一起，拉起最后一曲。",
      ],
    ],
  },
  {
    id: "inception",
    name: "盗梦空间",
    line: "深入层层梦境",
    row: 1,
    scenes: [
      [
        "折叠巴黎",
        "街道尽头的楼房缓缓抬起。你仰起头，看见另一条街在头顶合拢，行人还在散步。",
      ],
      [
        "失重走廊",
        "酒店的走廊开始旋转。脚下的地毯翻上墙面，你借力一蹬，从天花板上方掠过。",
      ],
      [
        "旋转的陀螺",
        "你转动陀螺，起身走向家人。桌面上，小小的陀螺突然晃了一下。",
      ],
    ],
  },
];
const games = [
  {
    id: "wukong",
    name: "黑神话：悟空",
    line: "踏上取回六根的旅途",
    row: 2,
    scenes: [
      [
        "火战黑熊精",
        "菩提峰上火光冲天。黑熊精化作一阵黑风掠过，你闪身避开，蓄力迎击。",
      ],
      [
        "对阵虎先锋",
        "你踏进赤色池水。虎先锋突然近身，长刀出鞘，水花在刀锋前炸开。",
      ],
      [
        "定风破阵",
        "黄沙吞没山谷。你祭出定风珠，风墙散去，黄风大圣的身影再次出现。",
      ],
    ],
  },
  {
    id: "honor",
    name: "王者荣耀",
    line: "五人集结，决胜峡谷",
    row: 3,
    scenes: [
      ["泉水集结", "五位英雄在泉水亮相。屏障消散，你和队友分头奔向三条兵线。"],
      [
        "抢下风暴龙王",
        "龙坑里雷光骤起。你越墙进场，卡在最后一刻交出惩击，队友身上同时亮起护盾。",
      ],
      [
        "逆风推水晶",
        "最后一波兵线进塔，你顶住回防的对手。水晶应声破碎，胜利就在眼前。",
      ],
    ],
  },
  {
    id: "rdr2",
    name: "荒野大镖客 2",
    line: "策马驰骋，闯荡西部",
    scenes: [
      [
        "落日策马",
        "夕阳把荒原染成金色。你轻踢马腹，追上前方的伙伴，一起冲向山口。",
        "rdr2-ride",
      ],
      [
        "小镇枪战",
        "一声枪响，身旁的木箱炸开碎屑。你退到掩体后，等对方换弹的空当，探身还击。",
        "rdr2-town",
      ],
      [
        "营火夜话",
        "夜雾漫进林子，营火旁传来吉他声。你摘下帽子，在老伙计身边坐下，听他唱起那首熟悉的歌。",
        "rdr2-camp",
      ],
    ],
  },
];
const shelves = [
  { id: "film", name: "影视世界", works: films },
  { id: "game", name: "游戏世界", works: games },
];
const top = (href, name) =>
  `<nav class="storyNav">${back(href, name)}<a href="#/mine">${icon("film", 16)} 我的收藏</a></nav>`;
const originals = (id) => `./assets/originals/${id}.${id === "magic" ? "png" : "jpg"}`;
const still = (work, column) => {
  const image = work.scenes[column][2];
  if (image) return `<img class="sceneOriginal" src="${originals(image)}" alt="">`;
  return `<span class="atlas stills" aria-hidden="true" style="--x:${50 * column}%;--y:${[1.1, 24.8, 48.4, 73.3][work.row]}%"></span>`;
};
const art = (id) =>
  `<img class="originalCover art-${id}" src="${originals(id)}" alt="">`;
const casts = {
  event: ["wukong", "magic", "rdr2"],
  film: ["titanic", "magic", "inception"],
  game: ["honor", "wukong", "rdr2"],
};
export function ensemble(key) {
  return `<span class="sourceCast ${key}Cast" aria-hidden="true">${casts[key]
    .map((id) => `<span class="slice art-${id}"><img src="${originals(id)}" alt=""></span>`)
    .join("")}</span>`;
}
const shell = (nav, tag, title, body, cls) => {
  app.innerHTML = `<section class="story library ${cls}">${nav}<header><div class="crest">${icon("film", 17)} ${e(tag)}</div><h1>${e(title)}</h1></header>${body}</section>`;
};
export function festival() {
  const body = `<div class="worlds">${shelves
    .map(
      (
        s,
      ) => `<a class="realm ${s.id === "game" ? "dream" : ""}" href="#/world/${s.id}">
    ${ensemble(s.id)}<div><strong>${s.name}</strong><span>${s.works.map((w) => e(w.name)).join(" · ")}</span></div><i>${icon("arrow", 22)}</i>
    </a>`,
    )
    .join("")}</div>`;
  shell(
    top("experience", "全部体验"),
    themeNames.event,
    "今天，去哪个世界？",
    body,
    "portal",
  );
}
function live(boot, w) {
  return (
    w.templates
      ?.map((id) =>
        boot.templates.find((t) => t.id === id && t.flight && t.academyEdition),
      )
      .filter(Boolean) || []
  );
}
export function collection(id, boot) {
  const shelf = shelves.find((s) => s.id === id);
  if (!shelf) return festival();
  const body = `<div class="titles">${shelf.works
    .map((w) => {
      const playable = live(boot, w);
      const status = playable.length
        ? boot.academyMode === "academy"
          ? "可出演"
          : "可看样片"
        : "场景预览";
      const url = playable.length ? "make/" + playable[0].id : "work/" + w.id;
      return `<a href="#/${url}" class="titleCard">
  <div class="titleVisual">${art(w.id)}<span class="availability ${playable.length ? "active" : ""}">${status}</span></div>
  <div class="titleCopy"><strong>${e(w.name)}</strong><span>${e(w.line)}</span><small>${playable.length || w.scenes?.length || 0} 个场景 ${icon("arrow", 16)}</small></div>
  </a>`;
    })
    .join("")}</div>`;
  shell(
    top("experience?theme=event", "切换世界"),
    shelf.name,
    id === "film" ? "选择影视作品" : "选择游戏",
    body,
    "collection",
  );
}
export function sceneGuide(id, query, boot) {
  const shelf = shelves.find((s) => s.works.some((w) => w.id === id));
  if (!shelf) return festival();
  const w = shelf.works.find((item) => item.id === id);
  if (!w.scenes) return collection(shelf.id, boot);
  const n = Number(query.get("scene"));
  const current = Number.isInteger(n) && w.scenes[n] ? n : 0;
  const [name, description] = w.scenes[current];
  const body = `<div class="guideLayout">
  <section><div class="guideImage">${still(w, current)}</div>
  <div class="synopsis"><h2>${e(name)}</h2><p>${e(description)}</p></div></section>
  <section class="guideList"><div class="heading"><h2>经典场景</h2><small>仅供浏览</small></div>
  <div class="sceneStrip">${w.scenes.map(([label], i) => `<a href="#/work/${id}?scene=${i}" ${current === i ? 'aria-current="page"' : ""}><span>${still(w, i)}</span><strong>${e(label)}</strong>${icon("next", 16)}</a>`).join("")}</div>
  <a class="moreTitles" href="#/world/${shelf.id}">${shelf.id === "game" ? "看看其他游戏" : "看看其他影视作品"} ${icon("arrow", 17)}</a></section>
 </div>`;
  shell(
    top("world/" + shelf.id, shelf.name),
    "场景预览",
    w.name,
    body,
    "guide",
  );
}

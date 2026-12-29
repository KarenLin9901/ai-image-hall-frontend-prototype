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
export const shelves = [
  { id: "film", name: "影视世界", works: films },
  { id: "game", name: "游戏世界", works: games },
];
const originals = (id) =>
  `../v13196/assets/originals/${id}.${id === "magic" ? "png" : "jpg"}`;
const casts = {
  event: ["wukong", "magic", "rdr2"],
  film: ["titanic", "magic", "inception"],
  game: ["honor", "wukong", "rdr2"],
};
export function ensemble(key) {
  return `<span class="sourceCast ${key}Cast" aria-hidden="true">${casts[key]
    .map(
      (id) =>
        `<span class="slice art-${id}"><img src="${originals(id)}" alt=""></span>`,
    )
    .join("")}</span>`;
}

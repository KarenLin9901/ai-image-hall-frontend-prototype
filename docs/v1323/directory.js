import { isFitting } from "./fitting.js";

export const themeNames = Object.freeze({
  event: "穿越经典",
  brand: "红毯之夜",
  team: "职场高光",
  campus: "毕业那年",
});

// Published releases remain intact so issued invitations and historical jobs
// continue to refer to the same recipes. Only the public navigation is grouped.
export function directory(templates) {
  const game = templates.find(
    (t) =>
      t.multiScene &&
      (t.theme === "event" ||
        (t.groups[1] === "游戏场景" &&
          t.variants.some((v) => v.labels[1] === "雾港邂逅"))),
  );
  const fitting = templates.find(isFitting);
  const grouped = new Map();
  const flights = templates.filter((t) => t.flight);
  const flight = flights.find((t) => t.id === "flight17") || flights[0];
  const festival = game || templates.find((t) => t.id === "event");
  for (const scene of flights) {
    if (festival || scene !== flight)
      grouped.set(scene.id, "穿越经典 · 影视世界 · 哈利·波特");
  }
  if (game) {
    if (game.id !== "event") grouped.set("event", "穿越经典旧版");
    for (const t of templates) {
      if (!t.multiScene && t.theme === "custom" && t.title === "雾港邂逅")
        grouped.set(t.id, "穿越经典内的游戏素材");
    }
  }
  if (fitting) {
    if (fitting.id !== "brand") grouped.set("brand", "红毯之夜旧版");
    for (const id of fitting.sources || []) grouped.set(id, "红毯之夜场地素材");
  }
  const entries = templates
    .filter((t) => !grouped.has(t.id))
    .map((t) => {
      if (t.flight)
        return { ...t, entry: themeNames.event, hint: "影视世界 · 游戏世界" };
      if (flight && t === festival && !game)
        return {
          ...t,
          entry: themeNames.event,
          festival: flight,
          hint: "影视世界 · 游戏世界",
        };
      if (t === game)
        return {
          ...t,
          theme: "event",
          entry: themeNames.event,
          title: "游戏世界",
          ...(flight ? { festival: flight } : {}),
          hint: flight ? "影视世界 · 游戏世界" : "自由组合 2–3 个场景",
          intro: "选择角色，编排你的冒险。",
        };
      if (t === fitting)
        return {
          ...t,
          entry: themeNames.brand,
          title: themeNames.brand,
          hint: [...new Set(t.variants.map((v) => v.labels[2]))].join(" · "),
          intro:
            t.intro === "三项自由搭配，选齐后查看效果。"
              ? "穿上喜欢的礼服，定格红毯瞬间。"
              : t.intro,
        };
      const entry = Object.hasOwn(themeNames, t.id) ? themeNames[t.id] : null;
      return {
        ...t,
        entry: entry || t.title,
        title: entry || t.title,
        hint:
          t.id === "campus" && t.groups.join() === "校园地点,青春片段,毕业寄语"
            ? "地点 · 片段 · 寄语"
            : t.groups.join(" · "),
      };
    });
  const order = ["event", "brand", "team", "campus"];
  const rank = (t) =>
    order.includes(t.theme) ? order.indexOf(t.theme) : order.length;
  entries.sort((a, b) => rank(a) - rank(b));
  return { entries, grouped };
}

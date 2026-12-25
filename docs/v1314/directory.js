import { isFitting } from "./fitting.js";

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
  if (game) {
    if (game.id !== "event") grouped.set("event", "动漫节旧版");
    for (const t of templates) {
      if (!t.multiScene && t.theme === "custom" && t.title === "雾港邂逅")
        grouped.set(t.id, "动漫节内的游戏素材");
    }
  }
  if (fitting) {
    if (fitting.id !== "brand") grouped.set("brand", "子弹时间旧版");
    for (const id of fitting.sources || []) grouped.set(id, "子弹时间场地素材");
  }
  const entries = templates
    .filter((t) => !grouped.has(t.id))
    .map((t) => {
      if (t === game)
        return {
          ...t,
          theme: "event",
          entry: "动漫节",
          title:
            t.title === "游戏世界 · 由你出演" ? "动漫节 IP 奇幻之旅" : t.title,
          hint: "任选 2–3 个游戏",
          intro: t.intro?.startsWith("先选角色，再挑 2–3 个场景")
            ? "选择你要出演的角色，再选 2–3 个游戏。每场 15 秒，按选择顺序合成。部分场景为示意图。"
            : t.intro,
        };
      if (t === fitting)
        return {
          ...t,
          entry: "子弹时间",
          title: t.title === "红毯子弹时间" ? "子弹时间" : t.title,
          hint: [...new Set(t.variants.map((v) => v.labels[2]))].join(" · "),
          intro:
            t.intro === "三项自由搭配，选齐后查看效果。"
              ? "选服装、场地和动作，搭配你的高光时刻。"
              : t.intro,
        };
      const entry = {
        event: "动漫节",
        brand: "子弹时间",
        team: "企业岗位",
        campus: "校园",
      }[t.id];
      return {
        ...t,
        entry: entry || t.title,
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

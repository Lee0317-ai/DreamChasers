export const HULEBU_QCARTOON_UI_VERSION = "qcartoon-20261126";

const base = `ui/hulebu/${HULEBU_QCARTOON_UI_VERSION}`;
const sprite = (path: string): string => `${base}/${path}/spriteFrame`;

// Q版卡通风 UI 资源目录(方向: 高饱和Q弹2D卡通)。
// AI 立体图标 + AI 软糖入口卡 + 程序化Q弹按钮/卡片/徽章/导航 + AI 场景背景。
// 全部无字底图,中文一律由引擎 Label 渲染(锚点对齐组件可见体中心)。
// T308 局外页接入,T309 局内接入。
export const HULEBU_QCARTOON_UI_SPRITES = {
  backgrounds: {
    lobby: sprite("bg-lobby"),
  },
  buttons: {
    primary: sprite("btn-primary"),     // 橙红主按钮(开始旅程)
    secondary: sprite("btn-secondary"), // 奶油次按钮
    green: sprite("btn-green"),
    blue: sprite("btn-blue"),
    pink: sprite("btn-pink"),
    purple: sprite("btn-purple"),
  },
  cards: {
    cream: sprite("card"),
  },
  panels: {
    bottomNav: sprite("bottom-nav"),
    entryBar: sprite("entry-bar"),
  },
  hud: {
    badge: sprite("badge"), // 奶黄徽章(铜钱/进度)
  },
  icons: {
    home: sprite("icon-home"),
    mahjong: sprite("icon-mahjong"),
    book: sprite("icon-book"),
    sprout: sprite("icon-sprout"),
    coin: sprite("icon-coin"),
    star: sprite("icon-star"),
    hint: sprite("icon-hint"),
    shuffle: sprite("icon-shuffle"),
    undo: sprite("icon-undo"),
    trophy: sprite("icon-trophy"),
  },
  entries: {
    challenge: sprite("entry-challenge"), // 绿卡麻将牌
    trophy: sprite("entry-trophy"),       // 蓝卡奖杯
    tutorial: sprite("entry-tutorial"),   // 紫卡书本
  },
} as const;

// 递归收集全部 sprite 路径,供契约测试遍历。
export function listHulebuQcartoonSpritePaths(): string[] {
  const paths: string[] = [];
  const walk = (value: unknown): void => {
    if (typeof value === "string") { paths.push(value); return; }
    if (value && typeof value === "object") { for (const child of Object.values(value)) walk(child); }
  };
  walk(HULEBU_QCARTOON_UI_SPRITES);
  return paths;
}


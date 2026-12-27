export const HULEBU_STICKER_UI_VERSION = "sticker-20261125";

const base = `ui/hulebu/${HULEBU_STICKER_UI_VERSION}`;
const sprite = (path: string): string => `${base}/${path}/spriteFrame`;

// T307：C 版贴纸风组件包资源目录。
// 全部素材为无字底图（图标符号除外），中文一律由引擎 Label 渲染。
// 运行时接线在 T308/T309/T310/T311 中按页面逐步接入，本任务只交付资源与目录。
export const HULEBU_STICKER_UI_SPRITES = {
  backgrounds: {
    login: sprite("backgrounds/login"),
    lobby: sprite("backgrounds/lobby"),
  },
  buttons: {
    primary: sprite("buttons/btn-primary"),
    secondary: sprite("buttons/btn-secondary"),
    back: sprite("buttons/btn-back"),
    close: sprite("buttons/btn-close"),
  },
  cards: {
    cream: sprite("cards/card-cream"),
  },
  panels: {
    large: sprite("panels/panel-large"),
    bottomNav: sprite("panels/bottom-nav"),
  },
  hud: {
    levelPlaque: sprite("hud/level-plaque"),
    badgeYellow: sprite("hud/badge-yellow"),
    counterPanel: sprite("hud/counter-panel"),
  },
  icons: {
    star: sprite("icons/icon-star"),
    coin: sprite("icons/icon-coin"),
  },
  tools: {
    shuffle: sprite("tools/tool-shuffle"),
    undo: sprite("tools/tool-undo"),
    hint: sprite("tools/tool-hint"),
  },
  actions: {
    peng: sprite("actions/action-peng"),
    chi: sprite("actions/action-chi"),
    gang: sprite("actions/action-gang"),
    hu: sprite("actions/action-hu"),
  },
  playfield: {
    handTray: sprite("playfield/hand-tray"),
    tableFelt: sprite("playfield/table-felt"),
  },
  mascot: {
    peek: sprite("mascot/mascot-peek"),
  },
  misc: {
    toastCapsule: sprite("misc/toast-capsule"),
  },
} as const;

// 递归收集全部 sprite 路径，供契约测试遍历。
export function listHulebuStickerSpritePaths(): string[] {
  const paths: string[] = [];
  const walk = (value: unknown): void => {
    if (typeof value === "string") {
      paths.push(value);
      return;
    }
    if (value && typeof value === "object") {
      for (const child of Object.values(value)) walk(child);
    }
  };
  walk(HULEBU_STICKER_UI_SPRITES);
  return paths;
}

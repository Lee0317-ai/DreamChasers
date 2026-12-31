export const HULEBU_SEASIDE_UI_VERSION = "seaside-20261216";

const base = `ui/hulebu/${HULEBU_SEASIDE_UI_VERSION}`;
const sprite = (path: string): string => `${base}/${path}/spriteFrame`;

// 薄荷海风 UI 资源目录(方向 2: 绿松石海 + 珊瑚红 + 香蕉黄,粗描边矢量卡通)。
// AI 场景背景 + AI 组件底图,全部无字,中文一律由引擎 Label 渲染。
// 键结构与 HulebuQcartoonUiCatalog 对齐,T313 局外页整体换皮时按同名键替换。
export const HULEBU_SEASIDE_UI_SPRITES = {
  backgrounds: {
    login: sprite("bg-login"),   // 登录观赏位: 海景 + 吉祥物 + 牌堆
    lobby: sprite("bg-lobby"),   // 局外功能页: 留白木栈道海景
    board: sprite("bg-board"),   // 局内牌桌: 俯视绿松石台面 + 木边框(T314)
    boardWide: sprite("bg-board-wide"), // T323: 横版台面(宽屏全幅铺底,两侧沙滩装饰)
    map: sprite("bg-map"),       // T319: 海岛航线地图专用背景
  },
  buttons: {
    primary: sprite("btn-primary"),     // 香蕉黄主按钮(开始旅程)
    secondary: sprite("btn-secondary"), // 奶油次按钮
    green: sprite("btn-green"),
    blue: sprite("btn-blue"),           // 湖水蓝
    pink: sprite("btn-pink"),           // 珊瑚红
    purple: sprite("btn-purple"),
    close: sprite("btn-close"),         // 圆形珊瑚红关闭
    back: sprite("btn-back"),           // 圆形湖水蓝返回
    round: sprite("btn-round"),         // 圆形奶油工具钮(T314)
    disabled: sprite("btn-disabled"),   // 灰奶油禁用钮(T314)
  },
  cards: {
    cream: sprite("card"),
    reward: sprite("rw-card"), // T317: 竖版奖励卡(薄荷海风)
  },
  panels: {
    bottomNav: sprite("bottom-nav"),
    entryBar: sprite("entry-bar"),
    large: sprite("panel-large"),
  },
  hud: {
    badge: sprite("badge"), // 香蕉黄徽章(铜钱/进度)
    remaining: sprite("hud-remaining"), // 湖水蓝余牌徽章(T314)
    level: sprite("hud-level"),         // 香蕉黄关卡牌匾(T314)
    score: sprite("hud-score"),         // 珊瑚红分数徽章(T314)
    counterPanel: sprite("counter-panel"), // 记牌器竖面板(T314)
    titlePlaque: sprite("plaque-title"),   // 香蕉黄标题横幅(T314)
  },
  icons: {
    home: sprite("icon-home"),
    mahjong: sprite("icon-mahjong"),
    book: sprite("icon-book"),
    sprout: sprite("icon-sprout"),
    coin: sprite("icon-coin"),
    star: sprite("icon-star"),
    lock: sprite("icon-lock"),   // T319: 未解锁关卡小锁
    hint: sprite("icon-hint"),
    shuffle: sprite("icon-shuffle"),
    undo: sprite("icon-undo"),
    trophy: sprite("icon-trophy"),
    // T317: 奖励页海风图标,替换 Lovart/V3 旧图。
    shield: sprite("rw-shield"),     // 贝壳护符
    reserve: sprite("rw-reserve"),   // 牌盒备用槽
    gangTiles: sprite("rw-gang"),    // 杠牌叠块
    chiTiles: sprite("rw-chi"),      // 顺子 1-2-3
    pengTiles: sprite("rw-peng"),    // 碰牌三同
  },
  // T315: 底导航彩色方卡,与入口卡同一视觉语言。
  nav: {
    home: sprite("nav-home"),         // 香蕉黄方卡白房子
    mahjong: sprite("nav-mahjong"),   // 湖水蓝方卡麻将牌
    book: sprite("nav-book"),         // 珊瑚红方卡白书本
    sprout: sprite("nav-sprout"),     // 叶绿方卡白芽苗
  },
  entries: {
    challenge: sprite("entry-challenge"), // 湖水蓝卡麻将牌
    trophy: sprite("entry-trophy"),       // 珊瑚红卡奖杯
    tutorial: sprite("entry-tutorial"),   // 香蕉黄卡书本
    cardChallenge: sprite("entry-card-challenge"), // 珊瑚方卡白奖杯(T315)
    cardBook: sprite("entry-card-book"),           // 湖水蓝方卡白书本(T315)
    cardCap: sprite("entry-card-cap"),             // 叶绿方卡白学位帽(T315)
  },
  // T319: 航线地图圆形关卡徽章。
  mapNode: {
    current: sprite("map-node-current"), // 香蕉黄圆章(当前关)
    cleared: sprite("map-node-cleared"), // 翡翠绿圆章(已通关)
    locked: sprite("map-node-locked"),   // 奶油灰圆章(未解锁)
  },
  mascot: {
    main: sprite("mascot"), // 泳圈萝卜,登录观赏位与提示气泡
    hero: sprite("mascot-hero"), // T315: 萝卜抱牌堆主视觉(大厅)
    failed: sprite("mascot-failed"), // T316: 沮丧萝卜(失败结算与提示)
  },
  misc: {
    toast: sprite("toast-capsule"),
    tutorialFrame: sprite("frame-tutorial"), // 珊瑚红镂空教学高亮框(T314)
    swimRing: sprite("swim-ring"), // 红白泳圈挂饰(T315 大厅 Logo)
  },
  // T314 局内牌局: 台面、托盘、散牌区、碰杠牌河面板。
  board: {
    handTray: sprite("tray-hand"),   // 奶油木托盘(手牌槽底)
    dropZone: sprite("drop-zone"),   // 湖水蓝散牌放置区
    meldPool: sprite("meld-pool"),   // 奶油+翡翠绒碰杠牌河面板
  },
} as const;

// 递归收集全部 sprite 路径,供契约测试遍历。
export function listHulebuSeasideSpritePaths(): string[] {
  const paths: string[] = [];
  const walk = (value: unknown): void => {
    if (typeof value === "string") { paths.push(value); return; }
    if (value && typeof value === "object") { for (const child of Object.values(value)) walk(child); }
  };
  walk(HULEBU_SEASIDE_UI_SPRITES);
  return paths;
}


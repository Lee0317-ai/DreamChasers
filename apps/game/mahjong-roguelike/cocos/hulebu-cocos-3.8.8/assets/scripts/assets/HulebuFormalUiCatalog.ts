import { HULEBU_V3_UI_SPRITES, HULEBU_V3_UI_VERSION } from "./HulebuV3UiCatalog";
import { HULEBU_SEASIDE_UI_SPRITES } from "./HulebuSeasideUiCatalog";

export const HULEBU_FORMAL_UI_VERSION = HULEBU_V3_UI_VERSION;

// T314: 局内皮肤整体切到薄荷海风。键结构不变,取值改指 seaside-20261216。
// 动作钮底色沿用令牌: 吃=湖水蓝、碰=叶绿、杠=柔紫、胡=香蕉黄(主)、补杠=珊瑚红;禁用=灰奶油。
export const HULEBU_FORMAL_UI_SPRITES = {
  background: HULEBU_SEASIDE_UI_SPRITES.backgrounds.board,
  hud: {
    levelBadge: HULEBU_SEASIDE_UI_SPRITES.hud.level,
    scoreBadge: HULEBU_SEASIDE_UI_SPRITES.hud.score,
    tileCounter: HULEBU_SEASIDE_UI_SPRITES.hud.remaining,
    counterToggle: HULEBU_SEASIDE_UI_SPRITES.buttons.round,
  },
  board: {
    discardSlots: HULEBU_SEASIDE_UI_SPRITES.board.dropZone,
    handSlots: HULEBU_SEASIDE_UI_SPRITES.board.handTray,
  },
  actions: {
    chi: {
      normal: HULEBU_SEASIDE_UI_SPRITES.buttons.blue,
      active: HULEBU_SEASIDE_UI_SPRITES.buttons.blue,
      disabled: HULEBU_SEASIDE_UI_SPRITES.buttons.disabled,
    },
    peng: {
      normal: HULEBU_SEASIDE_UI_SPRITES.buttons.green,
      active: HULEBU_SEASIDE_UI_SPRITES.buttons.green,
      disabled: HULEBU_SEASIDE_UI_SPRITES.buttons.disabled,
    },
    gang: {
      normal: HULEBU_SEASIDE_UI_SPRITES.buttons.purple,
      active: HULEBU_SEASIDE_UI_SPRITES.buttons.purple,
      disabled: HULEBU_SEASIDE_UI_SPRITES.buttons.disabled,
    },
    hu: {
      normal: HULEBU_SEASIDE_UI_SPRITES.buttons.primary,
      active: HULEBU_SEASIDE_UI_SPRITES.buttons.primary,
      disabled: HULEBU_SEASIDE_UI_SPRITES.buttons.disabled,
    },
    bugang: {
      normal: HULEBU_SEASIDE_UI_SPRITES.buttons.pink,
      active: HULEBU_SEASIDE_UI_SPRITES.buttons.pink,
      disabled: HULEBU_SEASIDE_UI_SPRITES.buttons.disabled,
    },
  },
  tools: {
    shuffle: HULEBU_SEASIDE_UI_SPRITES.icons.shuffle,
    undo: HULEBU_SEASIDE_UI_SPRITES.icons.undo,
    hint: HULEBU_SEASIDE_UI_SPRITES.icons.hint,
    buff: HULEBU_SEASIDE_UI_SPRITES.icons.star,
    counter: HULEBU_SEASIDE_UI_SPRITES.buttons.round,
  },
  cards: {
    combo: HULEBU_SEASIDE_UI_SPRITES.cards.cream,
    score: HULEBU_SEASIDE_UI_SPRITES.cards.cream,
    slot: HULEBU_SEASIDE_UI_SPRITES.cards.cream,
    wind: HULEBU_SEASIDE_UI_SPRITES.cards.cream,
  },
  modals: {
    comboChoice: HULEBU_SEASIDE_UI_SPRITES.panels.large,
    pause: HULEBU_SEASIDE_UI_SPRITES.panels.large,
    settings: HULEBU_SEASIDE_UI_SPRITES.panels.large,
    settlement: HULEBU_SEASIDE_UI_SPRITES.panels.large,
    tutorial: HULEBU_SEASIDE_UI_SPRITES.misc.tutorialFrame,
  },
} as const;

export const HULEBU_FORMAL_UI_LEGACY_CARD_SPRITES = {
  combo: "ui/formal-v1/cards/reward-combo/spriteFrame",
  score: "ui/formal-v1/cards/reward-score/spriteFrame",
  slot: "ui/formal-v1/cards/reward-slot/spriteFrame",
} as const;

export const HULEBU_FORMAL_UI_LEGACY_RUNTIME_SPRITES = {
  background: HULEBU_V3_UI_SPRITES.backgrounds.gameplay,
  tools: {
    shuffle: HULEBU_V3_UI_SPRITES.tools.shuffle,
    undo: HULEBU_V3_UI_SPRITES.tools.undo,
    discard: HULEBU_V3_UI_SPRITES.tools.discard,
  },
  cards: {
    combo: HULEBU_FORMAL_UI_LEGACY_CARD_SPRITES.combo,
    score: HULEBU_FORMAL_UI_LEGACY_CARD_SPRITES.score,
    slot: HULEBU_FORMAL_UI_LEGACY_CARD_SPRITES.slot,
  },
  modals: {
    comboChoice: HULEBU_V3_UI_SPRITES.panels.comboChoice,
    settlement: HULEBU_V3_UI_SPRITES.panels.resultStats,
  },
  board: HULEBU_V3_UI_SPRITES.playfield.handSlot,
  hud: {
    remaining: HULEBU_V3_UI_SPRITES.hud.remaining,
    level: HULEBU_V3_UI_SPRITES.hud.level,
    score: HULEBU_V3_UI_SPRITES.hud.score,
  },
} as const;

export const HULEBU_FORMAL_UI_LEGACY_ACTION_SPRITES = {
  hu: HULEBU_V3_UI_SPRITES.actions.hu,
  gang: HULEBU_V3_UI_SPRITES.actions.gang,
  peng: HULEBU_V3_UI_SPRITES.actions.peng,
  chi: HULEBU_V3_UI_SPRITES.actions.chi,
  bugang: HULEBU_V3_UI_SPRITES.actions.bugang,
} as const;

export function getHulebuFormalMahjongSpritePath(fileName: string): string {
  return `ui/formal-v1/tiles/mahjong/${fileName}/spriteFrame`;
}

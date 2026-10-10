export const HULEBU_LOVART_UI_VERSION = "lovart-20260911";

const base = `ui/hulebu/${HULEBU_LOVART_UI_VERSION}`;
const sprite = (path: string): string => `${base}/${path}/spriteFrame`;

export const HULEBU_LOVART_UI_SPRITES = {
  backgrounds: {
    login: sprite("backgrounds/login"),
    lobby: sprite("backgrounds/lobby"),
    modes: sprite("backgrounds/modes"),
    map: sprite("backgrounds/map"),
    growth: sprite("backgrounds/growth"),
    collection: sprite("backgrounds/collection"),
    event: sprite("backgrounds/event"),
    reward: sprite("backgrounds/reward"),
    victory: sprite("backgrounds/victory"),
    failure: sprite("backgrounds/failure"),
    gameplay: sprite("backgrounds/gameplay"),
  },
  components: {
    header: sprite("components/frameworkHeader"),
    greenCard: sprite("components/frameworkGreenCard"),
    lightCard: sprite("components/frameworkLightCard"),
    lockedCard: sprite("components/frameworkLockedCard"),
    longBar: sprite("components/frameworkLongBar"),
    bottomNav: sprite("components/frameworkBottomNav"),
    cardNormal: sprite("components/cardNormal"),
    cardSelected: sprite("components/cardSelected"),
    cardLocked: sprite("components/cardLocked"),
    modalCompact: sprite("components/modalCompact"),
    modalSettings: sprite("components/modalSettings"),
    modalResult: sprite("components/modalResult"),
    rewardIconSet: sprite("components/rewardIconSet"),
  },
  actions: {
    chi: {
      normal: sprite("actions/chi-normal"),
      pressed: sprite("actions/chi-pressed"),
      disabled: sprite("actions/chi-disabled"),
    },
    peng: {
      normal: sprite("actions/peng-normal"),
      pressed: sprite("actions/peng-pressed"),
      disabled: sprite("actions/peng-disabled"),
    },
    gang: {
      normal: sprite("actions/gang-normal"),
      pressed: sprite("actions/gang-pressed"),
      disabled: sprite("actions/gang-disabled"),
    },
    bugang: {
      normal: sprite("actions/bugang-normal"),
      pressed: sprite("actions/bugang-pressed"),
      disabled: sprite("actions/bugang-disabled"),
    },
    hu: {
      normal: sprite("actions/hu-normal"),
      pressed: sprite("actions/hu-pressed"),
      disabled: sprite("actions/hu-disabled"),
    },
  },
  buttons: {
    primary: sprite("components/frameworkGreenCard"),
    secondary: sprite("components/frameworkLightCard"),
    compact: sprite("components/frameworkLongBar"),
  },
  cards: {
    normal: sprite("components/cardNormal"),
    selected: sprite("components/cardSelected"),
    locked: sprite("components/cardLocked"),
    reward: sprite("components/cardNormal"),
    upgrade: sprite("components/cardSelected"),
    event: sprite("components/cardLocked"),
  },
  hud: {
    header: sprite("components/frameworkHeader"),
    level: sprite("components/frameworkGreenCard"),
    score: sprite("components/frameworkLightCard"),
    remaining: sprite("components/frameworkLongBar"),
    counter: sprite("components/frameworkHeader"),
    currency: sprite("components/frameworkLongBar"),
  },
  panels: {
    compact: sprite("components/modalCompact"),
    settings: sprite("components/modalSettings"),
    result: sprite("components/modalResult"),
    bottomNav: sprite("components/frameworkBottomNav"),
    card: sprite("components/frameworkLightCard"),
  },
  playfield: {
    handSlots: sprite("components/frameworkLongBar"),
    discardSlots: sprite("components/frameworkLightCard"),
    meldPool: sprite("components/frameworkGreenCard"),
  },
  tools: {
    shuffle: sprite("tools/shuffle"),
    undo: sprite("tools/undo"),
    vision: sprite("tools/vision"),
    discard: sprite("tools/discard"),
  },
  rewardIcons: {
    amulet: sprite("reward-icons/amulet"),
    tileBox: sprite("reward-icons/tileBox"),
    shuffle: sprite("reward-icons/shuffle"),
    compass: sprite("reward-icons/compass"),
    coinTiles: sprite("reward-icons/coinTiles"),
    coinString: sprite("reward-icons/coinString"),
    mahjongWhirl: sprite("reward-icons/mahjongWhirl"),
    honorSet: sprite("reward-icons/honorSet"),
  },
  mascot: {
    happy: sprite("mascot/happy"),
    guide: sprite("mascot/guide"),
    failed: sprite("mascot/failed"),
    idle: sprite("mascot/idle"),
  },
  tiles: {
    back: sprite("tiles/tile-back"),
  },
} as const;

export function getHulebuLovartTileSpritePath(fileName: string): string {
  return sprite(`tiles/${fileName}`);
}

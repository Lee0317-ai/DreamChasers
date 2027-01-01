export interface HulebuPortraitLayoutInput {
  width: number;
  height: number;
  cssHeight: number;
  scale: number;
}

export interface HulebuPortraitZones {
  topPlaqueY: number;
  toolY: number;
  slotY: number;
  reserveY: number;
  comboY: number;
  riverY: number;
  meldY: number;
  tableTop: number;
  tableBottom: number;
}

function scaled(value: number, scale: number): number {
  return Math.round(value * scale);
}

/** Fixed portrait bands, measured from the bottom of the Cocos UI canvas. */
export function resolveHulebuPortraitZones(layout: HulebuPortraitLayoutInput): HulebuPortraitZones {
  const scale = layout.scale;
  // T326: 牌局页整体重设计——顶栏压薄、牌桌撑大、组合按钮浮层化。
  // 底栏: 4 个功能键贴底部,槽位在其上方。
  // T328: 底栏下移留出 home indicator 安全区(按钮高 40,中心 32 → 底边 12px)。
  const toolY = scaled(32, scale);
  const slotY = scaled(88, scale);
  const reserveY = slotY + scaled(56, scale);
  // comboY 不再常驻——组合按钮改为选中牌后的浮层气泡,此值仅作浮层定位参考。
  const comboY = slotY + scaled(118, scale);
  const riverY = comboY + scaled(52, scale);
  const meldY = riverY + scaled(54, scale);
  const topPlaqueY = layout.height - scaled(42, scale);

  return {
    topPlaqueY,
    toolY,
    slotY,
    reserveY,
    comboY,
    riverY,
    meldY,
    // T326: 牌桌区域撑大——顶部只留薄顶栏,底部让位给槽位+底栏。
    tableTop: scaled(88, scale),
    tableBottom: comboY + scaled(30, scale),
  };
}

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
  // T321: 工具行上抬 4 格,宽屏预览下按钮不再贴住画布下缘。
  const toolY = scaled(29, scale);
  const slotY = scaled(80, scale);
  const reserveY = slotY + scaled(62, scale);
  const comboY = slotY + scaled(130, scale);
  const riverY = comboY + scaled(59, scale);
  const meldY = riverY + scaled(60, scale);
  const topPlaqueY = layout.height - scaled(58, scale);

  return {
    topPlaqueY,
    toolY,
    slotY,
    reserveY,
    comboY,
    riverY,
    meldY,
    tableTop: scaled(108, scale),
    tableBottom: comboY + scaled(42, scale),
  };
}

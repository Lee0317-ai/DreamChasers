import { describe, expect, test } from "vitest";
import { resolveHulebuPortraitZones } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuPortraitLayout";

describe("休闲风牌局布局", () => {
  test.each([568, 844, 900])("%i 高度下底部工具和牌槽各自独立", (cssHeight) => {
    const zones = resolveHulebuPortraitZones({ width: 390, height: 844, cssHeight, scale: 1 });
    expect(zones.toolY - 22).toBeGreaterThan(0);
    expect(zones.toolY + 22).toBeLessThan(zones.slotY - 27);
    expect(zones.reserveY - 27).toBeGreaterThan(zones.slotY + 27);
    expect(zones.comboY - 25).toBeGreaterThan(zones.reserveY + 27);
    expect(zones.riverY - 23).toBeGreaterThan(zones.comboY + 25);
    expect(zones.riverY + 23).toBeLessThan(zones.meldY - 8 - 22);
  });
});

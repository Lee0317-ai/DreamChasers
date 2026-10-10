import { describe, expect, test } from "vitest";
import { getHulebuComboFeedbackProfile } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback";

describe("胡了卜组合反馈", () => {
  test("胡牌使用强反馈并显示胡字样", () => {
    const profile = getHulebuComboFeedbackProfile("hu");

    expect(profile).not.toBeNull();
    expect(profile?.intensity).toBe("strong");
    expect(profile?.label).toBe("胡");
  });

  test("杠和补杠使用中强反馈并显示杠字样", () => {
    const gang = getHulebuComboFeedbackProfile("gang");
    const bugang = getHulebuComboFeedbackProfile("bugang");

    expect(gang?.intensity).toBe("medium");
    expect(bugang?.intensity).toBe("medium");
    expect(gang?.label).toBe("杠");
    expect(bugang?.label).toBe("杠");
  });

  test("普通组合不触发庆祝反馈", () => {
    expect(getHulebuComboFeedbackProfile("chi")).toBeNull();
    expect(getHulebuComboFeedbackProfile("peng")).toBeNull();
  });

  test("反馈参数是有限值且胡牌比杠牌更强", () => {
    const hu = getHulebuComboFeedbackProfile("hu");
    const gang = getHulebuComboFeedbackProfile("gang");

    for (const profile of [hu, gang]) {
      expect(profile).not.toBeNull();
      expect(Number.isFinite(profile?.durationSeconds)).toBe(true);
      expect(Number.isFinite(profile?.shakeAmplitude)).toBe(true);
      expect(Number.isFinite(profile?.burstScale)).toBe(true);
      expect(profile?.durationSeconds).toBeGreaterThan(0);
      expect(profile?.shakeAmplitude).toBeGreaterThan(0);
      expect(profile?.burstScale).toBeGreaterThan(1);
    }

    expect(hu?.shakeAmplitude).toBeGreaterThan(gang?.shakeAmplitude ?? 0);
    expect(hu?.burstScale).toBeGreaterThan(gang?.burstScale ?? 0);
  });
});

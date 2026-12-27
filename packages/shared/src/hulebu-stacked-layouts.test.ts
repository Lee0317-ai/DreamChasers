import { expect, test } from "vitest";
import { createHulebuRuntimeLevelForRun as level, HULEBU_MAINLINE_RUN_PROFILE as main, HULEBU_ENDLESS_RUN_PROFILE, createHulebuAdvancedRunProfile, createHulebuDailyRunProfile, getHulebuLevelIndexForRunOrder } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuLevelConfig";
import { HulebuRuntimeState, assertValidHulebuRuntimeSnapshot } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";

const profile = { ...main, layoutSeed: 42 };

test("主线第 2 至 20 关均可按牌谱打通，包含两场 Boss 的正式通关判定", () => {
  const cycle = ["peng", "chi", "gang", "hu"] as const;
  const size = { peng: 3, chi: 3, gang: 4, hu: 8 };
  for (let i = 1; i < 20; i++) {
    const config = level(i, profile);
    const state = new HulebuRuntimeState(config);
    let taken = 0, step = 0;
    while (taken < config.tiles.length) {
      const left = config.tiles.length - taken;
      // 3、4、8 张的组合无法拼出剩余 1、2、5 张，末段遇到这些余数须换组合。
      const combo = cycle.map((_, n) => cycle[(step + n) % cycle.length])
        .find(type => left >= size[type] && ![1, 2, 5].includes(left - size[type]))!;
      const group = config.tiles.slice(taken, taken + size[combo]);
      expect(group.length, config.id).toBe(size[combo]);
      for (const tile of group) expect(state.moveTileToSlot(tile.id), tile.id).toBe(true);
      const candidate = state.getComboCandidateOptions(combo).find(option => option.tileIds.length === group.length);
      expect(candidate, config.id + ":" + combo).toBeDefined();
      expect(state.executeComboByKey(candidate!.key)).toBe(true);
      taken += group.length;
      step++;
    }
    expect(state.isLevelCleared(), config.id).toBe(true);
  }
});

test("每日、无尽和高阶均在显示关序上轮换，而非循环复用基础关的牌山", () => {
  for (const p of [createHulebuDailyRunProfile("2026-11-18"), HULEBU_ENDLESS_RUN_PROFILE, createHulebuAdvancedRunProfile("south")]) {
    const seeded = { ...p, layoutSeed: 12345 };
    const draw = (order: number) => level(getHulebuLevelIndexForRunOrder(p, order), seeded, order);
    const names = Array.from({ length: 11 }, (_, n) => draw(p.startOrder + n).stackLayout);
    expect(names.every(Boolean)).toBe(true);
    expect(new Set(names.slice(0, 10)).size).toBe(10);
    expect(names[9]).not.toBe(names[10]);
    expect(draw(p.startOrder)).toEqual(draw(p.startOrder));
  }
});

test("逐款核对实际轮廓、解除遮挡和撤回；剩余牌不随取牌跳位", () => {
  const footprints = new Set<string>();
  for (let n = 0; n < 10; n++) {
    const config = level(9, profile, n + 2); // 固定 84 张，区别必须来自形状而不是牌量。
    footprints.add(JSON.stringify(config.tiles.map(t => [t.x,t.y,t.layer]).sort()));
    const state = new HulebuRuntimeState(config);
    const under = config.tiles.find(t => t.blockedBy.length && t.blockedBy.length <= 6 && t.blockedBy.every(id => !config.tiles.find(other => other.id === id)!.blockedBy.length))!;
    expect(under, config.stackLayout).toBeDefined();
    expect(state.moveTileToSlot(under.id)).toBe(false);
    const view = () => state.toSceneModel({ width: 390, height: 844 }).boardNodes;
    const before = new Map(view().map(node => [node.tileId, node.position]));
    for (const id of under.blockedBy) expect(state.moveTileToSlot(id)).toBe(true);
    expect(view().find(node => node.tileId === under.id)?.interactable).toBe(true);
    expect(state.useUndoTool()).toBe(true);
    expect(state.moveTileToSlot(under.id)).toBe(false);
    for (const node of view()) expect(node.position).toEqual(before.get(node.tileId));
  }
  expect(footprints.size).toBe(10);
});

test("正式主线：教学不变，离开教学后每十关十种，跨轮不连出", () => {
  expect(level(0, profile)).toEqual(level(0, main));
  const names = Array.from({ length: 19 }, (_, i) => level(i + 1, profile).stackLayout);
  expect(names.every(Boolean)).toBe(true);
  expect(new Set(names.slice(0, 10)).size).toBe(10);
  expect(new Set(names.slice(10)).size).toBe(9);
  expect(names[9]).not.toBe(names[10]);
  expect(names).not.toEqual(names.map((_, i) => level(i + 1, { ...profile, layoutSeed: 43 }).stackLayout));
});

test("换图不换牌谱、奖励、目标；新旧快照都能恢复", () => {
  for (let i = 1; i < 20; i++) {
    const old = level(i, main), next = level(i, profile);
    expect(next.stackLayout).toBeTruthy();
    expect(next.tiles.map(t => [t.id, t.suit, t.rank]).sort()).toEqual(old.tiles.map(t => [t.id, t.suit, t.rank]).sort());
    expect(next.bossGoals).toEqual(old.bossGoals);
    expect(next.rewardPool).toEqual(old.rewardPool);
    for (const p of [main, profile]) {
      const same = level(i, JSON.parse(JSON.stringify(p)));
      const runtime = new HulebuRuntimeState(level(i, p));
      expect(runtime.moveTileToSlot(same.tiles.find(t => !t.blockedBy.length)!.id)).toBe(true);
      const snap = runtime.exportSnapshot();
      assertValidHulebuRuntimeSnapshot(same, snap);
      expect(HulebuRuntimeState.fromSnapshot(same, snap).exportSnapshot()).toEqual(snap);
    }
  }
});

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test } from "vitest";
import { GameCoordinator } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/application/GameCoordinator";
import type { HulebuRuntimeLevelConfig } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuLevelConfig";
import * as levelConfig from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuLevelConfig";
import { ContentRepository, HULEBU_LEGACY_CONTENT_SOURCE } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/content/ContentRepository";
import { GameSession } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/GameSession";
import { RunStateMachine } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/RunStateMachine";
import { SaveService } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/persistence/SaveService";
import * as runtimeExports from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";
import { createHulebuRunRewardState, HulebuRuntimeState } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";

const source = ts.createSourceFile("Controller.ts", fs.readFileSync(path.resolve(__dirname,
  "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts"), "utf8"), ts.ScriptTarget.Latest, true);
const controller = source.statements.find((node) => ts.isClassDeclaration(node) && node.name?.text === "GameSceneController") as ts.ClassDeclaration;
const helpers = ["cloneRunRewardState", "validateRunRewardState", "validateSnapshotCountRecord", "requireSnapshotCount",
  "validateMetaUpgradeState", "isHulebuRunProfile", "isResumableRunPhase", "isResumableCoordinatorPhase",
  "validateCoordinatorChoiceContext", "getFlowLevelOrderForSnapshot", "stringArraysEqual", "isPersistableRunPhase"];
const helperSource = source.statements.filter((node) => ts.isFunctionDeclaration(node) && helpers.includes(node.name?.text ?? ""));
const constants = source.statements.filter((node) => ts.isVariableStatement(node)
  && node.declarationList.declarations.some((declaration) => ["HULEBU_BOARD_REVISION", "HULEBU_ACTIVE_RUN_STORAGE_KEY"].includes(declaration.name.getText(source))));
const selected = controller.members.filter((node) => ts.isMethodDeclaration(node) && [
  "applyCoordinatorResult", "resumeRuntimeSnapshot", "restoreCoordinatorState", "requireRunTransition", "validateActiveRunSnapshot", "createActiveRunSaveService",
].includes(node.name.getText(source)));
const code = ts.transpileModule([
  ...constants.map((node) => node.getText(source)),
  ...helperSource.map((node) => node.getText(source)),
  `class Subject {${selected.map((node) => node.getText(source)).join("\n")}}`,
  "({ Subject, cloneRunRewardState, validateRunRewardState, boardRevision: HULEBU_BOARD_REVISION });",
].join("\n"), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;

function harness(runtime: HulebuRuntimeState) {
  const { Subject, cloneRunRewardState, validateRunRewardState, boardRevision } = vm.runInNewContext(code, {
    ...levelConfig, ...runtimeExports, GameSession, GameCoordinator, RunStateMachine, SaveService, HULEBU_LEGACY_CONTENT_SOURCE,
  });
  const h = new Subject();
  const config = runtime.getLevelConfig();
  const content = new ContentRepository({
    manifest: { contentVersion: "cocos-hardcoded-v1", saveSchemaVersion: 1, levelIds: [config.id], rewardIds: [] },
    levels: [config], rewardIds: [], resolveRuntimeLevel: () => config,
  }, 1, ["cocos-hardcoded-v1"]);
  Object.assign(h, {
    runtimeState: runtime, runRewards: createHulebuRunRewardState(),
    refreshRuntimeScene() {}, hideFlowOverlay() {}, playComboFeedback() {},
    contentRepository: content, latestLayout: { width: 390, height: 844, scale: 1 },
    runArchetype: runtimeExports.createHulebuRunArchetypeState(),
    levelEventModifiers: runtimeExports.createHulebuLevelModifierState(),
    createAdvancedRunLevelModifiers: runtimeExports.createHulebuLevelModifierState,
    ensureVisualShell() {}, applySceneModel() {}, restorePendingComboChoiceOverlay() {},
  });
  return { h, cloneRunRewardState, validateRunRewardState, boardRevision };
}

function savedRun(runtime: HulebuRuntimeState) {
  const { boardRevision } = harness(runtime);
  return {
    boardRevision, runProfile: { ...levelConfig.HULEBU_MAINLINE_RUN_PROFILE }, pendingRunProfile: null,
    currentDisplayLevelOrder: 1, resumablePhase: "playing", updatedAt: "2026-11-10T00:00:00.000Z",
    runRewards: createHulebuRunRewardState(), metaUpgrades: runtimeExports.createHulebuMetaUpgradeState(),
    metaCoins: 200, runArchetypeId: "peng", selectedAdvancedAbilityId: null, eventSeenLevelOrders: [],
    runtimeSnapshot: runtime.exportSnapshot(),
    coordinatorSnapshot: new GameCoordinator(new RunStateMachine("playing.idle"), new GameSession(runtime)).snapshot(),
  };
}

function level(initialSlotOrder = ["a", "b"]): HulebuRuntimeLevelConfig {
  return {
    id: "controller-rescue", order: 1, name: "接线回归", subtitle: "", rewardPool: [],
    bossGoals: [{ type: "score_target", target: 1 }],
    defaults: { slotLimit: 3, reserveLimit: 0, shields: 1, firstProtect: false,
      tools: { undo: 1, discard: 0, shuffle: 0, vision: 0 } },
    initialSlotOrder, initialReserveOrder: [],
    tiles: [
      { id: "a", suit: "wan", rank: 1 },
      { id: "b", suit: "tiao", rank: 5 },
      { id: "incoming", suit: "tong", rank: 9 },
      { id: "next", suit: "honor", rank: 1 },
    ].map((tile) => ({ ...tile, suit: tile.suit as "wan" | "tiao" | "tong" | "honor",
      x: 0, y: 0, layer: 0, blockedBy: [], location: initialSlotOrder.includes(tile.id) ? "slot" : "board" })),
  };
}

test("真实救场与撤回结果在持久化前同步消费，且不共用快照对象", () => {
  const runtime = new HulebuRuntimeState(level());
  const coordinator = new GameCoordinator(new RunStateMachine("playing.idle"), new GameSession(runtime));
  const { h } = harness(runtime);
  const saved: unknown[] = [];
  h.persistActiveRun = () => saved.push(JSON.parse(JSON.stringify(h.runRewards.rescueUsage)));
  const rescued = coordinator.dispatch({ type: "tile.select", tileId: "incoming" });
  h.applyCoordinatorResult(rescued);
  expect(saved).toEqual([{ shieldsUsed: 1, firstProtectUsed: false }]);
  expect(h.runRewards.rescueUsage).not.toBe(rescued.snapshot!.runtime.rescueUsage);
  h.applyCoordinatorResult(coordinator.dispatch({ type: "tool.use", tool: "undo" }));
  expect(saved).toEqual([{ shieldsUsed: 1, firstProtectUsed: false }, { shieldsUsed: 0, firstProtectUsed: false }]);
});

test("先同步消费再进入过关流程，卸载旧runtime也不丢失本轮消耗", () => {
  const config = level(["a", "b", "incoming"]);
  config.tiles = config.tiles.slice(0, 3);
  config.tiles.forEach((tile) => { tile.suit = "wan"; tile.rank = 1; });
  const rewards = createHulebuRunRewardState();
  rewards.rescueUsage = { shieldsUsed: 1, firstProtectUsed: true };
  const runtime = new HulebuRuntimeState(config, rewards);
  const coordinator = new GameCoordinator(new RunStateMachine("playing.idle"), new GameSession(runtime));
  const { h } = harness(runtime);
  const seen: unknown[] = [];
  h.showClearOverlay = () => {
    seen.push(JSON.parse(JSON.stringify(h.runRewards.rescueUsage)));
    h.runtimeState = null;
  };
  h.persistActiveRun = () => seen.push(JSON.parse(JSON.stringify(h.runRewards.rescueUsage)));
  const cleared = coordinator.dispatch({ type: "combo.execute", combo: "peng" });
  expect(cleared.events).toContainEqual({ type: "level.cleared" });
  h.applyCoordinatorResult(cleared);
  expect(seen).toEqual([{ shieldsUsed: 1, firstProtectUsed: true }, { shieldsUsed: 1, firstProtectUsed: true }]);
});

test("没有游戏快照的流程结果不会重置本轮救场消费", () => {
  const { h } = harness(new HulebuRuntimeState(level()));
  h.runRewards.rescueUsage = { shieldsUsed: 2, firstProtectUsed: true };
  h.persistActiveRun = () => {};
  h.applyCoordinatorResult(new GameCoordinator(new RunStateMachine("bossIntro")).dispatch({ type: "reward.choose", rewardId: "invalid" }));
  expect(h.runRewards.rescueUsage).toEqual({ shieldsUsed: 2, firstProtectUsed: true });
});

test("存档克隆保留消费且隔离对象，旧档缺字段时补零", () => {
  const { cloneRunRewardState } = harness(new HulebuRuntimeState(level()));
  const state = createHulebuRunRewardState();
  state.rescueUsage = { shieldsUsed: 2, firstProtectUsed: true };
  const cloned = cloneRunRewardState(state);
  state.rescueUsage.shieldsUsed = 3;
  expect(cloned.rescueUsage).toEqual({ shieldsUsed: 2, firstProtectUsed: true });
  delete state.rescueUsage;
  expect(cloneRunRewardState(state).rescueUsage).toEqual({ shieldsUsed: 0, firstProtectUsed: false });
});

test.each([null, {}, { shieldsUsed: -1, firstProtectUsed: false },
  { shieldsUsed: 0.5, firstProtectUsed: false }, { shieldsUsed: "1", firstProtectUsed: false },
  { shieldsUsed: 0, firstProtectUsed: "false" }])("存档拒绝非法本轮消费：%j", (usage) => {
  const { validateRunRewardState } = harness(new HulebuRuntimeState(level()));
  const state = { ...createHulebuRunRewardState(), rescueUsage: usage };
  expect(() => validateRunRewardState(state, new Set())).toThrow(/rescueUsage/);
});

test("存档接受有效消费和缺失消费字段的旧档", () => {
  const { validateRunRewardState } = harness(new HulebuRuntimeState(level()));
  const state = createHulebuRunRewardState();
  state.rescueUsage = { shieldsUsed: 2, firstProtectUsed: true };
  expect(() => validateRunRewardState(state, new Set())).not.toThrow();
  delete state.rescueUsage;
  expect(() => validateRunRewardState(state, new Set())).not.toThrow();
});

test("恢复旧满槽对局会先自动救场并保存消费，不让玩家被迫使用弃牌", () => {
  const runtime = new HulebuRuntimeState(level(["a", "b", "incoming"]));
  const snapshot = savedRun(runtime);
  const { h } = harness(runtime);
  const persisted: unknown[] = [];
  h.persistActiveRun = () => persisted.push({
    usage: { ...h.runRewards.rescueUsage },
    runtime: h.gameCoordinator.snapshot().sessionSnapshot.runtime,
  });
  h.resumeRuntimeSnapshot(snapshot);
  expect(h.runtimeState.exportSnapshot().slot).toHaveLength(2);
  expect(h.runtimeState.getShieldCount()).toBe(0);
  expect(persisted).toMatchObject([{ usage: { shieldsUsed: 1, firstProtectUsed: false } }]);
  const recovered = (persisted[0] as { runtime: ReturnType<HulebuRuntimeState["exportSnapshot"]> }).runtime;
  expect(recovered.slot).toHaveLength(2);
  expect(recovered.rescueUsage).toEqual({ shieldsUsed: 1, firstProtectUsed: false });
  expect(snapshot.runtimeSnapshot.slot).toHaveLength(3);
});

test("恢复时不消费可用组合的护符，也不改写未满槽存档", () => {
  for (const initialSlot of [["a", "b"], ["a", "b", "incoming"]]) {
    const config = level(initialSlot);
    if (initialSlot.length === 3) {
      config.tiles.slice(0, 3).forEach((tile) => { tile.suit = "wan"; tile.rank = 1; });
    }
    const runtime = new HulebuRuntimeState(config);
    const snapshot = savedRun(runtime);
    const { h } = harness(runtime);
    let writes = 0;
    h.persistActiveRun = () => { writes += 1; };
    h.resumeRuntimeSnapshot(snapshot);
    expect(h.runtimeState.exportSnapshot()).toEqual(snapshot.runtimeSnapshot);
    expect(writes).toBe(0);
  }
});

test("满槽旧档没有可执行的救场操作时恢复失败结算，不留在无法操作的牌桌", () => {
  const config = level(["a", "b", "incoming"]);
  config.defaults.shields = 0;
  config.defaults.tools.vision = 1;
  const runtime = new HulebuRuntimeState(config);
  const snapshot = savedRun(runtime);
  delete (snapshot.runtimeSnapshot as { history?: unknown }).history;
  delete (snapshot.coordinatorSnapshot.sessionSnapshot!.runtime as { history?: unknown }).history;
  const { h } = harness(runtime);
  const failures: string[] = [];
  let writes = 0;
  h.showFailureOverlay = () => {
    h.gamePhase = "failed";
    failures.push(h.runStateMachine.phase);
  };
  h.persistActiveRun = () => { writes += 1; };
  h.resumeRuntimeSnapshot(snapshot);
  expect(h.runtimeState.isDeadlocked()).toBe(true);
  expect(h.runtimeState.exportSnapshot().tools.undo).toBe(0);
  expect(failures).toEqual(["failed"]);
  expect(h.gamePhase).toBe("failed");
  expect(writes).toBe(0);
});

test("满槽弃牌选择态恢复时先使用护符，退出弃牌选择且不消耗弃牌", () => {
  const config = level(["a", "b", "incoming"]);
  config.defaults.tools.discard = 1;
  const runtime = new HulebuRuntimeState(config);
  const snapshot = {
    ...savedRun(runtime),
    coordinatorSnapshot: new GameCoordinator(new RunStateMachine("playing.discardChoosing"), new GameSession(runtime)).snapshot(),
  };
  const { h } = harness(runtime);
  const persisted: unknown[] = [];
  h.persistActiveRun = () => persisted.push(h.gameCoordinator.snapshot());
  h.resumeRuntimeSnapshot(snapshot);
  const restored = h.runtimeState.exportSnapshot();
  expect(restored.slot).toHaveLength(2);
  expect(restored.tools.discard).toBe(1);
  expect(restored.river).toEqual([]);
  expect(restored.rescueUsage).toEqual({ shieldsUsed: 1, firstProtectUsed: false });
  expect(h.runStateMachine.phase).toBe("playing.idle");
  expect(persisted).toMatchObject([{ phase: "playing.idle", sessionSnapshot: { runtime: { tools: { discard: 1 } } } }]);
  expect(h.gameCoordinator.dispatch({ type: "slot.discard", slotIndex: 0 }).accepted).toBe(false);
});

test.each([["a", "b"], ["a", "b", "incoming"]])("没有自动救场的合法弃牌选择态仍可恢复：%j", (...initialSlot) => {
  const config = level(initialSlot);
  config.defaults.shields = 0;
  config.defaults.tools.discard = 1;
  const runtime = new HulebuRuntimeState(config);
  const snapshot = {
    ...savedRun(runtime),
    coordinatorSnapshot: new GameCoordinator(new RunStateMachine("playing.discardChoosing"), new GameSession(runtime)).snapshot(),
  };
  const { h } = harness(runtime);
  let writes = 0;
  h.persistActiveRun = () => { writes += 1; };
  h.resumeRuntimeSnapshot(snapshot);
  expect(h.runStateMachine.phase).toBe("playing.discardChoosing");
  expect(h.runtimeState.exportSnapshot()).toEqual(snapshot.runtimeSnapshot);
  expect(writes).toBe(0);
  expect(h.gameCoordinator.dispatch({ type: "slot.discard", slotIndex: 0 }).accepted).toBe(true);
});

test("当前格式旧存档缺少救场消费字段时仍能加载，不被误隔离", () => {
  const runtime = new HulebuRuntimeState(level());
  const snapshot = savedRun(runtime);
  delete snapshot.runRewards.rescueUsage;
  delete snapshot.runtimeSnapshot.rescueUsage;
  delete snapshot.coordinatorSnapshot.sessionSnapshot!.runtime.rescueUsage;
  const primary = JSON.stringify({
    schemaVersion: 1, contentVersion: "cocos-hardcoded-v1", savedAt: snapshot.updatedAt, value: snapshot,
  });
  const bytes = new Map([["hulebu-cocos-active-run", primary]]);
  const storage = {
    getItem: (key: string) => bytes.get(key) ?? null,
    setItem: (key: string, value: string) => { bytes.set(key, value); },
    removeItem: (key: string) => { bytes.delete(key); },
  };
  const { h } = harness(runtime);
  const loaded = h.createActiveRunSaveService(storage).load();
  expect(loaded.status).toBe("loaded");
  expect(bytes.get("hulebu-cocos-active-run")).toBe(primary);
  expect(bytes.size).toBe(1);
  expect(loaded.value.coordinatorSnapshot.sessionSnapshot.runtime.rescueUsage).toEqual({ shieldsUsed: 0, firstProtectUsed: false });
});

test("兼容旧字段不会掩盖两份运行快照的真实差异", () => {
  const runtime = new HulebuRuntimeState(level());
  const snapshot = savedRun(runtime);
  delete snapshot.runtimeSnapshot.rescueUsage;
  delete snapshot.coordinatorSnapshot.sessionSnapshot!.runtime.rescueUsage;
  snapshot.coordinatorSnapshot.sessionSnapshot!.runtime.score = 99;
  const { h } = harness(runtime);
  expect(() => h.validateActiveRunSnapshot(snapshot)).toThrow(/does not match/);
});

test("事件修饰随真实控制器续局恢复，不重复发放道具且撤回仍保留事件", () => {
  const config = level();
  config.defaults.slotLimit = 4;
  config.defaults.tools.vision = 2;
  const modifiers = runtimeExports.applyHulebuSpecialEventToLevelState(
    runtimeExports.createHulebuLevelModifierState(), "old_tile_box",
  );
  const runtime = new HulebuRuntimeState(config, createHulebuRunRewardState(), modifiers);
  runtime.moveTileToSlot("incoming");
  const snapshot = savedRun(runtime);
  const { h } = harness(runtime);
  h.resumeRuntimeSnapshot(snapshot);
  expect(h.runtimeState.exportSnapshot().tools.undo).toBe(2);
  expect(h.runtimeState.toSceneModel(h.latestLayout).hud.toolText).toContain("事 1");
  expect(h.gameCoordinator.dispatch({ type: "tool.use", tool: "undo" }).accepted).toBe(true);
  expect(h.runtimeState.exportSnapshot().slot).toEqual(["a", "b"]);
  expect(h.runtimeState.exportSnapshot().tools.undo).toBe(1);
  expect(h.runtimeState.toSceneModel(h.latestLayout).hud.toolText).toContain("事 1");
});

test("禁用看山的事件状态与两份存档一致，导出对象不泄漏可变引用", () => {
  const config = level();
  config.defaults.tools.vision = 2;
  const modifiers = runtimeExports.applyHulebuSpecialEventToLevelState(
    runtimeExports.createHulebuLevelModifierState(), "dark_table",
  );
  const runtime = new HulebuRuntimeState(config, createHulebuRunRewardState(), modifiers);
  const snapshot = savedRun(runtime);
  const { h } = harness(runtime);
  expect(() => h.validateActiveRunSnapshot(snapshot)).not.toThrow();
  h.resumeRuntimeSnapshot(snapshot);
  const exported = h.runtimeState.exportSnapshot();
  expect(exported.levelModifiers).toEqual(modifiers);
  expect(exported.tools.vision).toBe(0);
  expect(h.gameCoordinator.dispatch({ type: "tool.use", tool: "vision" }).accepted).toBe(false);
  exported.levelModifiers.activeEventIds.push("external");
  exported.levelModifiers.toolLocks.vision = false;
  expect(h.runtimeState.exportSnapshot().levelModifiers).toEqual(modifiers);
  expect(snapshot.coordinatorSnapshot.sessionSnapshot!.runtime).toEqual(snapshot.runtimeSnapshot);
});

test("缺少事件字段的旧档仍能加载且保留已保存的道具数量", () => {
  const runtime = new HulebuRuntimeState(level());
  const snapshot = savedRun(runtime);
  delete (snapshot.runtimeSnapshot as { levelModifiers?: unknown }).levelModifiers;
  delete (snapshot.coordinatorSnapshot.sessionSnapshot!.runtime as { levelModifiers?: unknown }).levelModifiers;
  const { h } = harness(runtime);
  expect(() => h.validateActiveRunSnapshot(snapshot)).not.toThrow();
  h.resumeRuntimeSnapshot(snapshot);
  expect(h.runtimeState.exportSnapshot().tools).toEqual(snapshot.runtimeSnapshot.tools);
  expect(h.runtimeState.toSceneModel(h.latestLayout).hud.toolText).toContain("事 0");
});

test.each([
  null, {},
  { ...runtimeExports.createHulebuLevelModifierState(), activeEventIds: ["dark_table", "dark_table"] },
  { ...runtimeExports.createHulebuLevelModifierState(), activeEventIds: [42] },
  { ...runtimeExports.createHulebuLevelModifierState(), coinBonus: -1 },
  { ...runtimeExports.createHulebuLevelModifierState(), toolBonus: { shuffle: 0, undo: "1", discard: 0, vision: 0 } },
  { ...runtimeExports.createHulebuLevelModifierState(), toolLocks: { vision: "true" } },
  { ...runtimeExports.createHulebuLevelModifierState(), toolLocks: { unknown: true } },
])("拒绝损坏的事件修饰快照：%j", (levelModifiers) => {
  const runtime = new HulebuRuntimeState(level());
  const snapshot = { ...runtime.exportSnapshot(), levelModifiers };
  expect(() => runtimeExports.assertValidHulebuRuntimeSnapshot(level(), snapshot)).toThrow(/levelModifiers/);
});

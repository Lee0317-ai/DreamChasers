import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test, vi } from "vitest";
import { GameCoordinator } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/application/GameCoordinator";
import { HULEBU_META_FLOW_UI } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuMetaFlowUiCatalog";
import { HULEBU_SEASIDE_UI_SPRITES } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog";
import * as levelConfig from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuLevelConfig";
import { ContentRepository, HULEBU_LEGACY_CONTENT_SOURCE } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/content/ContentRepository";
import { GameSession } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/GameSession";
import { RunStateMachine, type RunPhase } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/RunStateMachine";
import { SaveService } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/persistence/SaveService";
import * as runtimeExports from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";

const ACTIVE_RUN_KEY = "hulebu-cocos-active-run";
const META_PROFILE_KEY = "hulebu-cocos-meta-profile";
const SETTLEMENT_KEY = "hulebu-cocos-last-settlement";
const META_PROGRESS_KEY = "hulebu-cocos-meta-progress";
const ACHIEVEMENTS_KEY = "hulebu-cocos-achievements";

// 只替换渲染、音频和联网边界；流程、存档提交及奖励计算均执行真实代码。
const source = ts.createSourceFile("Controller.ts", fs.readFileSync(path.resolve(__dirname,
  "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts"), "utf8"), ts.ScriptTarget.Latest, true);
const controller = source.statements.filter(ts.isClassDeclaration)
  .find((node) => node.name?.text === "GameSceneController")!;
const constantNames = [
  "HULEBU_RUN_COMPLETE_META_COIN_REWARD", "HULEBU_BOARD_REVISION",
  "HULEBU_ACTIVE_RUN_STORAGE_KEY", "HULEBU_META_PROFILE_STORAGE_KEY",
  "HULEBU_LAST_SETTLEMENT_STORAGE_KEY", "HULEBU_META_PROGRESS_STORAGE_KEY",
  "HULEBU_ACHIEVEMENTS_STORAGE_KEY", "HULEBU_TUTORIAL_LEVEL_COUNT",
  "HULEBU_META_INITIAL_COINS", "HULEBU_ACHIEVEMENTS",
  "HULEBU_META_UPGRADE_OPTIONS", "HULEBU_META_UPGRADE_COSTS", "HULEBU_META_UPGRADE_MAX_LEVELS",
  "CASUAL_INK", "CASUAL_PANEL", "CASUAL_OUTLINE", "HULEBU_META_FLOW_MUTED",
];
const constants = source.statements.filter(ts.isVariableStatement)
  .flatMap((node) => node.declarationList.declarations)
  .filter((node) => constantNames.includes(node.name.getText(source)))
  .map((node) => `const ${node.getText(source)};`);
const helperNames = [
  "cloneRunRewardState", "cloneMetaUpgradeState", "createDefaultMetaProgressSnapshot",
  "mergeAchievementSnapshot", "getHigherAdvancedTier", "validateRunRewardState",
  "validateSnapshotCountRecord", "requireSnapshotCount", "validateMetaUpgradeState",
  "isHulebuRunProfile", "isResumableRunPhase", "isResumableCoordinatorPhase",
  "validateCoordinatorChoiceContext", "getFlowLevelOrderForSnapshot",
  "stringArraysEqual", "isPersistableRunPhase", "mapAccountLevelToAdvancedTier",
  "createDefaultMetaProfileSnapshot", "mapAdvancedTierToAccountLevel",
  "mergeNumberMaps", "pickLatestAccountActiveRun", "createCocosAccountActiveRunPayload",
  "stripHudPrefix",
];
const helpers = source.statements.filter((node) => ts.isFunctionDeclaration(node)
  && helperNames.includes(node.name?.text ?? ""));
const methodNames = [
  "pickReward", "pickSpecialEvent", "selectRewardChoice", "confirmSelectedReward",
  "startNextLevel", "startLevel", "getDisplayLevelOrderForFlow", "createAdvancedRunLevelModifiers",
  "showEventOverlay", "resumeEventPhase",
  "attachRuntimeState", "detachRuntimeState", "prepareCoordinatorForDetach",
  "prepareCoordinatorForLevel", "requireRunTransition", "restoreCoordinatorState",
  "showRunCompleteOverlay", "hideMascotGuide", "persistActiveRun", "commitActiveRun",
  "getResumableRunPhase", "clearActiveRun", "createActiveRunSaveService", "validateActiveRunSnapshot",
  "persistMetaProfile", "persistMetaProgress", "persistLastSettlement", "formatSettlementSummaryText",
  "persistAchievements", "buildAchievementUnlocks", "createAchievementTimestamp",
  "resumeSettlementPhase", "resumeActiveRun", "resolveAdvancedAbilityById",
  "resumePendingSettlement", "showSettlementRetryNotice", "startRunWithProfile",
  "startDailyRun", "applyMetaUpgrades", "upgradeMetaAxis", "getMetaUpgradeCost",
  "completeRunArchetypeSelection", "selectRunArchetype", "applySelectedAdvancedAbilityRewards",
  "getMetaUpgradeValue", "startTutorialReplay", "showLobbyOverlay", "returnToLobby",
  "syncAccountProgressOnLobbyEntry", "applyMergedAccountProgress", "decodeAccountActiveRunSnapshot",
  "migrateLegacyActiveRunSnapshot",
  "hydrateAccountProgress", "mergeLocalAndAccountProgress", "createAccountProgressPayload",
  "loadActiveRunSnapshot", "readLastSettlementSnapshot", "readMetaProgressSnapshot",
  "readMetaProfileSnapshot", "readAchievementSnapshot",
  "handleTileClick", "applyCoordinatorResult", "continueAfterClear", "showClearOverlay",
  "resumeRuntimeSnapshot", "resumeClearedPhase", "refreshRuntimeScene", "restorePendingComboChoiceOverlay",
];
const methods = controller.members.filter((node) => ts.isMethodDeclaration(node)
  && methodNames.includes(node.name.getText(source)));
const code = ts.transpileModule([
  ...constants,
  ...helpers.map((node) => node.getText(source)),
  `class Subject {${methods.map((node) => node.getText(source)).join("\n")}}`,
  "({ Subject, createDefaultMetaProgressSnapshot });",
].join("\n"), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;

function harness(phase: RunPhase = "encounterCleared") {
  const bytes = new Map<string, string>();
  const storage = {
    getItem: vi.fn((key: string) => bytes.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => { bytes.set(key, value); }),
    removeItem: vi.fn((key: string) => { bytes.delete(key); }),
  };
  const { Subject, createDefaultMetaProgressSnapshot } = vm.runInNewContext(code, {
    ...levelConfig, ...runtimeExports, GameCoordinator, GameSession, RunStateMachine,
    SaveService, HULEBU_LEGACY_CONTENT_SOURCE, HULEBU_META_FLOW_UI, HULEBU_SEASIDE_UI_SPRITES,
    scaleLayoutValue: (value: number) => value,
    sys: { localStorage: storage }, Color: class {}, LabelOutline: class {}, console: { log() {}, warn() {} },
  });
  const h = new Subject();
  const runStateMachine = new RunStateMachine(phase);
  Object.assign(h, {
    runStateMachine, gameCoordinator: new GameCoordinator(runStateMachine),
    contentRepository: new ContentRepository(HULEBU_LEGACY_CONTENT_SOURCE, 1, [
      HULEBU_LEGACY_CONTENT_SOURCE.manifest.contentVersion,
    ]),
    runtimeState: null, runProfile: { ...levelConfig.HULEBU_MAINLINE_RUN_PROFILE },
    currentDisplayLevelOrder: 20, currentLevelIndex: 19, gamePhase: "cleared",
    pendingRunProfile: null, pendingRewardLevelIndex: null, pendingEventLevelIndex: null,
    selectedRewardId: null, selectedAdvancedAbility: null, eventSeenLevelOrders: new Set<number>(),
    runRewards: runtimeExports.createHulebuRunRewardState(),
    runArchetype: runtimeExports.createHulebuRunArchetypeState(),
    levelEventModifiers: runtimeExports.createHulebuLevelModifierState(),
    metaUpgrades: runtimeExports.createHulebuMetaUpgradeState(), metaCoins: 200,
    metaProgress: createDefaultMetaProgressSnapshot(), achievements: {},
    activeRunSnapshot: null, lastSettlementSnapshot: null,
    activeRunStorageBlocked: false, tutorialReplayMode: false,
    latestLayout: { width: 390, height: 844, scale: 1 },
    audioService: { playSfx: vi.fn(), cancelEffects: vi.fn() },
    queueAccountProgressPush: vi.fn(),
    stopComboFeedback: vi.fn(), hideFlowOverlay: vi.fn(), ensureVisualShell: vi.fn(),
    applySceneModel: vi.fn(), prepareFlowOverlay: vi.fn(() => ({})),
    drawMetaFlowBackdrop: vi.fn(), drawMetaFlowSprite: vi.fn(() => ({})),
    // T316: 标题描边与星星节点要可赋值,桩返回带 node 的最小对象。
    drawMetaFlowLabel: vi.fn(() => ({ node: { getComponent: () => null, addComponent: () => ({}) } })),
    drawMetaFlowButton: vi.fn(), renderRewardOverlay: vi.fn(), renderEventOverlay: vi.fn(),
    popInNode: vi.fn(), dropInNode: vi.fn(), applyCreamOutline: vi.fn(),
    showMetaFlowNotice: vi.fn(), showMetaUpgradeOverlay: vi.fn(),
    persistDailyParticipation: vi.fn(), canUseAccountProgressSync: vi.fn(() => true),
    hydrateAccountProgress: vi.fn(Subject.prototype.hydrateAccountProgress),
    fetchAccountProgress: vi.fn(async () => "guest"), refreshAccountSyncOverlay: vi.fn(),
  });
  h.showRunArchetypeOverlay = vi.fn(() => h.persistActiveRun());
  h.activeRunSaveService = h.createActiveRunSaveService(storage);
  return { h, bytes, storage };
}

function choiceHarness(kind: "reward" | "event") {
  const result = harness(kind === "reward" ? "rewardChoice" : "eventChoice");
  const { h } = result;
  h.gamePhase = kind;
  h.currentDisplayLevelOrder = kind === "reward" ? 3 : 5;
  h.currentLevelIndex = h.currentDisplayLevelOrder - 1;
  h.pendingRewardLevelIndex = kind === "reward" ? 4 : null;
  h.pendingEventLevelIndex = kind === "event" ? 6 : null;
  h.gameCoordinator.updateContext({
    targetLevelOrder: kind === "reward" ? 4 : 6,
    rewardCandidateIds: kind === "reward" ? ["coin_plus_20", "shield_plus_1"] : [],
    eventOptionIds: kind === "event" ? ["old_player", "old_tile_box"] : [],
  });
  return result;
}

test.each(["reserve_plus_1", "unknown_reward", ""])("奖励拒绝非当前候选，不应用或推进：%j", (rewardId) => {
  const { h, bytes } = choiceHarness("reward");
  const before = h.gameCoordinator.snapshot();

  h.pickReward(rewardId);

  expect(h.runRewards).toEqual(runtimeExports.createHulebuRunRewardState());
  expect(h.gameCoordinator.snapshot()).toEqual(before);
  expect(h.runtimeState).toBeNull();
  expect(h.currentDisplayLevelOrder).toBe(3);
  expect(h.audioService.playSfx).not.toHaveBeenCalled();
  expect(bytes.size).toBe(0);
});

test("不在奖励页面时，即使候选合法也不能确认", () => {
  const { h, bytes } = choiceHarness("reward");
  const before = h.gameCoordinator.snapshot();
  h.gamePhase = "playing";

  h.pickReward("coin_plus_20");

  expect(h.runRewards.startingCoins).toBe(0);
  expect(h.runRewards.pickedRewards).toEqual([]);
  expect(h.gameCoordinator.snapshot()).toEqual(before);
  expect(h.audioService.playSfx).not.toHaveBeenCalled();
  expect(bytes.size).toBe(0);
});

test("合法奖励只应用一次，重复确认原候选或另一个候选都不再次推进", () => {
  const { h, storage } = choiceHarness("reward");
  const startNextLevel = vi.spyOn(h, "startNextLevel");
  h.pickReward("coin_plus_20");
  const runtime = h.runtimeState;
  const after = h.gameCoordinator.snapshot();
  const writes = storage.setItem.mock.calls.length;

  h.pickReward("coin_plus_20");
  h.pickReward("shield_plus_1");

  expect(h.runRewards).toMatchObject({ startingCoins: 20, shieldBonus: 0, pickedRewards: ["coin_plus_20"] });
  expect(runtime.exportSnapshot().coins).toBe(20);
  expect(h.runtimeState).toBe(runtime);
  expect(h.gamePhase).toBe("playing");
  expect(h.currentDisplayLevelOrder).toBe(4);
  expect(h.currentLevelIndex).toBe(3);
  expect(h.pendingRewardLevelIndex).toBeNull();
  expect(after).toMatchObject({ phase: "playing.idle", context: { targetLevelOrder: null, rewardCandidateIds: [], eventOptionIds: [] } });
  expect(h.gameCoordinator.snapshot()).toEqual(after);
  expect(startNextLevel).toHaveBeenCalledExactlyOnceWith(4);
  expect(h.audioService.playSfx).toHaveBeenCalledExactlyOnceWith("reward");
  expect(storage.setItem.mock.calls.length).toBe(writes);
});

test("奖励卡必须先选中合法候选，确认按钮重复点击也只领取一次", () => {
  const { h } = choiceHarness("reward");
  h.confirmSelectedReward();
  h.selectRewardChoice("reserve_plus_1");
  expect(h.selectedRewardId).toBeNull();
  expect(h.runRewards.pickedRewards).toEqual([]);

  h.selectRewardChoice("coin_plus_20");
  h.selectRewardChoice("coin_plus_20");
  expect(h.selectedRewardId).toBe("coin_plus_20");
  expect(h.renderRewardOverlay).toHaveBeenCalledTimes(1);
  expect(h.runRewards.pickedRewards).toEqual([]);
  h.confirmSelectedReward();
  h.confirmSelectedReward();

  expect(h.runRewards.startingCoins).toBe(20);
  expect(h.runRewards.pickedRewards).toEqual(["coin_plus_20"]);
  expect(h.currentDisplayLevelOrder).toBe(4);
  expect(h.audioService.playSfx).toHaveBeenCalledTimes(1);
});

test.each(["dark_table", "unknown_event", ""])("事件拒绝非当前候选，不应用或推进：%j", (eventId) => {
  const { h, bytes } = choiceHarness("event");
  const before = h.gameCoordinator.snapshot();

  h.pickSpecialEvent(eventId);

  expect(h.levelEventModifiers).toEqual(runtimeExports.createHulebuLevelModifierState());
  expect(h.eventSeenLevelOrders.size).toBe(0);
  expect(h.gameCoordinator.snapshot()).toEqual(before);
  expect(h.runtimeState).toBeNull();
  expect(h.currentDisplayLevelOrder).toBe(5);
  expect(h.audioService.playSfx).not.toHaveBeenCalled();
  expect(bytes.size).toBe(0);
});

test.each([
  { clearedOrder: 9, targetOrder: 10, rewardId: "vision_plus_1", candidates: ["vision_plus_1", "first_protect_shield", "peng_score_plus_10"] },
  { clearedOrder: 13, targetOrder: 14, rewardId: "reserve_plus_1", candidates: ["reserve_plus_1", "shuffle_plus_1", "chi_score_plus_8"] },
])("第 $clearedOrder 关领奖后进入事件，刷新与重复确认不会重领或丢失救场消耗", ({ clearedOrder, targetOrder, rewardId, candidates }) => {
  const { h, bytes, storage } = choiceHarness("reward");
  h.currentDisplayLevelOrder = clearedOrder;
  h.currentLevelIndex = clearedOrder - 1;
  h.pendingRewardLevelIndex = targetOrder;
  h.runRewards.shieldBonus = 1;
  h.runRewards.pickedRewards = ["shield_plus_1"];
  h.runRewards.rescueUsage = { shieldsUsed: 1, firstProtectUsed: false };
  const retainedRuntime = new runtimeExports.HulebuRuntimeState(
    h.contentRepository.createRuntimeLevel(clearedOrder - 1, h.runProfile, clearedOrder),
    h.runRewards,
  );
  h.activeRunSnapshot = { runtimeSnapshot: retainedRuntime.exportSnapshot() };
  h.gameCoordinator.updateContext({ targetLevelOrder: targetOrder, rewardCandidateIds: candidates });

  h.pickReward(rewardId);

  const eventSnapshot = h.gameCoordinator.snapshot();
  expect(eventSnapshot).toMatchObject({
    phase: "eventChoice", sessionSnapshot: null,
    context: { targetLevelOrder: targetOrder, rewardCandidateIds: [], pendingCombo: null },
  });
  expect(eventSnapshot.context.eventOptionIds).toHaveLength(3);
  expect(h.gamePhase).toBe("event");
  expect(h.runtimeState).toBeNull();
  expect(h.runRewards).toMatchObject({
    pickedRewards: ["shield_plus_1", rewardId],
    rescueUsage: { shieldsUsed: 1, firstProtectUsed: false },
  });
  expect(JSON.parse(bytes.get(ACTIVE_RUN_KEY)!)).toMatchObject({ value: { resumablePhase: "event" } });
  const writes = storage.setItem.mock.calls.length;
  h.pickReward(rewardId);
  h.pickReward(candidates[1]);
  expect(storage.setItem.mock.calls.length).toBe(writes);
  expect(h.runRewards.pickedRewards).toEqual(["shield_plus_1", rewardId]);

  const restored = harness();
  bytes.forEach((value, key) => restored.bytes.set(key, value));
  restored.h.resumeActiveRun();

  expect(restored.h.gamePhase).toBe("event");
  expect(restored.h.pendingEventLevelIndex).toBe(targetOrder);
  expect(restored.h.gameCoordinator.snapshot()).toEqual(eventSnapshot);
  expect(restored.h.runRewards).toEqual(h.runRewards);
  restored.h.pickReward(rewardId);
  restored.h.pickSpecialEvent(eventSnapshot.context.eventOptionIds[0]);
  expect(restored.h.gamePhase).toBe("playing");
  expect(restored.h.currentDisplayLevelOrder).toBe(targetOrder);
  expect(restored.h.runRewards.pickedRewards).toEqual(["shield_plus_1", rewardId]);
  expect(restored.h.runtimeState.exportSnapshot().rescueUsage).toEqual({ shieldsUsed: 1, firstProtectUsed: false });
  expect(restored.h.gameCoordinator.snapshot()).toMatchObject({
    phase: "playing.idle", context: { targetLevelOrder: null, rewardCandidateIds: [], eventOptionIds: [] },
  });
});

test("不在事件页面时，即使候选合法也不能确认", () => {
  const { h, bytes } = choiceHarness("event");
  const before = h.gameCoordinator.snapshot();
  h.gamePhase = "playing";

  h.pickSpecialEvent("old_player");

  expect(h.levelEventModifiers).toEqual(runtimeExports.createHulebuLevelModifierState());
  expect(h.eventSeenLevelOrders.size).toBe(0);
  expect(h.gameCoordinator.snapshot()).toEqual(before);
  expect(h.audioService.playSfx).not.toHaveBeenCalled();
  expect(bytes.size).toBe(0);
});

test("合法事件只应用一次，重复确认不重建牌局或记录下一关事件", () => {
  const { h, storage } = choiceHarness("event");
  const startLevel = vi.spyOn(h, "startLevel");
  h.pickSpecialEvent("old_player");
  const runtime = h.runtimeState;
  const after = h.gameCoordinator.snapshot();
  const writes = storage.setItem.mock.calls.length;

  h.pickSpecialEvent("old_player");
  h.pickSpecialEvent("old_tile_box");

  expect(runtime.exportSnapshot().coins).toBe(20);
  expect(h.runtimeState).toBe(runtime);
  expect(h.gamePhase).toBe("playing");
  expect(h.currentDisplayLevelOrder).toBe(6);
  expect(h.pendingEventLevelIndex).toBeNull();
  expect([...h.eventSeenLevelOrders]).toEqual([6]);
  expect(h.levelEventModifiers).toEqual(runtimeExports.createHulebuLevelModifierState());
  expect(after).toMatchObject({ phase: "playing.idle", context: { targetLevelOrder: null, rewardCandidateIds: [], eventOptionIds: [] } });
  expect(h.gameCoordinator.snapshot()).toEqual(after);
  expect(startLevel).toHaveBeenCalledExactlyOnceWith(6);
  expect(h.audioService.playSfx).toHaveBeenCalledExactlyOnceWith("reward");
  expect(storage.setItem.mock.calls.length).toBe(writes);
});

test("首次结算先提交检查点，再奖励一百二十铜钱并持久化结算", () => {
  const { h, bytes, storage } = harness();
  h.showRunCompleteOverlay();

  expect(h.runStateMachine.phase).toBe("settlement");
  expect(h.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
  expect(h.metaCoins).toBe(320);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
  expect(JSON.parse(bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ reachedLevelOrder: 20, metaCoinsEarned: 120, pickedRewards: 0 });
  expect(JSON.parse(bytes.get(META_PROGRESS_KEY)!)).toMatchObject({ bestMainlineLevel: 20 });
  expect(JSON.parse(bytes.get(ACHIEVEMENTS_KEY)!)).toMatchObject({
    "mainline-first-clear": expect.any(String), "boss-hulebu-king": expect.any(String),
  });
  const primaryWrite = storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)!;
  expect(JSON.parse(primaryWrite[1]).value).toMatchObject({
    resumablePhase: "settlement", metaCoins: 200, coordinatorSnapshot: { phase: "settlement" },
  });
  const writeKeys = storage.setItem.mock.calls.map(([key]) => key);
  expect(writeKeys).toEqual([`${ACTIVE_RUN_KEY}.tmp`, ACTIVE_RUN_KEY, META_PROFILE_KEY, SETTLEMENT_KEY, META_PROGRESS_KEY, ACHIEVEMENTS_KEY]);
  const clearIndex = storage.removeItem.mock.calls.findIndex(([key]) => key === ACTIVE_RUN_KEY);
  expect(clearIndex).toBeGreaterThanOrEqual(0);
  expect(storage.removeItem.mock.invocationCallOrder[clearIndex]).toBeGreaterThan(storage.setItem.mock.invocationCallOrder.at(-1)!);
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(h.activeRunSnapshot).toBeNull();
});

test("结算页重复渲染不重复发奖，也不重写结算、进度和成就", () => {
  const { h, bytes, storage } = harness();
  h.showRunCompleteOverlay();
  const persisted = new Map(bytes);
  const writes = storage.setItem.mock.calls.length;

  h.showRunCompleteOverlay();
  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(320);
  expect(h.runStateMachine.phase).toBe("settlement");
  expect(bytes).toEqual(persisted);
  expect(storage.setItem.mock.calls.length).toBe(writes);
});

test("恢复旧版已结算检查点只渲染和清理，不重新发奖或持久化结算", () => {
  const settled = harness();
  settled.h.showRunCompleteOverlay();
  const checkpointBytes = settled.storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)![1];
  const checkpoint = JSON.parse(checkpointBytes);
  checkpoint.value.metaCoins = 320;
  delete checkpoint.value.settlementMetaCoins;
  const { h, bytes, storage } = harness("bossIntro");
  settled.bytes.forEach((value, key) => bytes.set(key, value));
  bytes.set(ACTIVE_RUN_KEY, JSON.stringify(checkpoint));
  const loaded = h.activeRunSaveService.load();
  expect(loaded.status).toBe("loaded");
  h.activeRunSnapshot = loaded.value;
  const persisted = new Map(bytes);
  persisted.delete(ACTIVE_RUN_KEY);

  h.resumeActiveRun();
  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(320);
  expect(h.gamePhase).toBe("cleared");
  expect(h.gameCoordinator).toBeInstanceOf(GameCoordinator);
  expect(h.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(bytes).toEqual(persisted);
  expect(h.activeRunSnapshot).toBeNull();
});

test("检查点提交后、发奖前刷新仍补全结算，且重复恢复不会累计加钱", () => {
  const first = harness();
  first.h.showRunCompleteOverlay();
  const checkpointBytes = first.storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)![1];
  const checkpoint = JSON.parse(checkpointBytes);
  expect(checkpoint.value.metaCoins).toBe(200);
  expect(checkpoint.value.settlementMetaCoins).toBe(320);

  for (const profileAlreadyWritten of [false, true]) {
    const { h, bytes, storage } = harness("bossIntro");
    bytes.set(ACTIVE_RUN_KEY, checkpointBytes);
    if (profileAlreadyWritten) bytes.set(META_PROFILE_KEY, JSON.stringify({ metaCoins: 320, metaUpgrades: h.metaUpgrades }));
    const loaded = h.activeRunSaveService.load();
    expect(loaded.status).toBe("loaded");
    h.activeRunSnapshot = loaded.value;

    h.resumeActiveRun();
    h.showRunCompleteOverlay();

    expect(h.metaCoins).toBe(320);
    expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
    expect(JSON.parse(bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ metaCoinsEarned: 120 });
    expect(JSON.parse(bytes.get(META_PROGRESS_KEY)!)).toMatchObject({ bestMainlineLevel: 20 });
    expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
    expect(storage.setItem.mock.calls.filter(([key]) => key === META_PROFILE_KEY)).toHaveLength(1);
  }
});

test.each([META_PROFILE_KEY, SETTLEMENT_KEY, META_PROGRESS_KEY, ACHIEVEMENTS_KEY])("结算持久化中途失败保留检查点，重试只结算一次：%s", (failedKey) => {
  const { h, bytes, storage } = harness();
  let fail = true;
  storage.setItem.mockImplementation((key, value) => {
    if (fail && key === failedKey) throw new Error("测试结算写入失败");
    bytes.set(key, value);
  });

  expect(() => h.showRunCompleteOverlay()).not.toThrow();
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(true);
  expect(h.activeRunSnapshot.resumablePhase).toBe("settlement");
  fail = false;
  h.showRunCompleteOverlay();
  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(320);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
  expect(JSON.parse(bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ metaCoinsEarned: 120 });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

function refreshedSettlementHarness(runRewards = runtimeExports.createHulebuRunRewardState()) {
  const first = harness();
  first.h.runRewards = runRewards;
  first.storage.setItem.mockImplementation((key, value) => {
    if (key === META_PROFILE_KEY) throw new Error("测试到账前刷新");
    first.bytes.set(key, value);
  });
  first.h.showRunCompleteOverlay();
  const result = harness("bossIntro");
  first.bytes.forEach((value, key) => result.bytes.set(key, value));
  const loaded = result.h.activeRunSaveService.load();
  expect(loaded.status).toBe("loaded");
  result.h.activeRunSnapshot = loaded.value;
  result.h.currentDisplayLevelOrder = 1;
  result.h.currentLevelIndex = 0;
  result.h.gamePhase = "title";
  return result;
}

test("刷新后换模式先完成旧结算，不覆盖检查点或丢失奖励", () => {
  const { h, bytes, storage } = refreshedSettlementHarness();

  h.startRunWithProfile({ mode: "endless", displayName: "无尽", startOrder: 21 });

  expect(h.showRunArchetypeOverlay).not.toHaveBeenCalled();
  expect(h.runProfile.mode).toBe("mainline");
  expect(h.pendingRunProfile).toBeNull();
  expect(h.metaCoins).toBe(320);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(storage.setItem.mock.calls.some(([key]) => key.startsWith(ACTIVE_RUN_KEY))).toBe(false);
});

test("全新主线跳过流派选择，默认碰开流直接进入第一关", () => {
  const { h } = harness("bossIntro");
  h.metaProgress = { ...h.metaProgress, bestMainlineLevel: 0 };
  h.startNextLevel = vi.fn();
  h.showRunArchetypeOverlay = vi.fn();

  h.startRunWithProfile({ ...levelConfig.HULEBU_MAINLINE_RUN_PROFILE });

  expect(h.showRunArchetypeOverlay).not.toHaveBeenCalled();
  expect(h.startNextLevel).toHaveBeenCalledWith(1);
  expect(h.runArchetype.archetypeId).toBe("peng");
  expect(h.runProfile.mode).toBe("mainline");
  expect(h.pendingRunProfile).toBeNull();
});

test("已有主线进度的玩家仍先选择流派", () => {
  const { h } = harness("bossIntro");
  h.metaProgress = { ...h.metaProgress, bestMainlineLevel: 3 };
  h.startNextLevel = vi.fn();
  h.showRunArchetypeOverlay = vi.fn();

  h.startRunWithProfile({ ...levelConfig.HULEBU_MAINLINE_RUN_PROFILE });

  expect(h.showRunArchetypeOverlay).toHaveBeenCalledTimes(1);
  expect(h.gamePhase).toBe("archetype");
  expect(h.startNextLevel).not.toHaveBeenCalled();
});

test("清档失败不展示结算成功、不允许成长交易，重试后购买不会被续局覆盖", () => {
  const { h, bytes, storage } = harness();
  let fail = true;
  storage.removeItem.mockImplementation((key) => {
    if (fail && key === ACTIVE_RUN_KEY) throw new Error("测试清档失败");
    bytes.delete(key);
  });
  h.showRunCompleteOverlay();

  expect(h.activeRunSnapshot?.resumablePhase).toBe("settlement");
  expect(h.drawMetaFlowSprite.mock.calls.some(([, name]) => name === "ResultTitle")).toBe(false);
  expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({ confirmText: "重试结算" }));
  const checkpointBytes = bytes.get(ACTIVE_RUN_KEY);

  h.upgradeMetaAxis("reserveBonus");
  h.applyMetaUpgrades({ shieldBonus: 1 });

  expect(h.metaCoins).toBe(320);
  expect(h.metaUpgrades.reserveBonus).toBe(0);
  expect(h.metaUpgrades.shieldBonus).toBe(0);
  expect(h.achievements["upgrade-first-buy"]).toBeUndefined();
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe(checkpointBytes);
  fail = false;
  h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm();
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(h.activeRunSnapshot).toBeNull();

  h.upgradeMetaAxis("reserveBonus");
  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(240);
  expect(h.metaUpgrades.reserveBonus).toBe(1);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 240, metaUpgrades: { reserveBonus: 1 } });
});

test.each(["showLobbyOverlay", "returnToLobby", "startTutorialReplay", "startDailyRun"])("待结算时入口优先恢复，不执行原操作：%s", (method) => {
  const { h, bytes } = refreshedSettlementHarness();

  h[method]("2026-11-10");

  expect(h.runStateMachine.phase).toBe("settlement");
  expect(h.metaCoins).toBe(320);
  expect(h.tutorialReplayMode).toBe(false);
  expect(h.persistDailyParticipation).not.toHaveBeenCalled();
  expect(h.achievements["daily-first-checkin"]).toBeUndefined();
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test("待结算检查点拒绝重写目标，阻止迟到的账号同步覆盖", () => {
  const { h, bytes, storage } = refreshedSettlementHarness();
  const checkpointBytes = bytes.get(ACTIVE_RUN_KEY);

  h.persistActiveRun();
  h.syncAccountProgressOnLobbyEntry();
  h.applyMergedAccountProgress({ bankedCoins: 999, upgrades: { reserveBonus: 2 }, activeRun: null });

  expect(h.metaCoins).toBe(200);
  expect(h.metaUpgrades.reserveBonus).toBe(0);
  expect(h.hydrateAccountProgress).not.toHaveBeenCalled();
  expect(h.canUseAccountProgressSync).not.toHaveBeenCalled();
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe(checkpointBytes);
});

test.each([false, true])("迟到账号检查点先恢复结算，到账失败后仍可重试：%j", (failProfileWrite) => {
  const pending = refreshedSettlementHarness().h.activeRunSnapshot;
  const { h, bytes, storage } = harness();
  h.applyMergedAccountProgress({
    bankedCoins: 200, bestEndlessLayer: 0, bestAscensionLevel: 1,
    dailyBestLevels: {}, dailyStreak: 0, lastDailySeed: null,
    achievements: {}, upgrades: { ...h.metaUpgrades },
    activeRun: { cocosSnapshot: pending },
  });
  expect(h.activeRunSnapshot?.resumablePhase).toBe("settlement");
  expect(h.runStateMachine.phase).toBe("encounterCleared");
  const commit = vi.spyOn(h, "commitActiveRun");
  let fail = failProfileWrite;
  storage.setItem.mockImplementation((key, value) => {
    if (fail && key === META_PROFILE_KEY) throw new Error("测试迟到结算到账失败");
    bytes.set(key, value);
  });

  h.showRunCompleteOverlay();

  expect(h.runStateMachine.phase).toBe("settlement");
  expect(commit).not.toHaveBeenCalled();
  if (failProfileWrite) {
    expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({ confirmText: "重试结算" }));
    expect(h.activeRunSnapshot?.resumablePhase).toBe("settlement");
    fail = false;
    h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm();
  }
  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(320);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
  expect(JSON.parse(bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ metaCoinsEarned: 120 });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(h.activeRunSnapshot).toBeNull();
  expect(h.gamePhase).toBe("cleared");
});

test("最近结算兼容没有检查点标识的旧记录", () => {
  const { h, bytes } = harness();
  const legacy = {
    runProfile: { ...levelConfig.HULEBU_MAINLINE_RUN_PROFILE },
    reachedLevelOrder: 20, metaCoinsEarned: 120, pickedRewards: 3, summary: "旧版结算",
  };
  bytes.set(SETTLEMENT_KEY, JSON.stringify(legacy));

  expect(h.readLastSettlementSnapshot()).toMatchObject(legacy);
  expect(h.readLastSettlementSnapshot().checkpointUpdatedAt).toBeUndefined();
});

test.each([false, true])("已清理的结算不被迟到云响应复活或覆盖已购升级：刷新=%j", async (reload) => {
  const settled = harness();
  settled.h.showRunCompleteOverlay();
  const checkpointBytes = settled.storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)![1];
  const checkpoint = JSON.parse(checkpointBytes).value;
  expect(JSON.parse(settled.bytes.get(SETTLEMENT_KEY)!).checkpointUpdatedAt).toBe(checkpoint.updatedAt);
  const { h, bytes } = reload ? harness("bossIntro") : settled;
  if (reload) {
    settled.bytes.forEach((value, key) => bytes.set(key, value));
    h.lastSettlementSnapshot = h.readLastSettlementSnapshot();
    const profile = h.readMetaProfileSnapshot();
    h.metaCoins = profile.metaCoins;
    h.metaUpgrades = profile.metaUpgrades;
  }
  const cloud = {
    ...h.createAccountProgressPayload(),
    activeRun: { sessionKey: "cocos:mainline:20:balanced", updatedAt: checkpoint.updatedAt, cocosSnapshot: checkpoint },
  };
  let respond!: (progress: typeof cloud) => void;
  h.fetchAccountProgress.mockReturnValueOnce(new Promise((resolve) => { respond = resolve; }));
  h.showLobbyOverlay = vi.fn();
  const sync = h.hydrateAccountProgress();
  h.upgradeMetaAxis("reserveBonus");
  expect(h.metaCoins).toBe(240);
  expect(h.metaUpgrades.reserveBonus).toBe(1);

  respond(cloud);
  await sync;

  expect(h.activeRunSnapshot).toBeNull();
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(h.metaCoins).toBe(240);
  h.returnToLobby();
  await h.accountSyncPromise;

  expect(h.gamePhase).toBe("lobby");
  expect(h.metaCoins).toBe(240);
  expect(h.metaUpgrades.reserveBonus).toBe(1);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 240, metaUpgrades: { reserveBonus: 1 } });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test.each([false, true])("后续结算完成后仍拒绝更早的迟到云结算：刷新=%j", async (reload) => {
  const settled = harness();
  settled.h.showRunCompleteOverlay();
  const checkpoint = JSON.parse(settled.storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)![1]).value;
  const cloud = {
    ...settled.h.createAccountProgressPayload(),
    activeRun: { sessionKey: "cocos:mainline:20:balanced", updatedAt: checkpoint.updatedAt, cocosSnapshot: checkpoint },
  };
  const next = refreshedSettlementHarness().h.activeRunSnapshot;
  next.updatedAt = new Date(Date.parse(checkpoint.updatedAt) + 1000).toISOString();
  next.metaCoins = 320;
  next.settlementMetaCoins = 440;
  settled.h.applyMergedAccountProgress({
    ...settled.h.createAccountProgressPayload(),
    activeRun: { sessionKey: "cocos:mainline:20:balanced", updatedAt: next.updatedAt, cocosSnapshot: next },
  });
  settled.h.showRunCompleteOverlay();
  expect(settled.h.metaCoins).toBe(440);
  expect(settled.h.lastSettlementSnapshot.checkpointUpdatedAt).toBe(next.updatedAt);
  const { h, bytes } = reload ? harness("bossIntro") : settled;
  if (reload) {
    settled.bytes.forEach((value, key) => bytes.set(key, value));
    h.lastSettlementSnapshot = h.readLastSettlementSnapshot();
    const profile = h.readMetaProfileSnapshot();
    h.metaCoins = profile.metaCoins;
    h.metaUpgrades = profile.metaUpgrades;
  }
  let respond!: (progress: typeof cloud) => void;
  h.fetchAccountProgress.mockReturnValueOnce(new Promise((resolve) => { respond = resolve; }));
  h.showLobbyOverlay = vi.fn();
  const sync = h.hydrateAccountProgress();
  h.upgradeMetaAxis("reserveBonus");
  expect(h.metaCoins).toBe(360);

  respond(cloud);
  await sync;

  expect(h.activeRunSnapshot).toBeNull();
  h.returnToLobby();
  await h.accountSyncPromise;
  expect(h.gamePhase).toBe("lobby");
  expect(h.metaCoins).toBe(360);
  expect(h.metaUpgrades.reserveBonus).toBe(1);
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 360, metaUpgrades: { reserveBonus: 1 } });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test("完成旧结算后仍能通过真实同步恢复另一份待结算检查点", async () => {
  const { h, bytes } = harness();
  h.showRunCompleteOverlay();
  const pending = refreshedSettlementHarness().h.activeRunSnapshot;
  pending.updatedAt = new Date(Date.parse(pending.updatedAt) + 1000).toISOString();
  h.fetchAccountProgress.mockResolvedValueOnce({
    ...h.createAccountProgressPayload(),
    activeRun: { sessionKey: "cocos:mainline:20:balanced", updatedAt: pending.updatedAt, cocosSnapshot: pending },
  });

  await h.hydrateAccountProgress();

  expect(h.activeRunSnapshot).toMatchObject({ resumablePhase: "settlement", updatedAt: pending.updatedAt });
  expect(JSON.parse(bytes.get(ACTIVE_RUN_KEY)!).value.updatedAt).toBe(pending.updatedAt);
});

test.each([false, true])("本地无尽第23层导入主线第20关待结算，跨上下文恢复并幂等到账：到账写入失败=%j", (failProfileWrite) => {
  const cloudRewards = {
    ...runtimeExports.createHulebuRunRewardState(),
    startingCoins: 20, shieldBonus: 1, pickedRewards: ["coin_plus_20", "shield_plus_1"],
  };
  const cloudContext = {
    runProfile: { mode: "mainline", displayName: "主线", startOrder: 1 },
    currentDisplayLevelOrder: 20, runRewards: cloudRewards,
  };
  const pending = refreshedSettlementHarness(cloudRewards).h.activeRunSnapshot;
  expect(pending).toMatchObject({
    ...cloudContext, resumablePhase: "settlement", metaCoins: 200, settlementMetaCoins: 320,
  });
  const { h, bytes, storage } = harness("bossIntro");
  h.runProfile = { ...levelConfig.HULEBU_ENDLESS_RUN_PROFILE };
  h.runRewards = {
    ...runtimeExports.createHulebuRunRewardState(),
    reserveBonus: 1, pickedRewards: ["reserve_plus_1"],
  };
  h.startLevel(23);
  expect(h).toMatchObject({
    runProfile: { mode: "endless" }, currentDisplayLevelOrder: 23, gamePhase: "playing",
    activeRunSnapshot: {
      resumablePhase: "playing", currentDisplayLevelOrder: 23,
      runProfile: { mode: "endless" }, runRewards: { reserveBonus: 1, pickedRewards: ["reserve_plus_1"] },
    },
  });

  h.applyMergedAccountProgress({
    bankedCoins: 200, bestEndlessLayer: 22, bestAscensionLevel: 1,
    dailyBestLevels: {}, dailyStreak: 0, lastDailySeed: null,
    achievements: {}, upgrades: { ...h.metaUpgrades },
    activeRun: { cocosSnapshot: pending },
  });
  expect(h.activeRunSnapshot).toMatchObject({ ...cloudContext, resumablePhase: "settlement" });
  const importedCheckpoint = bytes.get(ACTIVE_RUN_KEY);
  expect(JSON.parse(importedCheckpoint!).value).toMatchObject({ ...cloudContext, resumablePhase: "settlement" });
  let fail = failProfileWrite;
  storage.setItem.mockImplementation((key, value) => {
    if (fail && key === META_PROFILE_KEY) throw new Error("测试跨上下文结算到账失败");
    bytes.set(key, value);
  });

  h.showRunCompleteOverlay();

  expect(h).toMatchObject(cloudContext);
  expect(h.runStateMachine.phase).toBe("settlement");
  expect(h.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
  expect(h.runtimeState).toBeNull();
  if (failProfileWrite) {
    expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({
      confirmText: "重试结算", onConfirm: expect.any(Function),
    }));
    expect(h.activeRunSnapshot).toMatchObject({
      ...cloudContext, resumablePhase: "settlement", settlementMetaCoins: 320,
    });
    expect(bytes.get(ACTIVE_RUN_KEY)).toBe(importedCheckpoint);
    expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 200 });
    expect(bytes.has(SETTLEMENT_KEY)).toBe(false);
    expect(h.drawMetaFlowSprite.mock.calls.some(([, name]) => name === "ResultTitle")).toBe(false);
    fail = false;
    h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm();
  }

  expect(h).toMatchObject({ ...cloudContext, metaCoins: 320, activeRunSnapshot: null, gamePhase: "cleared" });
  expect(JSON.parse(bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
  expect(JSON.parse(bytes.get(SETTLEMENT_KEY)!)).toMatchObject({
    runProfile: { mode: "mainline", displayName: "主线", startOrder: 1 },
    reachedLevelOrder: 20, metaCoinsEarned: 120, pickedRewards: 2,
  });
  expect(JSON.parse(bytes.get(META_PROGRESS_KEY)!)).toMatchObject({ bestMainlineLevel: 20, bestEndlessLayer: 22 });
  expect(JSON.parse(bytes.get(ACHIEVEMENTS_KEY)!)).toMatchObject({
    "mainline-first-clear": expect.any(String), "boss-hulebu-king": expect.any(String),
  });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
  expect(bytes.has(`${ACTIVE_RUN_KEY}.tmp`)).toBe(false);
  const persisted = new Map(bytes);
  const writes = storage.setItem.mock.calls.length;

  h.showRunCompleteOverlay();
  h.showRunCompleteOverlay();

  expect(h).toMatchObject({ ...cloudContext, metaCoins: 320, activeRunSnapshot: null });
  expect(bytes).toEqual(persisted);
  expect(storage.setItem.mock.calls.length).toBe(writes);
});

test.each(["checkpoint", "profile"])("结算失败显示可操作的重试提示：%s", (stage) => {
  const { h, bytes, storage } = harness();
  storage.setItem.mockImplementation((key, value) => {
    if (key === (stage === "checkpoint" ? `${ACTIVE_RUN_KEY}.tmp` : META_PROFILE_KEY)) {
      throw new Error("测试可重试结算");
    }
    bytes.set(key, value);
  });
  h.showRunCompleteOverlay();
  expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({
    confirmText: "重试结算", onConfirm: expect.any(Function),
  }));
  expect(h.drawMetaFlowSprite.mock.calls.some(([, name]) => name === "ResultTitle")).toBe(false);

  storage.setItem.mockImplementation((key, value) => { bytes.set(key, value); });
  h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm();
  expect(h.metaCoins).toBe(320);
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test.each([-1, 320.5, "320", 440, null])("结算检查点拒绝非法到账目标：%j", (target) => {
  const { h, bytes, storage } = harness();
  h.showRunCompleteOverlay();
  const saved = JSON.parse(storage.setItem.mock.calls.find(([key]) => key === ACTIVE_RUN_KEY)![1]).value;
  saved.settlementMetaCoins = target;
  expect(h.activeRunSaveService.save(saved)).toMatchObject({ status: "rejected" });
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test("销毁的过关吉祥物引用不会中断下一关刷新与存档", () => {
  const { h } = harness();
  h.lastMascotHint = "已销毁的过关提示";
  const hide = vi.fn(() => { throw new Error("Cannot set properties of null (setting active)"); });
  h.mascotGuide = { isValid: false, node: null, hide };

  expect(() => h.hideMascotGuide()).not.toThrow();
  expect(hide).not.toHaveBeenCalled();
  expect(h.mascotGuide).toBeNull();
  expect(h.lastMascotHint).toBe("");
});

test("仍有效的吉祥物保留正常隐藏行为", () => {
  const { h } = harness();
  h.mascotGuide = { isValid: true, hide: vi.fn() };
  h.hideMascotGuide();
  expect(h.mascotGuide.hide).toHaveBeenCalledOnce();
});

test.each(["temp-write", "primary-write"] as const)("结算提交失败不发奖、不清旧档，也不持久化结算：%s", (stage) => {
  const { h, bytes, storage } = harness();
  const previousBytes = "previous-active-run-bytes";
  const previousSnapshot = { retained: true };
  bytes.set(ACTIVE_RUN_KEY, previousBytes);
  h.activeRunSnapshot = previousSnapshot;
  storage.setItem.mockImplementation((key, value) => {
    if (key === (stage === "temp-write" ? `${ACTIVE_RUN_KEY}.tmp` : ACTIVE_RUN_KEY)) {
      throw new Error("测试存储写入失败");
    }
    bytes.set(key, value);
  });
  const commitActiveRun = vi.spyOn(h, "commitActiveRun");

  h.showRunCompleteOverlay();

  expect(commitActiveRun).toHaveReturnedWith(false);
  expect(h.metaCoins).toBe(200);
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe(previousBytes);
  expect(h.activeRunSnapshot).toBe(previousSnapshot);
  expect(h.lastSettlementSnapshot).toBeNull();
  expect(h.metaProgress.bestMainlineLevel).toBe(0);
  expect(h.achievements).toEqual({});
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect([...bytes.keys()].filter((key) => !key.startsWith(ACTIVE_RUN_KEY))).toEqual([]);
  expect(storage.setItem.mock.calls.every(([key]) => key.startsWith(ACTIVE_RUN_KEY))).toBe(true);
  expect(h.queueAccountProgressPush).not.toHaveBeenCalled();
});

test("结算提交失败后再次渲染仍保留旧档，不把未提交状态当成已结算", () => {
  const { h, bytes, storage } = harness();
  bytes.set(ACTIVE_RUN_KEY, "previous-active-run-bytes");
  storage.setItem.mockImplementation(() => { throw new Error("测试存储写入失败"); });
  h.showRunCompleteOverlay();
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe("previous-active-run-bytes");

  h.showRunCompleteOverlay();

  expect(h.metaCoins).toBe(200);
  expect(h.lastSettlementSnapshot).toBeNull();
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe("previous-active-run-bytes");
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(h.runStateMachine.phase).toBe("encounterCleared");
  storage.setItem.mockImplementation((key, value) => { bytes.set(key, value); });
  h.showRunCompleteOverlay();
  expect(h.metaCoins).toBe(320);
  expect(bytes.has(ACTIVE_RUN_KEY)).toBe(false);
});

test.each(["bossIntro", "failed"] as const)("非通关阶段不能直接结算或发奖：%s", (phase) => {
  const { h, bytes } = harness(phase);

  h.showRunCompleteOverlay();

  expect(h.runStateMachine.phase).toBe(phase);
  expect(h.metaCoins).toBe(200);
  expect(h.prepareFlowOverlay).not.toHaveBeenCalled();
  expect(h.lastSettlementSnapshot).toBeNull();
  expect(bytes.size).toBe(0);
});

function finalClickFlowHarness(phase: RunPhase = "playing.idle") {
  const result = harness(phase);
  Object.assign(result.h, {
    setGameplayPresentationVisible: vi.fn(),
    drawRoundedPanel: vi.fn(() => ({ setSiblingIndex() {} })),
    node: { children: [] }, rewardOverlay: null,
    playComboFeedback: vi.fn(), showMascotHint: vi.fn(), popInNode: vi.fn(), dropInNode: vi.fn(),
  });
  result.h.audioService.route = vi.fn();
  return result;
}

test("旧首关档在吃牌候选展开时退出，续局仍可执行原候选", () => {
  const { h, bytes } = finalClickFlowHarness();
  h.gamePhase = "playing";
  h.currentLevelIndex = 0;
  h.currentDisplayLevelOrder = 1;
  h.showLobbyOverlay = vi.fn();
  h.showComboChoiceOverlay = vi.fn();
  h.canUseAccountProgressSync = () => false;
  const level = h.contentRepository.createRuntimeLevel(0, h.runProfile, 1);
  const snap = new runtimeExports.HulebuRuntimeState(level).exportSnapshot();
  for (const rank of [5, 6, 7, 8]) {
    const tile = snap.tiles.find(t => t.suit === "tong" && t.rank === rank)!;
    tile.location = "slot";
    snap.slot.push(tile.id);
  }
  h.attachRuntimeState(runtimeExports.HulebuRuntimeState.fromSnapshot(level, snap));
  const choice = h.gameCoordinator.dispatch({ type: "combo.execute", combo: "chi" });
  expect(choice.phase).toBe("playing.comboChoosing");
  expect(h.commitActiveRun()).toBe(true);
  const stored = bytes.get(ACTIVE_RUN_KEY);
  h.returnToLobby();
  expect(h.gamePhase).toBe("lobby");
  expect(bytes.get(ACTIVE_RUN_KEY)).toBe(stored);
  h.resumeActiveRun();
  expect(h.gameCoordinator.snapshot()).toEqual(choice.runSnapshot);
  const candidates = choice.runSnapshot.context.pendingCombo.candidates;
  expect(h.showComboChoiceOverlay).toHaveBeenCalledWith("chi", candidates);
  expect(h.gameCoordinator.dispatch({ type: "combo.choose", candidateId: candidates[1].key }).accepted).toBe(true);
});

test("终局 Boss 的六项目标都进入窄屏 HUD，普通局无目标栏", () => {
  const hud = (index: number) => new runtimeExports.HulebuRuntimeState(levelConfig.createHulebuRuntimeLevelForRun(index))
    .toSceneModel({ width: 390, height: 844, cssWidth: 320, cssHeight: 568, scale: 1 }).hud;
  expect(hud(0).bossProgress).toBeUndefined();
  expect(hud(19).bossProgress).toMatchObject({ count: "0/6", lines: ["吃 0/1　碰 0/2　杠 0/1　胡 0/1", "万筒条字各 0/1　分 0/180"] });
});

function prepareFinalClickFlow() {
  const result = finalClickFlowHarness();
  const { h } = result;
  const level = h.contentRepository.createRuntimeLevel(19, h.runProfile, 20);
  const snapshot = new runtimeExports.HulebuRuntimeState(
    level, h.runRewards, undefined, h.metaUpgrades, h.runArchetype,
  ).exportSnapshot();
  const lastTile = snapshot.tiles.find((tile) => tile.location === "board")!;
  snapshot.tiles.forEach((tile) => { tile.location = tile.id === lastTile.id ? "board" : "removed"; });
  snapshot.slot = [];
  snapshot.reserve = [];
  snapshot.river = [];
  snapshot.openMelds = [];
  snapshot.history = [];
  snapshot.comboCounts = { chi: 1, peng: 2, gang: 1, bugang: 0, hu: 1 };
  snapshot.suitComboCounts = { wan: 1, tiao: 1, tong: 1, honor: 1 };
  snapshot.score = 200;
  runtimeExports.assertValidHulebuRuntimeSnapshot(level, snapshot, h.runRewards, h.metaUpgrades);
  const runtime = runtimeExports.HulebuRuntimeState.fromSnapshot(
    level, snapshot, h.runRewards, undefined, h.metaUpgrades, h.runArchetype,
  );
  h.attachRuntimeState(runtime);
  h.gamePhase = "playing";
  h.persistMetaProfile();
  expect(runtime.getLevelOrder()).toBe(20);
  expect(runtime.isLevelCleared()).toBe(false);
  expect(h.commitActiveRun()).toBe(true);
  return { ...result, level, runtime, lastTile };
}

function preloadFinalClickFlow(savedBytes: ReadonlyMap<string, string>) {
  const result = finalClickFlowHarness("bossIntro");
  const { h, bytes } = result;
  savedBytes.forEach((value, key) => bytes.set(key, value));
  h.currentDisplayLevelOrder = 1;
  h.currentLevelIndex = 0;
  h.gamePhase = "title";
  // 与 start() 一致：先加载检查点成员，再读取局外数据，最后才续局。
  h.activeRunSnapshot = h.loadActiveRunSnapshot();
  h.lastSettlementSnapshot = h.readLastSettlementSnapshot();
  h.metaProgress = h.readMetaProgressSnapshot();
  const profile = h.readMetaProfileSnapshot();
  h.metaCoins = profile.metaCoins;
  h.metaUpgrades = { ...profile.metaUpgrades };
  h.achievements = h.readAchievementSnapshot();
  return result;
}

const finalClickFailures = [
  { stage: "checkpoint-temp-write", key: `${ACTIVE_RUN_KEY}.tmp`, operation: "setItem" },
  { stage: "checkpoint-primary-write", key: ACTIVE_RUN_KEY, operation: "setItem" },
  { stage: "profile-write", key: META_PROFILE_KEY, operation: "setItem" },
  { stage: "settlement-write", key: SETTLEMENT_KEY, operation: "setItem" },
  { stage: "progress-write", key: META_PROGRESS_KEY, operation: "setItem" },
  { stage: "achievements-write", key: ACHIEVEMENTS_KEY, operation: "setItem" },
  { stage: "active-run-clear", key: ACTIVE_RUN_KEY, operation: "removeItem" },
] as const;

test.each(finalClickFailures.flatMap((failure) => ["retry", "refresh"].map((recovery) => ({ ...failure, recovery }))))(
  "真实第20关末次点击后 $stage 失败，$recovery 恢复不丢牌局且只到账一次",
  ({ stage, key: failedKey, operation, recovery }) => {
    const first = prepareFinalClickFlow();
    const { h, bytes, storage, level, runtime, lastTile } = first;
    const dispatch = vi.spyOn(h.gameCoordinator, "dispatch");

    h.handleTileClick(lastTile.id);

    expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: "tile.select", tileId: lastTile.id });
    expect(dispatch.mock.results[0].value).toMatchObject({
      accepted: true, changed: true, persistable: true, phase: "encounterCleared",
      events: expect.arrayContaining([expect.objectContaining({ type: "level.cleared" })]),
    });
    expect(h.runtimeState).toBe(runtime);
    expect(runtime.isLevelCleared()).toBe(true);
    expect(h.gamePhase).toBe("cleared");
    expect(h.runStateMachine.phase).toBe("encounterCleared");
    expect(h.metaCoins).toBe(200);
    const clearedRuntime = runtime.exportSnapshot();
    runtimeExports.assertValidHulebuRuntimeSnapshot(level, clearedRuntime, h.runRewards, h.metaUpgrades);
    const clearedSnapshot = h.activeRunSnapshot;
    const clearedBytes = bytes.get(ACTIVE_RUN_KEY)!;
    const clearedCoordinator = h.gameCoordinator.snapshot();
    expect(clearedSnapshot).toMatchObject({ resumablePhase: "cleared", runtimeSnapshot: clearedRuntime });
    expect(JSON.parse(clearedBytes).value).toEqual(clearedSnapshot);
    storage.setItem.mockClear();
    storage.removeItem.mockClear();
    h.queueAccountProgressPush.mockClear();

    // 只在 cleared 已真实提交之后注入，避免把末次点击保存失败误当结算故障。
    let fail = true;
    let injectedFailures = 0;
    storage.setItem.mockImplementation((key, value) => {
      if (fail && operation === "setItem" && key === failedKey) {
        injectedFailures += 1;
        throw new Error(`测试 ${stage}`);
      }
      bytes.set(key, value);
    });
    storage.removeItem.mockImplementation((key) => {
      if (fail && operation === "removeItem" && key === failedKey) {
        injectedFailures += 1;
        throw new Error(`测试 ${stage}`);
      }
      bytes.delete(key);
    });

    expect(() => h.continueAfterClear()).not.toThrow();

    expect(injectedFailures).toBeGreaterThan(0);
    expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({
      confirmText: "重试结算", onConfirm: expect.any(Function),
    }));
    expect(h.drawMetaFlowSprite.mock.calls.some(([, name]) => name === "ResultTitle")).toBe(false);
    expect(bytes.has(ACTIVE_RUN_KEY)).toBe(true);
    const checkpointFailed = stage.startsWith("checkpoint-");
    if (checkpointFailed) {
      expect(h.runtimeState).toBe(runtime);
      expect(h.gameCoordinator.snapshot()).toEqual(clearedCoordinator);
      expect(h.activeRunSnapshot).toBe(clearedSnapshot);
      expect(bytes.get(ACTIVE_RUN_KEY)).toBe(clearedBytes);
      expect(h.metaCoins).toBe(200);
      expect(storage.setItem.mock.calls.every(([key]) => key.startsWith(ACTIVE_RUN_KEY))).toBe(true);
      expect(storage.removeItem).not.toHaveBeenCalled();
      expect(h.queueAccountProgressPush).not.toHaveBeenCalled();
    } else {
      expect(h.runtimeState).toBeNull();
      expect(h.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
      expect(h.activeRunSnapshot).toMatchObject({
        resumablePhase: "settlement", metaCoins: 200, settlementMetaCoins: 320, runtimeSnapshot: clearedRuntime,
      });
      expect(JSON.parse(bytes.get(ACTIVE_RUN_KEY)!).value).toEqual(h.activeRunSnapshot);
    }

    fail = false;
    const restored = recovery === "refresh" ? preloadFinalClickFlow(bytes) : first;
    if (recovery === "refresh") {
      expect(restored.h.activeRunSnapshot).toEqual(h.activeRunSnapshot);
      restored.h.resumeActiveRun();
      if (checkpointFailed) {
        expect(restored.h.runtimeState).not.toBe(runtime);
        expect(restored.h.runtimeState.exportSnapshot()).toEqual(clearedRuntime);
        expect(restored.h.runtimeState.isLevelCleared()).toBe(true);
        expect(restored.h.runStateMachine.phase).toBe("encounterCleared");
        expect(restored.bytes.get(ACTIVE_RUN_KEY)).toBe(clearedBytes);
        restored.h.continueAfterClear();
      }
    } else {
      h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm();
    }

    const settled = restored.h;
    expect(settled.metaCoins).toBe(320);
    expect(JSON.parse(restored.bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
    expect(settled.runtimeState).toBeNull();
    expect(settled.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
    expect(settled.activeRunSnapshot).toBeNull();
    expect(restored.bytes.has(ACTIVE_RUN_KEY)).toBe(false);
    expect(restored.bytes.has(`${ACTIVE_RUN_KEY}.tmp`)).toBe(false);
    expect(JSON.parse(restored.bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ reachedLevelOrder: 20, metaCoinsEarned: 120 });
    expect(JSON.parse(restored.bytes.get(META_PROGRESS_KEY)!)).toMatchObject({ bestMainlineLevel: 20 });
    expect(JSON.parse(restored.bytes.get(ACHIEVEMENTS_KEY)!)).toMatchObject({
      "mainline-first-clear": expect.any(String), "boss-hulebu-king": expect.any(String),
    });
    expect(settled.drawMetaFlowSprite.mock.calls.some(([, name]) => name === "ResultTitle")).toBe(true);
    const settledBytes = new Map(restored.bytes);
    const writes = restored.storage.setItem.mock.calls.length;
    const removals = restored.storage.removeItem.mock.calls.length;

    settled.showRunCompleteOverlay();
    settled.continueAfterClear();

    expect(settled.metaCoins).toBe(320);
    expect(restored.bytes).toEqual(settledBytes);
    expect(restored.storage.setItem.mock.calls).toHaveLength(writes);
    expect(restored.storage.removeItem.mock.calls).toHaveLength(removals);
    const reloaded = preloadFinalClickFlow(restored.bytes);
    expect(reloaded.h.activeRunSnapshot).toBeNull();
    expect(reloaded.h.metaCoins).toBe(320);
    expect(reloaded.bytes).toEqual(settledBytes);
    expect(reloaded.storage.setItem).not.toHaveBeenCalled();
    expect(reloaded.storage.removeItem).not.toHaveBeenCalled();
  },
);

test.each([
  { stage: "temp-write", key: `${ACTIVE_RUN_KEY}.tmp` },
  { stage: "primary-write", key: ACTIVE_RUN_KEY },
].flatMap((failure) => ["retry", "refresh"].map((recovery) => ({ ...failure, recovery }))))(
  "真实第20关末次点击保存 $stage 失败，$recovery 恢复合法已存状态且只到账一次",
  ({ stage, key: failedKey, recovery }) => {
    const first = prepareFinalClickFlow();
    const { h, bytes, storage, level, runtime, lastTile } = first;
    const previousRuntime = runtime.exportSnapshot();
    const previousSnapshot = h.activeRunSnapshot;
    const previousBytes = bytes.get(ACTIVE_RUN_KEY)!;
    const previousProfile = bytes.get(META_PROFILE_KEY);
    const dispatch = vi.spyOn(h.gameCoordinator, "dispatch");
    const save = vi.spyOn(h.activeRunSaveService, "save");
    h.queueAccountProgressPush.mockClear();
    let fail = true;
    let injectedFailures = 0;
    storage.setItem.mockImplementation((key, value) => {
      if (fail && key === failedKey) {
        injectedFailures += 1;
        throw new Error(`测试末次点击保存 ${stage}`);
      }
      bytes.set(key, value);
    });

    expect(() => h.handleTileClick(lastTile.id)).not.toThrow();

    expect(injectedFailures).toBeGreaterThan(0);
    expect(save).toHaveReturnedWith(expect.objectContaining({ status: "error", stage }));
    expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: "tile.select", tileId: lastTile.id });
    expect(dispatch.mock.results[0].value).toMatchObject({
      accepted: true, changed: true, persistable: true, phase: "encounterCleared",
      events: expect.arrayContaining([expect.objectContaining({ type: "level.cleared" })]),
    });
    const clearedRuntime = runtime.exportSnapshot();
    runtimeExports.assertValidHulebuRuntimeSnapshot(level, clearedRuntime, h.runRewards, h.metaUpgrades);
    expect(runtime.isLevelCleared()).toBe(true);
    expect(h.gamePhase).toBe("cleared");
    expect(h.runStateMachine.phase).toBe("encounterCleared");
    expect(h.metaCoins).toBe(200);
    expect(h.activeRunSnapshot).toBe(previousSnapshot);
    expect(bytes.get(ACTIVE_RUN_KEY)).toBe(previousBytes);
    expect(bytes.get(META_PROFILE_KEY)).toBe(previousProfile);
    expect(h.lastSettlementSnapshot).toBeNull();
    expect([SETTLEMENT_KEY, META_PROGRESS_KEY, ACHIEVEMENTS_KEY].some((key) => bytes.has(key))).toBe(false);
    expect(h.queueAccountProgressPush).not.toHaveBeenCalled();

    let restored = first;
    if (recovery === "refresh") {
      const refreshed = preloadFinalClickFlow(bytes);
      const loaded = refreshed.h.activeRunSnapshot;
      expect(loaded).not.toBeNull();
      expect(["playing", "cleared"]).toContain(loaded.resumablePhase);
      // 未提交的点牌不必跨实例保留；也允许从实际写入的合法临时通关记录恢复。
      const recoveredCleared = loaded.resumablePhase === "cleared";
      const savedValue = recoveredCleared
        ? JSON.parse(bytes.get(`${ACTIVE_RUN_KEY}.tmp`)!).value
        : previousSnapshot;
      expect(loaded).toEqual(savedValue);
      expect(refreshed.h.metaCoins).toBe(200);
      expect(() => refreshed.h.resumeActiveRun()).not.toThrow();
      expect(refreshed.h.runtimeState).not.toBe(runtime);
      expect(refreshed.h.runtimeState.exportSnapshot()).toEqual(recoveredCleared ? clearedRuntime : previousRuntime);
      expect(refreshed.h.runtimeState.getLevelOrder()).toBe(20);
      if (!recoveredCleared) {
        expect(refreshed.h.gamePhase).toBe("playing");
        expect(refreshed.h.runStateMachine.phase).toBe("playing.idle");
        expect(refreshed.h.runtimeState.isLevelCleared()).toBe(false);
        const repeatedDispatch = vi.spyOn(refreshed.h.gameCoordinator, "dispatch");
        expect(() => refreshed.h.handleTileClick(lastTile.id)).not.toThrow();
        expect(repeatedDispatch).toHaveBeenCalledExactlyOnceWith({ type: "tile.select", tileId: lastTile.id });
        expect(repeatedDispatch.mock.results[0].value).toMatchObject({
          accepted: true, events: expect.arrayContaining([expect.objectContaining({ type: "level.cleared" })]),
        });
      }
      expect(refreshed.h.runtimeState.isLevelCleared()).toBe(true);
      expect(refreshed.h.gamePhase).toBe("cleared");
      expect(refreshed.h.runStateMachine.phase).toBe("encounterCleared");
      expect(refreshed.h.metaCoins).toBe(200);
      expect(refreshed.bytes.get(META_PROFILE_KEY)).toBe(previousProfile);
      expect(() => refreshed.h.continueAfterClear()).not.toThrow();
      restored = { ...first, ...refreshed };
    } else {
      expect(() => h.continueAfterClear()).not.toThrow();
      expect(h.metaCoins).toBe(200);
      expect(h.runtimeState).toBe(runtime);
      expect(runtime.exportSnapshot()).toEqual(clearedRuntime);
      expect(h.runStateMachine.phase).toBe("encounterCleared");
      expect(h.activeRunSnapshot).toBe(previousSnapshot);
      expect(bytes.get(ACTIVE_RUN_KEY)).toBe(previousBytes);
      expect(bytes.get(META_PROFILE_KEY)).toBe(previousProfile);
      expect(bytes.has(SETTLEMENT_KEY)).toBe(false);
      expect(h.showMetaFlowNotice).toHaveBeenLastCalledWith(expect.objectContaining({
        confirmText: "重试结算", onConfirm: expect.any(Function),
      }));
      fail = false;
      expect(() => h.showMetaFlowNotice.mock.calls.at(-1)![0].onConfirm()).not.toThrow();
    }

    const settled = restored.h;
    expect(settled.metaCoins).toBe(320);
    expect(JSON.parse(restored.bytes.get(META_PROFILE_KEY)!)).toMatchObject({ metaCoins: 320 });
    expect(settled.runtimeState).toBeNull();
    expect(settled.gameCoordinator.snapshot()).toMatchObject({ phase: "settlement", sessionSnapshot: null });
    expect(settled.activeRunSnapshot).toBeNull();
    expect(restored.bytes.has(ACTIVE_RUN_KEY)).toBe(false);
    expect(restored.bytes.has(`${ACTIVE_RUN_KEY}.tmp`)).toBe(false);
    expect(JSON.parse(restored.bytes.get(SETTLEMENT_KEY)!)).toMatchObject({ reachedLevelOrder: 20, metaCoinsEarned: 120 });
    expect(JSON.parse(restored.bytes.get(META_PROGRESS_KEY)!)).toMatchObject({ bestMainlineLevel: 20 });
    const settledBytes = new Map(restored.bytes);
    const writes = restored.storage.setItem.mock.calls.length;
    const removals = restored.storage.removeItem.mock.calls.length;

    settled.showRunCompleteOverlay();
    settled.continueAfterClear();
    settled.handleTileClick(lastTile.id);

    expect(settled.metaCoins).toBe(320);
    expect(restored.bytes).toEqual(settledBytes);
    expect(restored.storage.setItem.mock.calls).toHaveLength(writes);
    expect(restored.storage.removeItem.mock.calls).toHaveLength(removals);
    const reloaded = preloadFinalClickFlow(restored.bytes);
    expect(reloaded.h.activeRunSnapshot).toBeNull();
    expect(reloaded.h.metaCoins).toBe(320);
    expect(reloaded.bytes).toEqual(settledBytes);
    expect(reloaded.storage.setItem).not.toHaveBeenCalled();
    expect(reloaded.storage.removeItem).not.toHaveBeenCalled();
  },
);

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test } from "vitest";
import { getHulebuComboFeedbackProfile } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback";
import { HULEBU_LEVEL_ONE_CONFIG } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuLevelConfig";
import { GameSession } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/GameSession";
import { createHulebuRunRewardState, HulebuRuntimeState } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";

// Execute the real Controller methods without booting a GPU/Cocos scene.
const source = ts.createSourceFile("Controller.ts", fs.readFileSync(path.resolve(__dirname,
  "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts"), "utf8"), ts.ScriptTarget.Latest, true);
const controller = source.statements.find((node) => ts.isClassDeclaration(node) && node.name?.text === "GameSceneController") as ts.ClassDeclaration;
function methods(names: string[], globals: object = {}) {
  const selected = controller.members.filter((node) => ts.isMethodDeclaration(node) && names.includes(node.name.getText(source)));
  const code = ts.transpileModule("class Subject {" + selected.map((node) => node.getText(source)).join("\n") + "}\nSubject;", {
    compilerOptions: { target: ts.ScriptTarget.ES2020 },
  }).outputText;
  return new (vm.runInNewContext(code, globals))();
}

test("组合反馈在刷新和结算层级调整之后播放，成功事件只路由一次", () => {
  const order: string[] = [];
  const h = methods(["applyCoordinatorResult"]);
  const runtime = new HulebuRuntimeState(HULEBU_LEVEL_ONE_CONFIG);
  Object.assign(h, {
    node: { children: [1, 2] }, runtimeState: runtime, runRewards: createHulebuRunRewardState(),
    audioService: { route: () => order.push("audio") },
    showClearOverlay: () => order.push("clear"),
    rewardOverlay: { active: true, setSiblingIndex: () => order.push("overlay") },
    refreshRuntimeScene: () => order.push("refresh"),
    playComboFeedback: () => order.push("feedback"),
    persistActiveRun: () => {},
  });
  h.applyCoordinatorResult({ accepted: true, changed: true, snapshot: new GameSession(runtime).snapshot(), phase: "encounterCleared", events: [
    { type: "combo.executed", combo: "hu", candidateId: "hu-a" }, { type: "level.cleared" },
  ] });
  expect(order.filter((step) => step === "audio")).toHaveLength(1);
  expect(order.at(-1)).toBe("feedback");
  expect(order.indexOf("feedback")).toBeGreaterThan(order.indexOf("overlay"));
  expect(order.indexOf("audio")).toBeGreaterThan(order.indexOf("overlay"));
});

test("切页停止旧反馈并取消短音效", () => {
  const calls: string[] = [];
  const h = methods(["setGameplayPresentationVisible"], { SHELL_ROOT_NAME: "shell", TOOL_OVERLAY_ROOT_NAME: "tools" });
  Object.assign(h, {
    node: { getChildByName() { return null; } },
    stopComboFeedback: () => calls.push("stop"),
    audioService: { cancelEffects: () => calls.push("cancel") },
  });
  h.setGameplayPresentationVisible(false);
  expect(calls).toEqual(["stop", "cancel"]);
});

test("奖励与事件只有有效确认才发声，打开选择页和无效选项不发声", () => {
  const sounds: string[] = [];
  const h = methods(["pickReward", "pickSpecialEvent"], {
    applyHulebuRewardToRunState: () => ({}),
    applyHulebuSpecialEventToLevelState: () => ({}),
    createHulebuLevelModifierState: () => ({}), console: { log() {} },
  });
  Object.assign(h, {
    gamePhase: "reward", runRewards: {}, currentLevelIndex: 0,
    currentDisplayLevelOrder: 3, eventSeenLevelOrders: new Set(),
    gameCoordinator: { snapshot: () => ({ context: { rewardCandidateIds: ["r1"], eventOptionIds: ["e1"] } }) },
    audioService: { playSfx: (key: string) => sounds.push(key) },
    startNextLevel() {}, startLevel() {},
  });
  h.pickReward("invalid"); h.pickSpecialEvent("e1");
  expect(sounds).toEqual([]);
  h.pickReward("r1");
  h.gamePhase = "event";
  h.pickSpecialEvent("invalid"); h.pickSpecialEvent("e1");
  expect(sounds).toEqual(["reward", "reward"]);
});

test("网页画布提供手势解锁兜底，销毁移除全部监听", () => {
  const listeners = new Map<string, Function>();
  let unlocked = 0;
  const canvas = {
    addEventListener: (type: string, callback: Function) => listeners.set(type, callback),
    removeEventListener: (type: string, callback: Function) => {
      if (listeners.get(type) === callback) listeners.delete(type);
    },
  };
  class AudioService {
    setVolumes() {} preload() {} setMusic() {} dispose() {}
    unlock() { unlocked++; }
  }
  const h = methods(["initializeAudio", "unlockAudio", "onDestroy"], {
    HulebuAudioService: AudioService,
    HulebuCocosAudioDriver: class { dispose() {} },
    document: { getElementById: () => canvas },
    input: { on() {}, off() {} }, Input: { EventType: {} },
    game: { on() {}, off() {} }, Game: {},
  });
  Object.assign(h, { node: {}, unbindCounterInputEvents() {}, stopComboFeedback() {} });
  h.audioGestureHandler = () => h.unlockAudio();
  h.initializeAudio();
  expect(listeners.has("pointerup")).toBe(true);
  listeners.get("pointerup")!();
  expect(unlocked).toBe(1);
  h.onDestroy();
  expect(listeners.size).toBe(0);
});

class Vec3 { constructor(public x = 0, public y = 0, public z = 0) {} }
class UITransform { setContentSize() {} }
class UIOpacity { opacity = 255; }
class Graphics {
  clear() {} circle() {} fill() {} stroke() {} moveTo() {} lineTo() {}
}
class Label { static HorizontalAlign = { CENTER: 0 }; static VerticalAlign = { CENTER: 0 }; }
class TestNode {
  children: TestNode[] = []; parent?: TestNode;
  active = true; isValid = true; layer = 1;
  position = new Vec3(); scale = new Vec3(1, 1, 1);
  components = new Map();
  constructor(public name: string) {}
  addChild(node: TestNode) { node.parent = this; this.children.push(node); }
  getChildByName(name: string) { return this.children.find((node) => node.name === name); }
  setSiblingIndex(index: number) {
    if (!this.parent) return;
    const siblings = this.parent.children;
    siblings.splice(siblings.indexOf(this), 1); siblings.splice(index, 0, this);
  }
  getComponent(type: any) { return this.components.get(type); }
  addComponent(type: any) { const component = new type(); this.components.set(type, component); return component; }
  setPosition(value: Vec3) { this.position = value; }
  getPosition() { return this.position; }
  setScale(value: Vec3) { this.scale = value; }
}

test("反馈独立于工具层，完成/中断都恢复镜头与缩放且淡出", () => {
  const tweens: any[] = [];
  const tween = (target: any) => {
    const steps: Array<() => void> = [];
    const result = {
      target, stopped: false, finished: false,
      to(_seconds: number, properties: object) { steps.push(() => Object.assign(target, properties)); return result; },
      delay() { return result; },
      call(callback: () => void) { steps.push(callback); return result; },
      start() { return result; }, stop() { result.stopped = true; },
      finish() {
        if (result.stopped || result.finished) return;
        result.finished = true;
        steps.forEach((step) => step());
      },
    };
    tweens.push(result); return result;
  };
  const h = methods(["playComboFeedback", "stopComboFeedback"], {
    Vec3, UITransform, UIOpacity, Graphics, Label, Color: class {}, tween,
    getHulebuComboFeedbackProfile,
    centerLayoutX: (x: number) => x - 195, centerLayoutY: (y: number) => 422 - y,
    scaleLayoutValue: (n: number) => n, RUNTIME_CAMERA_NAME: "RuntimeCamera",
    TOOL_OVERLAY_ROOT_NAME: "ToolOverlayRoot", CAMERA_Z: 1000,
  });
  const root = new TestNode("Canvas");
  const tools = new TestNode("ToolOverlayRoot"); root.addChild(tools);
  const overlay = new TestNode("RewardOverlay"); root.addChild(overlay);
  const camera = new TestNode("RuntimeCamera"); camera.position = new Vec3(0, 0, 1000); root.addChild(camera);
  Object.assign(h, {
    node: root, latestLayout: { scale: 1 }, comboFeedbackSequence: 0,
    ensureToolOverlayRoot: () => tools,
    ensureChild: (parent: TestNode, name: string) => {
      let child = parent.getChildByName(name);
      if (!child) { child = new TestNode(name); parent.addChild(child); }
      return child;
    },
    resolveTableRect: () => ({ centerX: 195, centerY: 350 }),
  });
  h.playComboFeedback("hu");
  const feedback = root.getChildByName("ComboFeedbackOverlay");
  expect(feedback).toBeDefined();
  expect(root.children.at(-1)).toBe(feedback);
  expect(feedback?.getComponent(UIOpacity)).toBeDefined();
  tools.active = false;
  expect(feedback?.active).toBe(true);
  tweens.forEach((entry) => entry.finish());
  expect(feedback?.active).toBe(false);
  expect(camera.position).toEqual(new Vec3(0, 0, 1000));
  h.playComboFeedback("gang");
  h.stopComboFeedback();
  tweens.forEach((entry) => entry.finish());
  expect(feedback?.active).toBe(false);
  expect(feedback?.scale).toEqual(new Vec3(1, 1, 1));
  expect(camera.position).toEqual(new Vec3(0, 0, 1000));
});

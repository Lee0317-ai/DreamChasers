import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test, vi } from "vitest";

const source = ts.createSourceFile("BoardLayerBinder.ts", fs.readFileSync(path.resolve(__dirname,
  "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/BoardLayerBinder.ts"), "utf8"), ts.ScriptTarget.Latest, true);
const binder = source.statements.find((node) => ts.isClassDeclaration(node) && node.name?.text === "BoardLayerBinder") as ts.ClassDeclaration;
const names = ["getCanvasPointerLayoutLocation", "getCanvasPointerClientPosition", "handleCanvasPointerEnd",
  "handleBoardPointerEnd", "getBoardPointerUiLocation",
  "selectTileAtUiPoint", "isTileCurrentlySelectable", "isTileCoveredByHigherTile", "getTileEventRect",
  "getOverlapRatio", "acceptPointerSelection", "applyBoardNodes", "bindCanvasPointerEvents", "unbindCanvasPointerEvents"];
const methods = binder.members.filter((node) => ts.isMethodDeclaration(node) && names.includes(node.name.getText(source)));
const fieldNames = ["canvasPointerEndHandler", "canvasPointerCaptureHandler", "canvasPointerBoardRevisions",
  "canvasPointerBoardRevision", "boardRevision"];
const fields = binder.members.filter((node) => ts.isPropertyDeclaration(node) && fieldNames.includes(node.name.getText(source)));
const code = ts.transpileModule("class Subject {" + [...fields, ...methods].map((node) => node.getText(source)).join("\n") + "}\nSubject;",
  { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;

class Point {
  constructor(public x = 0, public y = 0) {}
}

class HitRect {
  constructor(public x: number, public y: number, public width: number, public height: number) {}
  get xMin() { return this.x; }
  get xMax() { return this.x + this.width; }
  get yMin() { return this.y; }
  get yMax() { return this.y + this.height; }
  contains(point: Point) {
    return point.x >= this.xMin && point.x <= this.xMax && point.y >= this.yMin && point.y <= this.yMax;
  }
}

function harness(width: number, height: number, left = 0, top = 0) {
  const listeners: Array<{ type: string; handler: (event: object) => void; capture: boolean }> = [];
  const clock = { now: 1000 };
  const game = { canvas: { width: width * 2, height: height * 2,
    getBoundingClientRect: () => ({ width, height, left, top }),
    addEventListener(type: string, handler: (event: object) => void, capture = false) {
      listeners.push({ type, handler, capture });
    },
    removeEventListener(type: string, handler: (event: object) => void, capture = false) {
      const index = listeners.findIndex((listener) => listener.type === type && listener.handler === handler && listener.capture === capture);
      if (index >= 0) listeners.splice(index, 1);
    },
  } as unknown };
  const Subject = vm.runInNewContext(code, {
    game, Vec2: Point, Vec3: Point, Rect: HitRect, Date: { now: () => clock.now },
    resolveHulebuRuntimeLayout: () => ({ width: 390, height: 844, scale: 1 }),
    centerLayoutX: (value: number) => value - 195, centerLayoutY: (value: number) => 422 - value,
    scaleLayoutValue: (value: number, scale: number) => Math.round(value * scale),
    TILE_WIDTH: 32, TILE_HEIGHT: 43, TILE_TOP_LAYER_THRESHOLD: 2, TILE_TOP_SCALE_BOOST: 1.04,
    TILE_LOCK_OVERLAP_THRESHOLD: 0.08,
  });
  const h = new Subject();
  const selected: string[] = [];
  const pool = { active: false, children: [] as any[] };
  const loosePool = { active: false, children: [] as any[] };
  Object.assign(h, { currentTiles: [], lastAcceptedPointerAt: 0, tileClickHandler: (id: string) => selected.push(id),
    ensureTilePool: () => pool, ensureLooseTilePool: () => loosePool, ensureBoardHitArea() {}, drawLooseTileZone() {},
    applyTileVisual() {}, bindTileClick() {},
    createTileNode(parent: typeof pool) {
      const node = { active: true, get activeInHierarchy() { return this.active; },
        setPosition() {}, setSiblingIndex() {}, getSiblingIndex: () => 0 };
      parent.children.push(node);
      return node;
    },
  });
  const projectedPoint = (x: number, y: number) => {
    const fit = Math.min(width / 390, height / 844);
    return { clientX: left + width / 2 + (x - 195) * fit, clientY: top + height / 2 + (422 - y) * fit };
  };
  const dispatch = (type: string, event: object, cocosHandler = () => {}) => {
    listeners.filter((listener) => listener.type === type && listener.capture).forEach((listener) => listener.handler(event));
    cocosHandler();
    listeners.filter((listener) => listener.type === type && !listener.capture).forEach((listener) => listener.handler(event));
  };
  return { h, game, selected, projectedPoint, dispatch, listeners, clock };
}

function tile(id: string, zIndex = 0, interactable = true) {
  return { node: { activeInHierarchy: true, getSiblingIndex: () => zIndex },
    model: { tileId: id, position: { x: 70, y: 468 }, zIndex, interactable, dimmed: !interactable } };
}

test.each([[390, 844], [1280, 900], [390, 1000], [320, 568], [600, 844]])(
  "%ix%i 的真实投影点击还原为同一牌面命中坐标", (width, height) => {
    expect(methods).toHaveLength(names.length);
    const { h, projectedPoint } = harness(width, height, 24, 38);
    const point = h.getCanvasPointerLayoutLocation(projectedPoint(70, 468));
    expect(point.x).toBeCloseTo(70);
    expect(point.y).toBeCloseTo(376);
  },
);

test.each(["mouse", "touch"])("宽屏 %s 输入准确选中亮牌，不会命中缩放前的错误位置", (kind) => {
  const { h, selected, projectedPoint } = harness(1280, 900);
  h.currentTiles = [tile("visible")];
  const pointer = projectedPoint(70, 468);
  const event = { ...(kind === "touch" ? { changedTouches: [pointer] } : pointer),
    preventDefault: vi.fn(), stopPropagation: vi.fn() };
  h.handleCanvasPointerEnd(event);
  expect(selected).toEqual(["visible"]);
  expect(event.preventDefault).toHaveBeenCalledOnce();
});

test("锁牌与被高层遮盖的牌不派发选择", () => {
  const { h, selected, projectedPoint } = harness(1280, 900);
  const event = { ...projectedPoint(70, 468), preventDefault() {}, stopPropagation() {} };
  h.currentTiles = [tile("locked", 0, false)];
  h.handleCanvasPointerEnd(event);
  h.currentTiles = [tile("covered"), tile("blocker", 1, false)];
  h.handleCanvasPointerEnd(event);
  expect(selected).toEqual([]);
});

test("同一次触摸兼容产生的鼠标事件不会重复选牌", () => {
  const { h, selected, projectedPoint } = harness(390, 844);
  h.currentTiles = [tile("visible")];
  const pointer = projectedPoint(70, 468);
  h.handleCanvasPointerEnd({ changedTouches: [pointer], preventDefault() {}, stopPropagation() {} });
  h.handleCanvasPointerEnd({ ...pointer, preventDefault() {}, stopPropagation() {} });
  expect(selected).toEqual(["visible"]);
});

test("不存在画布、坐标或有效显示尺寸时忽略输入", () => {
  const { h, game } = harness(1280, 0);
  expect(h.getCanvasPointerLayoutLocation({ clientX: 70, clientY: 468 })).toBeNull();
  expect(h.getCanvasPointerLayoutLocation({})).toBeNull();
  game.canvas = null;
  expect(h.getCanvasPointerLayoutLocation({ clientX: 70, clientY: 468 })).toBeNull();
});

test.each([
  ["pointerup", "事件进入"], ["mouseup", "事件进入"], ["touchend", "事件进入"],
  ["pointerup", "大厅续局"], ["mouseup", "大厅续局"], ["touchend", "大厅续局"],
])("%s 在%s时不穿透选中新展示的棋盘", (type, entry) => {
  const { h, selected, projectedPoint, dispatch } = harness(1280, 900);
  if (entry === "大厅续局") h.applyBoardNodes([tile("previous").model]);
  h.bindCanvasPointerEvents();
  const pointer = projectedPoint(70, 468);
  const event = { ...(type === "touchend" ? { changedTouches: [pointer] } : pointer),
    preventDefault: vi.fn(), stopPropagation: vi.fn() };
  dispatch(type, event, () => h.applyBoardNodes([tile("new-board").model]));
  expect(selected).toEqual([]);
  expect(event.preventDefault).not.toHaveBeenCalled();
});

test.each(["pointerup", "mouseup", "touchend"])("%s 在棋盘未变时保留兜底选牌", (type) => {
  const { h, selected, projectedPoint, dispatch } = harness(1280, 900);
  h.applyBoardNodes([tile("visible").model]);
  h.bindCanvasPointerEvents();
  const pointer = projectedPoint(70, 468);
  dispatch(type, { ...(type === "touchend" ? { changedTouches: [pointer] } : pointer),
    preventDefault() {}, stopPropagation() {} });
  expect(selected).toEqual(["visible"]);
});

test.each(["pointerup", "mouseup", "touchend"])("%s 在 Cocos 派发过程中展示棋盘时不向新棋盘继续选牌", (type) => {
  const { h, selected, projectedPoint, dispatch } = harness(1280, 900);
  h.bindCanvasPointerEvents();
  const pointer = projectedPoint(70, 468);
  dispatch(type, { ...(type === "touchend" ? { changedTouches: [pointer] } : pointer),
    preventDefault() {}, stopPropagation() {} }, () => {
    h.applyBoardNodes([tile("new-board").model]);
    const cocosEvent = { getUILocation: () => new Point(70, 376), propagationStopped: false };
    h.handleBoardPointerEnd(cocosEvent);
    expect(cocosEvent.propagationStopped).toBe(false);
  });
  expect(selected).toEqual([]);
});

test.each(["mouseup", "touchend"])("%s 未切换棋盘时 Cocos 选牌一次，下一次输入仍可选牌", (type) => {
  const { h, selected, projectedPoint, dispatch, clock } = harness(1280, 900);
  h.applyBoardNodes([tile("first").model]);
  h.tileClickHandler = (id: string) => {
    selected.push(id);
    h.applyBoardNodes([tile("second").model]);
  };
  h.bindCanvasPointerEvents();
  const pointer = projectedPoint(70, 468);
  const event = () => ({ ...(type === "touchend" ? { changedTouches: [pointer] } : pointer),
    preventDefault() {}, stopPropagation() {} });
  const cocosHandler = () => h.handleBoardPointerEnd({ getUILocation: () => new Point(70, 376) });
  dispatch(type, event(), cocosHandler);
  expect(selected).toEqual(["first"]);
  clock.now += 100;
  dispatch(type, event(), cocosHandler);
  expect(selected).toEqual(["first", "second"]);
});

test("没有 DOM 画布事件的 Cocos 原生输入仍可选择", () => {
  const { h, selected } = harness(390, 844);
  h.applyBoardNodes([tile("visible").model]);
  h.handleBoardPointerEnd({ getUILocation: () => new Point(70, 376) });
  expect(selected).toEqual(["visible"]);
});

test("Cocos 点牌重绘后同次松手不重复选择，下一次正常输入仍可选择", () => {
  const { h, selected, projectedPoint, dispatch, clock } = harness(1280, 900);
  h.applyBoardNodes([tile("first").model]);
  h.tileClickHandler = (id: string) => {
    selected.push(id);
    h.applyBoardNodes([tile("second").model]);
  };
  h.bindCanvasPointerEvents();
  const event = () => ({ ...projectedPoint(70, 468), preventDefault() {}, stopPropagation() {} });
  dispatch("mouseup", event(), () => {
    h.selectTileAtUiPoint(new Point(70, 376));
    clock.now += 100;
  });
  expect(selected).toEqual(["first"]);
  dispatch("mouseup", event());
  expect(selected).toEqual(["first", "second"]);
});

test("销毁解绑捕获与冒泡监听，之后松手不再选牌", () => {
  const { h, selected, projectedPoint, dispatch, listeners } = harness(1280, 900);
  h.applyBoardNodes([tile("visible").model]);
  h.bindCanvasPointerEvents();
  expect(listeners.filter((listener) => listener.capture)).toHaveLength(3);
  expect(listeners.filter((listener) => !listener.capture)).toHaveLength(3);
  h.unbindCanvasPointerEvents();
  expect(listeners).toHaveLength(0);
  dispatch("mouseup", { ...projectedPoint(70, 468), preventDefault() {}, stopPropagation() {} });
  expect(selected).toEqual([]);
});

import { _decorator, Button, Color, Component, Graphics, Label, Node, resources, Sprite, SpriteFrame, UITransform, Vec3 } from "cc";
import {
  centerLayoutX,
  centerLayoutY,
  resolveHulebuRuntimeLayout,
  scaleLayoutValue,
} from "./bootstrap/HulebuSampleSceneModel";
import type { HulebuCellNodeModel } from "./contracts/HulebuSceneModel";
import { HulebuTileSpriteCatalog } from "./assets/HulebuTileSpriteCatalog";
import { safeApplySpriteFrame } from "./utils/HulebuSpriteSafety";
import { HULEBU_FORMAL_UI_SPRITES } from "./assets/HulebuFormalUiCatalog";
import { resolveHulebuPortraitZones } from "./bootstrap/HulebuPortraitLayout";

const { ccclass, property } = _decorator;
// T326: 槽位放大 1.3 倍,让牌更清晰。
const CELL_WIDTH = 52;
const CELL_HEIGHT = 70;
const CELL_GAP = 4;
// T314 薄荷海风令牌: 空槽沙滩色凹陷感、占用槽奶油、弃牌槽香蕉黄。
const EMPTY_SLOT_FILL = new Color(242, 216, 164, 255);
const EMPTY_SLOT_STROKE = new Color(59, 42, 32, 255);
const OCCUPIED_SLOT_FILL = new Color(255, 243, 220, 255);
const DISCARD_SLOT_FILL = new Color(255, 237, 174, 255);
const DISCARD_SLOT_STROKE = new Color(241, 181, 55, 255);
const HAND_SLOTS_SPRITE_PATH = HULEBU_FORMAL_UI_SPRITES.board.handSlots;
// T327: 备用槽托盘用更浅的沙色半透明，跟主槽木托盘区分开。
const RESERVE_TRAY_FILL = new Color(250, 236, 208, 200);

interface SlotLayout {
  width: number;
  height: number;
  centerX: number;
  slotY: number;
  reserveY: number;
  scale: number;
}

@ccclass("SlotLayerBinder")
export class SlotLayerBinder extends Component {
  @property([Node])
  slotNodes: Node[] = [];

  @property([Node])
  reserveNodes: Node[] = [];

  private slotClickHandler: ((slotIndex: number) => void) | null = null;
  private readonly slotTouchHandlers = new WeakMap<Node, () => void>();
  private readonly tileSpriteCatalog = new HulebuTileSpriteCatalog();
  private readonly pendingSpriteKeys = new WeakMap<Node, string>();
  private discardSelectionActive = false;

  setSlotClickHandler(handler: ((slotIndex: number) => void) | null): void {
    this.slotClickHandler = handler;
  }

  setDiscardSelectionActive(active: boolean): void {
    this.discardSelectionActive = active;
  }

  applySlotNodes(slotModels: HulebuCellNodeModel[], reserveModels: HulebuCellNodeModel[]): void {
    const layout = this.getVisibleLayout();
    this.applySlotTrayArt(layout, slotModels.length);
    this.applyReserveTray(layout, reserveModels.length);
    this.applyCells("Slot", this.node, this.slotNodes, slotModels, layout.slotY, layout);
    this.applyCells(
      "Reserve",
      this.node.getChildByName("ReserveRoot") ?? this.node,
      this.reserveNodes,
      reserveModels,
      layout.reserveY,
      layout,
    );
  }

  // T327: 备用槽加托盘底板 + “暂存”标签，空着时也有容器语义，不再是一个孤立方块。
  private applyReserveTray(layout: SlotLayout, reserveCount: number): void {
    if (reserveCount <= 0) {
      return;
    }
    const trayNode = this.ensureReserveTrayNode();
    const cellWidth = scaleLayoutValue(CELL_WIDTH, layout.scale);
    const cellGap = scaleLayoutValue(CELL_GAP, layout.scale);
    const rowWidth = reserveCount * cellWidth + Math.max(0, reserveCount - 1) * cellGap;
    const transform = trayNode.getComponent(UITransform)!;
    // 托盘 = 格子 + 上沿一行标签高度 + 两侧窄边。
    const trayHeight = scaleLayoutValue(CELL_HEIGHT, layout.scale) + scaleLayoutValue(18, layout.scale);
    transform.setContentSize(rowWidth + scaleLayoutValue(12, layout.scale), trayHeight);
    // reserveY 是从屏幕底部算的距离;托盘中心上移 9px(数值增大),让顶部多出一条 18px 标签带,底部与格子齐平。
    trayNode.setPosition(new Vec3(
      centerLayoutX(layout.centerX, layout),
      centerLayoutY(layout.reserveY + scaleLayoutValue(9, layout.scale), layout),
      -2,
    ));
    const slotTray = this.node.getChildByName("SlotTrayArt");
    trayNode.setSiblingIndex(slotTray ? slotTray.getSiblingIndex() + 1 : 0);

    const graphics = trayNode.getComponent(Graphics) ?? trayNode.addComponent(Graphics);
    graphics.clear();
    graphics.fillColor = RESERVE_TRAY_FILL;
    graphics.strokeColor = EMPTY_SLOT_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, layout.scale);
    graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(8, layout.scale));
    graphics.fill();
    graphics.stroke();

    const label = this.ensureReserveLabel(trayNode, layout.scale);
    label.string = "暂存";
    // 标签在托盘顶部那条 18px 的带子里居中。
    label.node.setPosition(new Vec3(0, trayHeight / 2 - scaleLayoutValue(9, layout.scale), 1));
  }

  private ensureReserveTrayNode(): Node {
    let trayNode = this.node.getChildByName("ReserveTray");
    if (!trayNode) {
      trayNode = new Node("ReserveTray");
      trayNode.layer = this.node.layer;
      this.node.addChild(trayNode);
      trayNode.addComponent(UITransform);
    }
    trayNode.active = true;
    return trayNode;
  }

  private ensureReserveLabel(parent: Node, scale: number): Label {
    let labelNode = parent.getChildByName("ReserveLabel");
    if (!labelNode) {
      labelNode = new Node("ReserveLabel");
      labelNode.layer = parent.layer;
      parent.addChild(labelNode);
      labelNode.addComponent(UITransform).setContentSize(scaleLayoutValue(60, scale), scaleLayoutValue(14, scale));
    }
    labelNode.active = true;
    // 标签贴在托盘上沿内侧。
    labelNode.setPosition(new Vec3(0, scaleLayoutValue(CELL_HEIGHT + 8, scale) / 2, 1));
    const label = labelNode.getComponent(Label) ?? labelNode.addComponent(Label);
    label.fontSize = scaleLayoutValue(11, scale);
    label.lineHeight = scaleLayoutValue(14, scale);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    label.color = new Color(120, 92, 70, 255);
    return label;
  }

  private applySlotTrayArt(layout: SlotLayout, slotCount: number): void {
    const trayNode = this.ensureSlotTrayArtNode(layout, slotCount);
    const sprite = trayNode.getComponent(Sprite) ?? trayNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    resources.load(HAND_SLOTS_SPRITE_PATH, SpriteFrame, (error, spriteFrame) => {
      if (error || !spriteFrame) {
        trayNode.active = false;
        return;
      }

      if (!safeApplySpriteFrame(trayNode, sprite, spriteFrame)) {
        return;
      }
      trayNode.active = true;
    });
  }

  // T314: 海风木托盘按手牌槽数量自适应宽度,垫在槽位后面。
  private ensureSlotTrayArtNode(layout: SlotLayout, slotCount: number): Node {
    let trayNode = this.node.getChildByName("SlotTrayArt");
    if (!trayNode) {
      trayNode = new Node("SlotTrayArt");
      trayNode.layer = this.node.layer;
      this.node.addChild(trayNode);
    }

    const uiTransform = trayNode.getComponent(UITransform) ?? trayNode.addComponent(UITransform);
    const rowWidth = Math.max(1, slotCount) * (CELL_WIDTH + CELL_GAP) - CELL_GAP + 30;
    uiTransform.setContentSize(scaleLayoutValue(rowWidth, layout.scale), scaleLayoutValue(CELL_HEIGHT + 22, layout.scale));
    trayNode.setPosition(new Vec3(centerLayoutX(layout.centerX, layout), centerLayoutY(layout.slotY, layout), -2));
    trayNode.setSiblingIndex(0);
    return trayNode;
  }

  private applyCells(
    prefix: "Slot" | "Reserve",
    root: Node,
    nodes: Node[],
    models: HulebuCellNodeModel[],
    y: number,
    layout: SlotLayout,
  ): void {
    const scale = layout.scale;
    const cellWidth = scaleLayoutValue(CELL_WIDTH, scale);
    const cellGap = scaleLayoutValue(CELL_GAP, scale);
    const width = models.length * cellWidth + Math.max(0, models.length - 1) * cellGap;

    nodes.forEach((node, index) => {
      if (index >= models.length) {
        node.active = false;
      }
    });
    models.forEach((model, index) => {
      const node = nodes[index] ?? this.ensureCellNode(root, prefix, index, scale);
      nodes[index] = node;

      node.name = model.name;
      node.active = true;
      const cellX = layout.centerX + index * (cellWidth + cellGap) - width / 2 + cellWidth / 2;
      node.setPosition(new Vec3(centerLayoutX(cellX, layout), centerLayoutY(y, layout), 0));
      this.applyCellVisual(node, model, scale, prefix);
      this.bindCellClick(node, model, prefix);
      const label = this.ensureCellLabel(node, scale);
      this.configureLabel(label, scale);
      label.node.active = model.occupied;
      label.node.setSiblingIndex(node.children.length - 1);
      label.string = model.label ?? "";
      this.applyCellSprite(node, model, scale, label);
    });
  }

  private ensureCellNode(root: Node, prefix: "Slot" | "Reserve", index: number, scale: number): Node {
    const existing = root.getChildByName(`${prefix}_${index}`);
    if (existing) {
      return existing;
    }

    const node = new Node(`${prefix}_${index}`);
    node.layer = root.layer;
    root.addChild(node);
    node.addComponent(UITransform).setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
    node.addComponent(Graphics);
    node.addComponent(Button);

    const labelNode = new Node("Label");
    labelNode.layer = root.layer;
    node.addChild(labelNode);
    labelNode.addComponent(UITransform).setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
    const label = labelNode.addComponent(Label);
    this.configureLabel(label, scale);

    return node;
  }

  private bindCellClick(node: Node, model: HulebuCellNodeModel, prefix: "Slot" | "Reserve"): void {
    const existing = this.slotTouchHandlers.get(node);
    if (existing) {
      node.off(Node.EventType.TOUCH_END, existing, this);
      node.off(Button.EventType.CLICK, existing, this);
    }

    const button = node.getComponent(Button) ?? node.addComponent(Button);
    button.interactable = prefix === "Slot" && model.occupied && this.discardSelectionActive;
    const handler = (): void => {
      if (prefix !== "Slot" || !model.occupied || !this.discardSelectionActive) {
        return;
      }

      this.slotClickHandler?.(model.index);
    };

    node.on(Node.EventType.TOUCH_END, handler, this);
    node.on(Button.EventType.CLICK, handler, this);
    this.slotTouchHandlers.set(node, handler);
  }

  private applyCellVisual(
    node: Node,
    model: HulebuCellNodeModel,
    scale: number,
    prefix: "Slot" | "Reserve",
  ): void {
    const cellWidth = scaleLayoutValue(CELL_WIDTH, scale);
    const cellHeight = scaleLayoutValue(CELL_HEIGHT, scale);
    const uiTransform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    uiTransform.setContentSize(cellWidth, cellHeight);

    const graphics = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    graphics.clear();
    const isDiscardTarget = prefix === "Slot" && model.occupied && this.discardSelectionActive;
    graphics.fillColor = isDiscardTarget ? DISCARD_SLOT_FILL : model.occupied ? OCCUPIED_SLOT_FILL : EMPTY_SLOT_FILL;
    graphics.strokeColor = isDiscardTarget
      ? DISCARD_SLOT_STROKE
      : EMPTY_SLOT_STROKE;
    graphics.lineWidth = scaleLayoutValue(isDiscardTarget ? 5 : 3, scale);
    graphics.roundRect(-cellWidth / 2, -cellHeight / 2, cellWidth, cellHeight, scaleLayoutValue(6, scale));
    graphics.fill();
    graphics.stroke();
  }


  private applyCellSprite(node: Node, model: HulebuCellNodeModel, scale: number, label: Label): void {
    const artNode = this.ensureCellArtNode(node, scale);
    const sprite = artNode.getComponent(Sprite) ?? artNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.spriteFrame = null;
    artNode.active = false;
    label.node.active = model.occupied;

    const tileKey = model.prefabKey;
    if (!model.occupied || !tileKey) {
      return;
    }

    this.pendingSpriteKeys.set(node, tileKey);
    this.tileSpriteCatalog.loadTileSpriteFrame(tileKey, (spriteFrame: SpriteFrame | null) => {
      if (this.pendingSpriteKeys.get(node) !== tileKey || !spriteFrame) {
        return;
      }

      if (!safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
        return;
      }
      artNode.active = true;
      label.node.active = false;
    });
  }

  private ensureCellLabel(node: Node, scale: number): Label {
    const labelNode = node.getChildByName("Label") ?? new Node("Label");
    labelNode.layer = node.layer;
    if (!labelNode.parent) {
      node.addChild(labelNode);
    }
    labelNode.active = true;
    const labelTransform = labelNode.getComponent(UITransform) ?? labelNode.addComponent(UITransform);
    labelTransform.setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
    return labelNode.getComponent(Label) ?? labelNode.addComponent(Label);
  }

  private ensureCellArtNode(parent: Node, scale: number): Node {
    let artNode = parent.getChildByName("TileArt");
    if (!artNode) {
      artNode = new Node("TileArt");
      artNode.layer = parent.layer;
      parent.addChild(artNode);
    }

    const uiTransform = artNode.getComponent(UITransform) ?? artNode.addComponent(UITransform);
    uiTransform.setContentSize(scaleLayoutValue(CELL_WIDTH, scale), scaleLayoutValue(CELL_HEIGHT, scale));
    artNode.setSiblingIndex(parent.children.length - 1);
    return artNode;
  }

  private configureLabel(label: Label, scale: number): void {
    const width = scaleLayoutValue(CELL_WIDTH, scale);
    const height = scaleLayoutValue(CELL_HEIGHT, scale);
    label.node.setPosition(new Vec3(0, 0, 1));
    label.node.getComponent(UITransform)?.setContentSize(width, height);
    label.fontSize = scaleLayoutValue(16, scale);
    label.lineHeight = scaleLayoutValue(20, scale);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    label.color = new Color(56, 42, 32, 255);
  }

  private getVisibleLayout(): SlotLayout {
    const visibleSize = getVisibleLayoutSize();
    const zones = resolveHulebuPortraitZones(visibleSize);
    return {
      width: visibleSize.width,
      height: visibleSize.height,
      centerX: Math.round(visibleSize.width / 2),
      slotY: zones.slotY,
      reserveY: zones.reserveY,
      scale: visibleSize.scale,
    };
  }
}

function getVisibleLayoutSize(): { width: number; height: number; cssHeight: number; scale: number } {
  const visibleSize = resolveHulebuRuntimeLayout();
  return {
    width: visibleSize.width,
    height: visibleSize.height,
    cssHeight: visibleSize.cssHeight,
    scale: visibleSize.scale,
  };
}

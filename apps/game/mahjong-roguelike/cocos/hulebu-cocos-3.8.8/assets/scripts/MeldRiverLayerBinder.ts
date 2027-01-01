import { _decorator, BlockInputEvents, Button, Color, Component, Graphics, Label, Node, resources, Sprite, SpriteFrame, UITransform, Vec3 } from "cc";
import {
  centerLayoutX,
  centerLayoutY,
  resolveHulebuRuntimeLayout,
  scaleLayoutValue,
} from "./bootstrap/HulebuSampleSceneModel";
import type { HulebuOpenMeldNodeModel, HulebuRiverNodeModel } from "./contracts/HulebuSceneModel";
import { HulebuTileSpriteCatalog } from "./assets/HulebuTileSpriteCatalog";
import { safeApplySpriteFrame } from "./utils/HulebuSpriteSafety";
import { resolveHulebuPortraitZones } from "./bootstrap/HulebuPortraitLayout";
import { HULEBU_SEASIDE_UI_SPRITES } from "./assets/HulebuSeasideUiCatalog";

const { ccclass, property } = _decorator;
const MELD_WIDTH = 82;
const MELD_HEIGHT = 56;
const GAP = 7;
const MELD_TILE_WIDTH = 19;
const MELD_TILE_HEIGHT = 27;
// T326: 明牌/牌河收编为小圆钮,不再占中部大条。
const MELD_ENTRY_WIDTH = 56;
const MELD_ENTRY_HEIGHT = 56;
// T314 薄荷海风令牌: cream 面板 + ink 描边,徽章珊瑚红,深色衬底用 sea-deep。
const PANEL_FILL = new Color(255, 243, 220, 255);
const PANEL_STROKE = new Color(59, 42, 32, 255);
const PANEL_EMPTY_FILL = new Color(242, 216, 164, 255);
const DISCARD_SELECTION_STROKE = new Color(241, 181, 55, 255);
const BADGE_FILL = new Color(240, 74, 62, 240);
const BADGE_TEXT = new Color(255, 248, 236, 255);
const LABEL_TEXT = new Color(59, 42, 32, 255);
// T327: 牌河空格虚线框用浅棕,弱化空格视觉权重。
const RIVER_EMPTY_STROKE = new Color(120, 92, 70, 90);

@ccclass("MeldRiverLayerBinder")
export class MeldRiverLayerBinder extends Component {
  @property([Node])
  meldNodes: Node[] = [];

  @property([Node])
  riverNodes: Node[] = [];

  private readonly tileSpriteCatalog = new HulebuTileSpriteCatalog();
  private readonly pendingSpriteKeys = new WeakMap<Node, string>();
  private meldPoolExpanded = false;
  private openMeldCount = 0;
  private discardSelectionActive = false;

  setDiscardSelectionActive(active: boolean): void {
    this.discardSelectionActive = active;
  }

  applyMeldRiverNodes(openMelds: HulebuOpenMeldNodeModel[], riverNodes: HulebuRiverNodeModel[]): void {
    const layout = resolveHulebuRuntimeLayout();
    this.applyOpenMelds(openMelds, layout);
    this.applyRiver(riverNodes, layout);
  }

  private applyOpenMelds(openMelds: HulebuOpenMeldNodeModel[], layout: ReturnType<typeof resolveHulebuRuntimeLayout>): void {
    const y = resolveHulebuPortraitZones(layout).riverY;
    const visibleMelds = openMelds.slice(0, 4);
    this.openMeldCount = visibleMelds.length;
    const totalWidth = visibleMelds.length * MELD_WIDTH + Math.max(0, visibleMelds.length - 1) * GAP;
    const poolWidth = Math.max(150, Math.min(366, totalWidth + 20));
    const poolX = scaleLayoutValue(8 + poolWidth / 2, layout.scale);
    const poolY = y + scaleLayoutValue(65, layout.scale);
    this.drawOpenMeldEntry(y, visibleMelds.length, layout);
    this.drawOpenMeldPool(poolX, poolY, poolWidth, visibleMelds.length, layout);
    const startX = scaleLayoutValue(8 + (poolWidth - totalWidth) / 2 + MELD_WIDTH / 2, layout.scale);
    this.meldNodes.forEach((node) => {
      node.active = false;
    });

    visibleMelds.forEach((meld, index) => {
      const node = this.meldNodes[index] ?? this.ensureNode("OpenMeld", index, MELD_WIDTH, MELD_HEIGHT, layout.scale);
      this.meldNodes[index] = node;
      node.name = meld.name;
      node.active = this.meldPoolExpanded;
      node.setPosition(new Vec3(
        centerLayoutX(startX + index * scaleLayoutValue(MELD_WIDTH + GAP, layout.scale), layout),
        centerLayoutY(poolY - scaleLayoutValue(8, layout.scale), layout),
        0,
      ));
      this.drawMeld(node, meld, layout.scale);
    });
  }

  private drawOpenMeldEntry(
    y: number,
    meldCount: number,
    layout: ReturnType<typeof resolveHulebuRuntimeLayout>,
  ): void {
    const entry = this.node.getChildByName("OpenMeldPoolEntry") ?? new Node("OpenMeldPoolEntry");
    entry.layer = this.node.layer;
    if (!entry.parent) {
      this.node.addChild(entry);
    }
    entry.active = true;
    // T326: 移到左上角,小圆钮。
    entry.setPosition(new Vec3(
      centerLayoutX(scaleLayoutValue(28, layout.scale), layout),
      centerLayoutY(y, layout),
      1,
    ));
    const transform = entry.getComponent(UITransform) ?? entry.addComponent(UITransform);
    transform.setContentSize(
      scaleLayoutValue(MELD_ENTRY_WIDTH, layout.scale),
      scaleLayoutValue(MELD_ENTRY_HEIGHT, layout.scale),
    );
    const graphics = entry.getComponent(Graphics) ?? entry.addComponent(Graphics);
    graphics.clear();
    graphics.fillColor = PANEL_FILL;
    graphics.strokeColor = PANEL_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, layout.scale);
    graphics.circle(0, 0, transform.width / 2);
    graphics.fill();
    graphics.stroke();
    const label = this.ensureLabel(entry, "Label");
    label.string = `${meldCount}`;
    label.fontSize = scaleLayoutValue(18, layout.scale);
    label.lineHeight = scaleLayoutValue(18, layout.scale);
    label.color = LABEL_TEXT;
    label.node.getComponent(UITransform)?.setContentSize(transform.width, transform.height);

    entry.getComponent(Button) ?? entry.addComponent(Button);
    entry.off(Button.EventType.CLICK, this.toggleOpenMeldPool, this);
    entry.on(Button.EventType.CLICK, this.toggleOpenMeldPool, this);
  }

  private readonly toggleOpenMeldPool = (): void => {
    this.meldPoolExpanded = !this.meldPoolExpanded;
    const entryLabel = this.node.getChildByName("OpenMeldPoolEntry")?.getComponentInChildren(Label);
    if (entryLabel) {
      entryLabel.string = `${this.openMeldCount}`;
    }
    const panel = this.node.getChildByName("OpenMeldPoolBackdrop");
    if (panel) {
      panel.active = this.meldPoolExpanded;
    }
    this.meldNodes.forEach((node, index) => {
      node.active = this.meldPoolExpanded && index < this.openMeldCount;
    });
  };

  private drawOpenMeldPool(
    x: number,
    y: number,
    width: number,
    meldCount: number,
    layout: ReturnType<typeof resolveHulebuRuntimeLayout>,
  ): void {
    const panel = this.node.getChildByName("OpenMeldPoolBackdrop") ?? new Node("OpenMeldPoolBackdrop");
    panel.layer = this.node.layer;
    if (!panel.parent) {
      this.node.addChild(panel);
    }
    panel.active = this.meldPoolExpanded;
    panel.setPosition(new Vec3(centerLayoutX(x, layout), centerLayoutY(y, layout), -1));
    panel.setSiblingIndex(0);
    const transform = panel.getComponent(UITransform) ?? panel.addComponent(UITransform);
    transform.setContentSize(scaleLayoutValue(width, layout.scale), scaleLayoutValue(82, layout.scale));
    const graphics = panel.getComponent(Graphics) ?? panel.addComponent(Graphics);
    panel.getComponent(BlockInputEvents) ?? panel.addComponent(BlockInputEvents);
    graphics.clear();
    graphics.fillColor = new Color(20, 80, 96, 224);
    graphics.strokeColor = PANEL_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, layout.scale);
    graphics.roundRect(-transform.width / 2, -transform.height / 2, transform.width, transform.height, scaleLayoutValue(8, layout.scale));
    graphics.fill();
    graphics.stroke();
    this.applyMeldPoolSprite(panel, transform.width, transform.height);

    const title = this.ensureLabel(panel, "Title");
    title.string = meldCount > 0 ? "已碰牌池" : "已碰牌池 · 暂无";
    title.fontSize = scaleLayoutValue(meldCount > 0 ? 11 : 12, layout.scale);
    title.lineHeight = scaleLayoutValue(14, layout.scale);
    title.color = new Color(250, 226, 171, 255);
    // T321: 空池时文案居中放,避免压在美术框顶部装饰上。
    title.node.setPosition(new Vec3(0, scaleLayoutValue(meldCount > 0 ? 31 : 0, layout.scale), 2));
    title.node.getComponent(UITransform)?.setContentSize(transform.width, scaleLayoutValue(18, layout.scale));
  }

  private applyMeldPoolSprite(panel: Node, width: number, height: number): void {
    let artNode = panel.getChildByName("MeldPoolArt");
    if (!artNode) {
      artNode = new Node("MeldPoolArt");
      artNode.layer = panel.layer;
      panel.addChild(artNode);
    }
    const transform = artNode.getComponent(UITransform) ?? artNode.addComponent(UITransform);
    transform.setContentSize(width, height);
    artNode.setPosition(new Vec3(0, 0, 0));
    artNode.setSiblingIndex(0);
    const sprite = artNode.getComponent(Sprite) ?? artNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    artNode.active = false;
    resources.load(HULEBU_SEASIDE_UI_SPRITES.board.meldPool, SpriteFrame, (error, spriteFrame) => {
      if (error || !spriteFrame || !safeApplySpriteFrame(artNode, sprite, spriteFrame)) {
        return;
      }
      panel.getComponent(Graphics)?.clear();
      artNode.active = true;
    });
  }

  private applyRiver(riverNodes: HulebuRiverNodeModel[], layout: ReturnType<typeof resolveHulebuRuntimeLayout>): void {
    const y = resolveHulebuPortraitZones(layout).riverY;
    const occupiedCount = riverNodes.filter((river) => river.occupied).length;
    this.drawRiverStatus(y, occupiedCount, riverNodes.length, layout);
    const s = (value: number) => scaleLayoutValue(value, layout.scale);
    this.riverNodes.forEach((node, index) => { node.active = index < riverNodes.length; });
    riverNodes.forEach((river, index) => {
      const node = this.riverNodes[index] ?? this.ensureNode("River", index, 28, 38, layout.scale);
      this.riverNodes[index] = node;
      node.name = river.name;
      node.active = true;
      // T326: 牌河牌紧贴右上角圆钮左侧。
      node.setPosition(new Vec3(centerLayoutX(layout.width - s(56 + (riverNodes.length - 1 - index) * 31), layout), centerLayoutY(y + s(20), layout), 1));
      const graphics = node.getComponent(Graphics) ?? node.addComponent(Graphics);
      graphics.clear();
      // T327: 空格只画淡细框,有牌时才画实底,避免空格和有牌格视觉权重相同。
      if (river.occupied) {
        graphics.fillColor = PANEL_EMPTY_FILL;
        graphics.strokeColor = PANEL_STROKE;
        graphics.lineWidth = s(1);
        graphics.roundRect(-s(14), -s(19), s(28), s(38), s(5));
        graphics.fill();
        graphics.stroke();
      } else {
        graphics.strokeColor = RIVER_EMPTY_STROKE;
        graphics.lineWidth = s(1);
        graphics.roundRect(-s(14), -s(19), s(28), s(38), s(5));
        graphics.stroke();
      }
      const label = this.ensureLabel(node, "FallbackLabel");
      label.string = river.label ?? "";
      label.fontSize = s(12);
      label.color = LABEL_TEXT;
      label.node.active = river.occupied;
      const art = this.ensureTileArtNode(node, "RiverTile", 0, 26, 36, layout.scale);
      this.applyTileSprite(art, river.prefabKey, river.label ?? "", layout.scale, label);
      label.node.active = river.occupied && !art.active;
    });
  }

  private drawRiverStatus(
    y: number,
    occupiedCount: number,
    capacity: number,
    layout: ReturnType<typeof resolveHulebuRuntimeLayout>,
  ): void {
    const status = this.node.getChildByName("RiverStatus") ?? new Node("RiverStatus");
    status.layer = this.node.layer;
    if (!status.parent) {
      this.node.addChild(status);
    }
    status.active = true;
    // T326: 移到右上角,小圆钮。
    status.setPosition(new Vec3(
      centerLayoutX(layout.width - scaleLayoutValue(28, layout.scale), layout),
      centerLayoutY(y, layout),
      1,
    ));
    const transform = status.getComponent(UITransform) ?? status.addComponent(UITransform);
    transform.setContentSize(scaleLayoutValue(56, layout.scale), scaleLayoutValue(56, layout.scale));
    const graphics = status.getComponent(Graphics) ?? status.addComponent(Graphics);
    graphics.clear();
    graphics.fillColor = this.discardSelectionActive
      ? new Color(255, 231, 204, 255)
      : PANEL_FILL;
    graphics.strokeColor = this.discardSelectionActive ? DISCARD_SELECTION_STROKE : PANEL_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, layout.scale);
    graphics.circle(0, 0, transform.width / 2);
    graphics.fill();
    graphics.stroke();

    const label = this.ensureLabel(status, "Label");
    label.string = `${occupiedCount}/${capacity}`;
    label.fontSize = scaleLayoutValue(14, layout.scale);
    label.lineHeight = scaleLayoutValue(14, layout.scale);
    label.color = LABEL_TEXT;
    label.node.getComponent(UITransform)?.setContentSize(transform.width, transform.height);
  }

  private ensureNode(prefix: string, index: number, width: number, height: number, scale: number): Node {
    const existing = this.node.getChildByName(`${prefix}_${index}`);
    const node = existing ?? new Node(`${prefix}_${index}`);
    node.layer = this.node.layer;
    if (!existing) {
      this.node.addChild(node);
    }
    const uiTransform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    uiTransform.setContentSize(scaleLayoutValue(width, scale), scaleLayoutValue(height, scale));
    node.getComponent(Graphics) ?? node.addComponent(Graphics);
    this.ensureLabel(node, "FallbackLabel");
    return node;
  }

  private drawMeld(node: Node, meld: HulebuOpenMeldNodeModel, scale: number): void {
    const uiTransform = node.getComponent(UITransform);
    const graphics = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    const width = uiTransform?.width ?? scaleLayoutValue(MELD_WIDTH, scale);
    const height = uiTransform?.height ?? scaleLayoutValue(MELD_HEIGHT, scale);
    graphics.clear();
    graphics.fillColor = PANEL_FILL;
    graphics.strokeColor = PANEL_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, scale);
    graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(5, scale));
    graphics.fill();
    graphics.stroke();

    const badgeLabel = this.ensureLabel(node, "BadgeLabel");
    badgeLabel.string = this.getComboLabel(meld.type);
    badgeLabel.fontSize = scaleLayoutValue(12, scale);
    badgeLabel.lineHeight = scaleLayoutValue(15, scale);
    badgeLabel.color = BADGE_TEXT;
    badgeLabel.node.setPosition(new Vec3(0, scaleLayoutValue(15, scale), 2));
    badgeLabel.node.getComponent(UITransform)?.setContentSize(scaleLayoutValue(44, scale), scaleLayoutValue(16, scale));
    this.drawBadge(node, badgeLabel.node, scale);

    const fallbackLabel = this.ensureLabel(node, "FallbackLabel");
    fallbackLabel.string = `${meld.label} x${meld.count}`;
    fallbackLabel.fontSize = scaleLayoutValue(11, scale);
    fallbackLabel.lineHeight = scaleLayoutValue(14, scale);
    fallbackLabel.color = LABEL_TEXT;
    fallbackLabel.node.setPosition(new Vec3(0, scaleLayoutValue(-16, scale), 3));
    fallbackLabel.node.getComponent(UITransform)?.setContentSize(scaleLayoutValue(72, scale), scaleLayoutValue(16, scale));

    const occupiedTiles = Math.max(0, Math.min(4, meld.count));
    for (let index = 0; index < 4; index += 1) {
      const tileNode = this.ensureTileArtNode(node, "MeldTile", index, MELD_TILE_WIDTH, MELD_TILE_HEIGHT, scale);
      tileNode.active = index < occupiedTiles;
      tileNode.setPosition(new Vec3(scaleLayoutValue((index - (occupiedTiles - 1) / 2) * 18, scale), scaleLayoutValue(-6, scale), 1));
      if (index < occupiedTiles) {
        this.applyTileSprite(tileNode, meld.prefabKey, meld.label, scale, fallbackLabel);
      }
    }
  }

  private drawBadge(parent: Node, badgeNode: Node, scale: number): void {
    let graphics = badgeNode.getComponent(Graphics);
    if (!graphics) {
      graphics = badgeNode.addComponent(Graphics);
    }
    const width = scaleLayoutValue(44, scale);
    const height = scaleLayoutValue(16, scale);
    graphics.clear();
    graphics.fillColor = BADGE_FILL;
    graphics.strokeColor = PANEL_STROKE;
    graphics.lineWidth = scaleLayoutValue(1.5, scale);
    graphics.roundRect(-width / 2, -height / 2, width, height, scaleLayoutValue(6, scale));
    graphics.fill();
    graphics.stroke();
  }

  private ensureLabel(node: Node, childName: string): Label {
    const labelNode = node.getChildByName(childName) ?? new Node(childName);
    labelNode.layer = node.layer;
    if (!labelNode.parent) {
      node.addChild(labelNode);
    }
    const nodeTransform = node.getComponent(UITransform);
    const labelTransform = labelNode.getComponent(UITransform) ?? labelNode.addComponent(UITransform);
    labelTransform.setContentSize(nodeTransform?.width ?? 64, nodeTransform?.height ?? 28);
    const label = labelNode.getComponent(Label) ?? labelNode.addComponent(Label);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    return label;
  }

  private ensureTileArtNode(parent: Node, prefix: string, index: number, width: number, height: number, scale: number): Node {
    const childName = `${prefix}_${index}`;
    let artNode = parent.getChildByName(childName);
    if (!artNode) {
      artNode = new Node(childName);
      artNode.layer = parent.layer;
      parent.addChild(artNode);
    }

    const uiTransform = artNode.getComponent(UITransform) ?? artNode.addComponent(UITransform);
    uiTransform.setContentSize(scaleLayoutValue(width, scale), scaleLayoutValue(height, scale));
    const sprite = artNode.getComponent(Sprite) ?? artNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    return artNode;
  }

  private applyTileSprite(tileNode: Node, prefabKey: string | null, fallbackText: string, scale: number, fallbackLabel: Label): void {
    const sprite = tileNode.getComponent(Sprite) ?? tileNode.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.spriteFrame = null;
    this.pendingSpriteKeys.set(tileNode, prefabKey ?? "");
    tileNode.active = false;

    if (!prefabKey) {
      tileNode.active = false;
      fallbackLabel.string = fallbackText;
      fallbackLabel.node.active = true;
      return;
    }

    this.tileSpriteCatalog.loadTileSpriteFrame(prefabKey, (spriteFrame: SpriteFrame | null) => {
      if (this.pendingSpriteKeys.get(tileNode) !== prefabKey) {
        return;
      }

      if (!spriteFrame) {
        tileNode.active = false;
        fallbackLabel.string = fallbackText;
        fallbackLabel.node.active = true;
        return;
      }

      if (!safeApplySpriteFrame(tileNode, sprite, spriteFrame)) {
        return;
      }
      tileNode.active = true;
      fallbackLabel.node.active = false;
    });
  }

  private getComboLabel(type: HulebuOpenMeldNodeModel["type"]): string {
    if (type === "bugang") {
      return "补杠";
    }
    return type === "gang" ? "杠" : "碰";
  }
}

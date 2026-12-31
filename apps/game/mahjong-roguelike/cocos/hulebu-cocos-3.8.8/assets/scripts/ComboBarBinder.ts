import { _decorator, Button, Color, Component, Graphics, Label, Node, UITransform, Vec3 } from "cc";
import {
  centerLayoutX,
  centerLayoutY,
  resolveHulebuRuntimeLayout,
  scaleLayoutValue,
} from "./bootstrap/HulebuSampleSceneModel";
import type { HulebuComboControlModel } from "./contracts/HulebuSceneModel";
import { resolveHulebuPortraitZones } from "./bootstrap/HulebuPortraitLayout";

const { ccclass, property } = _decorator;
const COMBO_WIDTH = 66;
const COMBO_HEIGHT = 50;
const COMBO_GAP = 5;
const COMBO_LABELS: Record<string, string> = {
  hu: "胡",
  gang: "杠",
  peng: "碰",
  chi: "吃",
  bugang: "补杠",
};
// T314 薄荷海风令牌: 主动作香蕉黄、次动作湖水蓝、禁用灰奶油,文字统一深可可。
const COMBO_PRIMARY_FILL = new Color(255, 201, 60, 255);
const COMBO_FILL = new Color(47, 185, 206, 255);
const COMBO_DISABLED_FILL = new Color(232, 222, 204, 255);
const COMBO_INK = new Color(59, 42, 32, 255);
const COMBO_DISABLED_INK = new Color(150, 134, 114, 255);
const COMBO_DISABLED_STROKE = new Color(183, 169, 148, 255);

// T326: 组合按钮浮层气泡参数——圆形、大、带弹跳感。
const COMBO_POPUP_SIZE = 72;
const COMBO_POPUP_GAP = 12;

@ccclass("ComboBarBinder")
export class ComboBarBinder extends Component {
  @property([Node])
  comboButtons: Node[] = [];

  private comboClickHandler: ((combo: HulebuComboControlModel["combo"]) => void) | null = null;
  private readonly comboTouchHandlers = new WeakMap<Node, () => void>();

  setComboClickHandler(handler: ((combo: HulebuComboControlModel["combo"]) => void) | null): void {
    this.comboClickHandler = handler;
  }

  applyComboControls(controls: HulebuComboControlModel[]): void {
    const layout = this.getVisibleLayout();
    const primary = controls.find((control) => control.interactable)?.combo;
    // T326: 无候选时隐藏整个组合按钮行,不占牌桌面积。
    const hasAny = controls.some((c) => c.interactable);
    this.node.active = hasAny;
    if (!hasAny) {
      return;
    }
    // T326: 只显示可交互的候选,圆形气泡居中浮层,视觉上像"弹出"的操作按钮。
    const activeControls = controls.filter((c) => c.interactable);
    const popupSize = scaleLayoutValue(COMBO_POPUP_SIZE, layout.scale);
    const popupGap = scaleLayoutValue(COMBO_POPUP_GAP, layout.scale);
    const totalWidth = activeControls.length * popupSize + Math.max(0, activeControls.length - 1) * popupGap;
    const startX = (layout.width - totalWidth) / 2 + popupSize / 2;
    let popupIndex = 0;
    controls.forEach((control, index) => {
      const node = this.comboButtons.find((item) => item.name === control.name) ?? this.ensureComboButton(control, index);
      node.active = control.interactable;
      if (!control.interactable) {
        return;
      }
      this.prepareComboButton(node, layout.scale, index);
      node.setPosition(
        new Vec3(centerLayoutX(startX + popupIndex * (popupSize + popupGap), layout), centerLayoutY(layout.comboY - scaleLayoutValue(30, layout.scale), layout), 0),
      );
      popupIndex += 1;
      const button = node.getComponent(Button);
      button!.interactable = control.interactable;

      const label = node.getComponentInChildren(Label);
      if (label) {
        label.string = control.badgeText
          ? `${COMBO_LABELS[control.combo]} ×${control.badgeText}`
          : COMBO_LABELS[control.combo];
        label.color = control.interactable ? COMBO_INK : COMBO_DISABLED_INK;
      }

      this.drawButton(node, control.interactable, control.combo === primary, layout.scale);
      this.bindComboClick(node, control);
    });
  }

  private ensureComboButton(control: HulebuComboControlModel, index: number): Node {
    const existing = this.node.getChildByName(control.name);
    const node = existing ?? new Node(control.name);
    node.layer = this.node.layer;
    if (!existing) {
      this.node.addChild(node);
    }
    const uiTransform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    uiTransform.setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
    node.getComponent(Graphics) ?? node.addComponent(Graphics);
    node.getComponent(Button) ?? node.addComponent(Button);

    let label = node.getComponentInChildren(Label);
    if (!label) {
      const labelNode = new Node("Label");
      labelNode.layer = this.node.layer;
      node.addChild(labelNode);
      labelNode.addComponent(UITransform).setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
      label = labelNode.addComponent(Label);
      label.fontSize = 16;
      label.lineHeight = 20;
      label.horizontalAlign = Label.HorizontalAlign.CENTER;
      label.verticalAlign = Label.VerticalAlign.CENTER;
    }
    label.color = COMBO_INK;

    this.comboButtons[index] = node;
    return node;
  }

  private prepareComboButton(node: Node, scale: number, index: number): void {
    node.layer = this.node.layer;
    const uiTransform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    uiTransform.setContentSize(scaleLayoutValue(COMBO_WIDTH, scale), scaleLayoutValue(COMBO_HEIGHT, scale));
    node.getComponent(Graphics) ?? node.addComponent(Graphics);
    node.getComponent(Button) ?? node.addComponent(Button);

    let label = node.getComponentInChildren(Label);
    if (!label) {
      const labelNode = new Node("Label");
      labelNode.layer = this.node.layer;
      node.addChild(labelNode);
      labelNode.addComponent(UITransform).setContentSize(COMBO_WIDTH, COMBO_HEIGHT);
      label = labelNode.addComponent(Label);
    }

    label.node.setPosition(new Vec3(0, 0, 0));
    const labelTransform = label.node.getComponent(UITransform) ?? label.node.addComponent(UITransform);
    labelTransform.setContentSize(scaleLayoutValue(COMBO_WIDTH, scale), scaleLayoutValue(COMBO_HEIGHT, scale));
    label.fontSize = scaleLayoutValue(15, scale);
    label.lineHeight = scaleLayoutValue(18, scale);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    label.color = COMBO_INK;
    this.comboButtons[index] = node;
  }

  private drawButton(node: Node, interactable: boolean, primary: boolean, scale: number): void {
    const width = scaleLayoutValue(COMBO_WIDTH, scale);
    const height = scaleLayoutValue(COMBO_HEIGHT, scale);
    const graphics = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    graphics.clear();
    graphics.fillColor = interactable
      ? (primary ? COMBO_PRIMARY_FILL : COMBO_FILL)
      : COMBO_DISABLED_FILL;
    graphics.strokeColor = interactable ? COMBO_INK : COMBO_DISABLED_STROKE;
    graphics.lineWidth = scaleLayoutValue(2, scale);
    // T326: 浮层气泡用圆形,不用圆角矩形。
    const radius = Math.min(width, height) / 2;
    graphics.circle(0, 0, radius);
    graphics.fill();
    graphics.stroke();
  }


  private bindComboClick(node: Node, control: HulebuComboControlModel): void {
    const existing = this.comboTouchHandlers.get(node);
    if (existing) {
      node.off(Button.EventType.CLICK, existing, this);
    }

    const handler = (): void => {
      if (!control.interactable) {
        return;
      }

      this.comboClickHandler?.(control.combo);
    };

    node.on(Button.EventType.CLICK, handler, this);
    this.comboTouchHandlers.set(node, handler);
  }

  private getVisibleLayout(): { width: number; height: number; startX: number; stepX: number; comboY: number; scale: number } {
    const visibleSize = getVisibleLayoutSize();
    const zones = resolveHulebuPortraitZones(visibleSize);
    const stepX = scaleLayoutValue(COMBO_WIDTH + COMBO_GAP, visibleSize.scale);
    const totalWidth = COMBO_WIDTH * 5 + COMBO_GAP * 4;
    return {
      startX: Math.round(visibleSize.width / 2 - scaleLayoutValue(totalWidth, visibleSize.scale) / 2 + scaleLayoutValue(COMBO_WIDTH / 2, visibleSize.scale)),
      stepX,
      comboY: zones.comboY,
      scale: visibleSize.scale,
      width: visibleSize.width,
      height: visibleSize.height,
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

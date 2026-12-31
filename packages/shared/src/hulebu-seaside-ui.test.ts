import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  HULEBU_SEASIDE_UI_SPRITES,
  HULEBU_SEASIDE_UI_VERSION,
  listHulebuSeasideSpritePaths,
} from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog";

const workspaceRoot = path.resolve(__dirname, "../../..");
const cocosRoot = path.join(workspaceRoot, "apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8");
const uiRoot = path.join(cocosRoot, "assets/resources/ui/hulebu", HULEBU_SEASIDE_UI_VERSION);

function readPngColorType(filePath: string): number {
  const buffer = fs.readFileSync(filePath);
  expect(buffer.toString("ascii", 1, 4)).toBe("PNG");
  return buffer[25];
}

function spriteToPng(spritePath: string): string {
  expect(spritePath.endsWith("/spriteFrame")).toBe(true);
  const relative = spritePath.replace(/^ui\/hulebu\//, "").replace(/\/spriteFrame$/, ".png");
  return path.join(cocosRoot, "assets/resources/ui/hulebu", relative);
}

describe("hulebu seaside UI asset contract (T312)", () => {
  test("covers every component family required by out-of-game pages", () => {
    expect(Object.keys(HULEBU_SEASIDE_UI_SPRITES.buttons)).toEqual(["primary", "secondary", "green", "blue", "pink", "purple", "close", "back", "round", "disabled"]);
    expect(Object.keys(HULEBU_SEASIDE_UI_SPRITES.icons)).toEqual(["home", "mahjong", "book", "sprout", "coin", "star", "lock", "hint", "shuffle", "undo", "trophy", "shield", "reserve", "gangTiles", "chiTiles", "pengTiles"]);
    expect(Object.keys(HULEBU_SEASIDE_UI_SPRITES.entries)).toEqual(["challenge", "trophy", "tutorial", "cardChallenge", "cardBook", "cardCap"]);
    expect(HULEBU_SEASIDE_UI_SPRITES.backgrounds.login).toContain("bg-login");
    expect(HULEBU_SEASIDE_UI_SPRITES.backgrounds.lobby).toContain("bg-lobby");
    // T319 航线地图组件。
    expect(HULEBU_SEASIDE_UI_SPRITES.backgrounds.map).toContain("bg-map");
    expect(HULEBU_SEASIDE_UI_SPRITES.mapNode.current).toContain("map-node-current");
    expect(HULEBU_SEASIDE_UI_SPRITES.mapNode.cleared).toContain("map-node-cleared");
    expect(HULEBU_SEASIDE_UI_SPRITES.mapNode.locked).toContain("map-node-locked");
    expect(HULEBU_SEASIDE_UI_SPRITES.panels.bottomNav).toContain("bottom-nav");
    expect(HULEBU_SEASIDE_UI_SPRITES.panels.entryBar).toContain("entry-bar");
    expect(HULEBU_SEASIDE_UI_SPRITES.panels.large).toContain("panel-large");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.badge).toContain("badge");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.remaining).toContain("hud-remaining");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.level).toContain("hud-level");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.score).toContain("hud-score");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.counterPanel).toContain("counter-panel");
    expect(HULEBU_SEASIDE_UI_SPRITES.hud.titlePlaque).toContain("plaque-title");
    expect(HULEBU_SEASIDE_UI_SPRITES.cards.cream).toContain("card");
    expect(HULEBU_SEASIDE_UI_SPRITES.cards.reward).toContain("rw-card");
    expect(HULEBU_SEASIDE_UI_SPRITES.mascot.main).toContain("mascot");
    expect(HULEBU_SEASIDE_UI_SPRITES.misc.toast).toContain("toast-capsule");
    // T314 局内牌局组件。
    expect(HULEBU_SEASIDE_UI_SPRITES.backgrounds.board).toContain("bg-board");
    // T323 横版台面(宽屏牌局)。
    expect(HULEBU_SEASIDE_UI_SPRITES.backgrounds.boardWide).toContain("bg-board-wide");
    expect(HULEBU_SEASIDE_UI_SPRITES.board.handTray).toContain("tray-hand");
    expect(HULEBU_SEASIDE_UI_SPRITES.board.dropZone).toContain("drop-zone");
    expect(HULEBU_SEASIDE_UI_SPRITES.board.meldPool).toContain("meld-pool");
    expect(HULEBU_SEASIDE_UI_SPRITES.buttons.round).toContain("btn-round");
    expect(HULEBU_SEASIDE_UI_SPRITES.buttons.disabled).toContain("btn-disabled");
    expect(HULEBU_SEASIDE_UI_SPRITES.misc.tutorialFrame).toContain("frame-tutorial");
  });

  test("every catalog sprite resolves to a real png with meta", () => {
    const spritePaths = listHulebuSeasideSpritePaths();
    expect(spritePaths.length).toBeGreaterThanOrEqual(30);
    for (const spritePath of spritePaths) {
      const pngPath = spriteToPng(spritePath);
      expect(fs.existsSync(pngPath), pngPath).toBe(true);
      expect(fs.existsSync(pngPath + ".meta"), pngPath + ".meta").toBe(true);
    }
  });

  test("keeps components transparent and backgrounds opaque", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(uiRoot, "manifest.json"), "utf8")) as {
      assetCount: number;
      assets: Record<string, { output: string; colorType: number }>;
    };
    expect(manifest.assetCount).toBeGreaterThanOrEqual(30);
    for (const [key, asset] of Object.entries(manifest.assets)) {
      const pngPath = path.join(uiRoot, asset.output);
      expect(fs.existsSync(pngPath), asset.output).toBe(true);
      expect(readPngColorType(pngPath), key).toBe(asset.colorType);
      if (asset.output === "bg-login.png" || asset.output === "bg-lobby.png" || asset.output === "bg-board.png" || asset.output === "bg-board-wide.png" || asset.output === "bg-map.png") {
        expect(asset.colorType, key).toBe(2); // 场景背景不透明
      } else {
        expect(asset.colorType, key).toBe(6); // 组件透明
      }
    }
  });

  test("T313 wires meta-flow pages to seaside catalog", () => {
    const controllerPath = path.join(cocosRoot, "assets/scripts/GameSceneController.ts");
    const controller = fs.readFileSync(controllerPath, "utf8");
    expect(controller).toContain('import { HULEBU_SEASIDE_UI_SPRITES } from "./assets/HulebuSeasideUiCatalog"');
    expect(controller).not.toContain("HULEBU_QCARTOON_UI_SPRITES");
    // 登录观赏位与局外页背景分支。
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.login");
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.lobby");
    // 导航图标语义化与吉祥物上岗。
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.nav.mahjong");
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.mascot.hero");
  });

  test("T314 wires in-game board skin to seaside catalog", () => {
    const scriptsRoot = path.join(cocosRoot, "assets/scripts");
    const formalCatalog = fs.readFileSync(path.join(scriptsRoot, "assets/HulebuFormalUiCatalog.ts"), "utf8");
    // 局内皮肤入口整体改指 seaside: 背景、HUD 徽章、托盘/散牌区、动作钮、工具钮、弹层。
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.board");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.board.handTray");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.board.dropZone");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.hud.remaining");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.buttons.disabled");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.panels.large");
    expect(formalCatalog).toContain("HULEBU_SEASIDE_UI_SPRITES.misc.tutorialFrame");
    const controller = fs.readFileSync(path.join(scriptsRoot, "GameSceneController.ts"), "utf8");
    // 局内牌桌底与宽屏衬底。
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.board");
    expect(controller).toContain("new Color(242, 216, 164, 255)");
    const meldRiver = fs.readFileSync(path.join(scriptsRoot, "MeldRiverLayerBinder.ts"), "utf8");
    expect(meldRiver).toContain("HULEBU_SEASIDE_UI_SPRITES.board.meldPool");
  });
});


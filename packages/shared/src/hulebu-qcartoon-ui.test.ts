import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  HULEBU_QCARTOON_UI_SPRITES,
  HULEBU_QCARTOON_UI_VERSION,
  listHulebuQcartoonSpritePaths,
} from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuQcartoonUiCatalog";

const workspaceRoot = path.resolve(__dirname, "../../..");
const cocosRoot = path.join(workspaceRoot, "apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8");
const uiRoot = path.join(cocosRoot, "assets/resources/ui/hulebu", HULEBU_QCARTOON_UI_VERSION);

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

describe("hulebu qcartoon UI asset contract (T308)", () => {
  test("covers every component family required by the lobby", () => {
    expect(Object.keys(HULEBU_QCARTOON_UI_SPRITES.buttons)).toEqual(["primary", "secondary", "green", "blue", "pink", "purple"]);
    expect(Object.keys(HULEBU_QCARTOON_UI_SPRITES.icons)).toEqual(["home", "mahjong", "book", "sprout", "coin", "star", "hint", "shuffle", "undo", "trophy"]);
    expect(Object.keys(HULEBU_QCARTOON_UI_SPRITES.entries)).toEqual(["challenge", "trophy", "tutorial"]);
    expect(HULEBU_QCARTOON_UI_SPRITES.backgrounds.lobby).toContain("bg-lobby");
    expect(HULEBU_QCARTOON_UI_SPRITES.panels.bottomNav).toContain("bottom-nav");
    expect(HULEBU_QCARTOON_UI_SPRITES.hud.badge).toContain("badge");
    expect(HULEBU_QCARTOON_UI_SPRITES.cards.cream).toContain("card");
  });

  test("every catalog sprite resolves to a real png with meta", () => {
    const spritePaths = listHulebuQcartoonSpritePaths();
    expect(spritePaths.length).toBeGreaterThanOrEqual(24);
    for (const spritePath of spritePaths) {
      const pngPath = spriteToPng(spritePath);
      expect(fs.existsSync(pngPath), pngPath).toBe(true);
      expect(fs.existsSync(pngPath + ".meta"), pngPath + ".meta").toBe(true);
    }
  });

  test("keeps components transparent and background opaque", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(uiRoot, "manifest.json"), "utf8")) as {
      assetCount: number;
      assets: Record<string, { output: string; colorType: number }>;
    };
    expect(manifest.assetCount).toBeGreaterThanOrEqual(24);
    for (const [key, asset] of Object.entries(manifest.assets)) {
      const pngPath = path.join(uiRoot, asset.output);
      expect(fs.existsSync(pngPath), asset.output).toBe(true);
      expect(readPngColorType(pngPath), key).toBe(asset.colorType);
      if (asset.output === "bg-lobby.png") {
        expect(asset.colorType, key).toBe(2); // 场景背景不透明
      } else {
        expect(asset.colorType, key).toBe(6); // 组件透明
      }
    }
  });
});

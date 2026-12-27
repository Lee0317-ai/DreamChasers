import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  HULEBU_STICKER_UI_SPRITES,
  HULEBU_STICKER_UI_VERSION,
  listHulebuStickerSpritePaths,
} from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuStickerUiCatalog";

const workspaceRoot = path.resolve(__dirname, "../../..");
const cocosRoot = path.join(workspaceRoot, "apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8");
const uiRoot = path.join(cocosRoot, "assets/resources/ui/hulebu", HULEBU_STICKER_UI_VERSION);
const controllerPath = path.join(cocosRoot, "assets/scripts/GameSceneController.ts");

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

describe("hulebu sticker UI asset contract (T307)", () => {
  test("covers every component family required by the direction doc", () => {
    expect(Object.keys(HULEBU_STICKER_UI_SPRITES.buttons)).toEqual(["primary", "secondary", "back", "close"]);
    expect(Object.keys(HULEBU_STICKER_UI_SPRITES.actions)).toEqual(["peng", "chi", "gang", "hu"]);
    expect(Object.keys(HULEBU_STICKER_UI_SPRITES.tools)).toEqual(["shuffle", "undo", "hint"]);
    expect(Object.keys(HULEBU_STICKER_UI_SPRITES.hud)).toEqual(["levelPlaque", "badgeYellow", "counterPanel"]);
    expect(Object.keys(HULEBU_STICKER_UI_SPRITES.playfield)).toEqual(["handTray", "tableFelt"]);
    expect(HULEBU_STICKER_UI_SPRITES.panels.bottomNav).toContain("bottom-nav");
    expect(HULEBU_STICKER_UI_SPRITES.mascot.peek).toContain("mascot-peek");
    expect(HULEBU_STICKER_UI_SPRITES.misc.toastCapsule).toContain("toast-capsule");
  });

  test("every catalog sprite resolves to a real png with meta", () => {
    const spritePaths = listHulebuStickerSpritePaths();
    expect(spritePaths.length).toBeGreaterThanOrEqual(20);
    for (const spritePath of spritePaths) {
      const pngPath = spriteToPng(spritePath);
      expect(fs.existsSync(pngPath), pngPath).toBe(true);
      expect(fs.existsSync(pngPath + ".meta"), pngPath + ".meta").toBe(true);
    }
  });

  test("keeps components transparent and table felt opaque", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(uiRoot, "manifest.json"), "utf8")) as {
      assetCount: number;
      assets: Record<string, { output: string; colorType: number; sourceSha256: string }>;
    };
    expect(manifest.assetCount).toBeGreaterThanOrEqual(20);
    for (const [key, asset] of Object.entries(manifest.assets)) {
      const pngPath = path.join(uiRoot, asset.output);
      expect(fs.existsSync(pngPath), asset.output).toBe(true);
      expect(readPngColorType(pngPath), key).toBe(asset.colorType);
      if (asset.output === "playfield/table-felt.png") {
        expect(asset.colorType, key).toBe(2);
      } else {
        expect(asset.colorType, key).toBe(6);
      }
    }
  });

  test("archives raw AI sources next to processed assets", () => {
    const sourceDir = path.join(uiRoot, "source");
    expect(fs.existsSync(sourceDir)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(path.join(uiRoot, "manifest.json"), "utf8")) as {
      assets: Record<string, { output: string }>;
    };
    for (const asset of Object.values(manifest.assets)) {
      expect(fs.existsSync(path.join(sourceDir, asset.output)), asset.output).toBe(true);
    }
  });

  test("keeps node tooling out of the cocos asset tree", () => {
    const pending = [path.join(cocosRoot, "assets")];
    while (pending.length > 0) {
      const current = pending.pop() as string;
      for (const name of fs.readdirSync(current)) {
        const full = path.join(current, name);
        if (fs.statSync(full).isDirectory()) {
          pending.push(full);
        } else {
          expect(name.endsWith(".cjs"), name).toBe(false);
          expect(name.endsWith(".test.ts"), name).toBe(false);
        }
      }
    }
  });

  test("T313 supersedes T308: meta-flow pages route to seaside backgrounds", () => {
    const controller = fs.readFileSync(controllerPath, "utf8");
    // T313 薄荷海风接替 T308 贴纸：登录观赏位用 bg-login，其余局外页共用 bg-lobby。
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.login");
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.lobby");
    expect(controller).toContain('import { HULEBU_SEASIDE_UI_SPRITES } from "./assets/HulebuSeasideUiCatalog"');
    // 确保接线点在 title 分支，而不是替换了其它 phase 的背景。
    const titleBlock = controller.match(/gamePhase === "title"[\s\S]{0,200}backgrounds\.login/);
    expect(titleBlock).not.toBeNull();
  });
});

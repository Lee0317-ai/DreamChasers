import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { HULEBU_V3_UI_SPRITES } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuV3UiCatalog";

const workspaceRoot = path.resolve(__dirname, "../../..");
const cocosRoot = path.join(
  workspaceRoot,
  "apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8",
);
const uiRoot = path.join(
  cocosRoot,
  "assets/resources/ui/hulebu/lovart-20260911",
);
const catalogPath = path.join(
  cocosRoot,
  "assets/scripts/assets/HulebuLovartUiCatalog.ts",
);
const controllerPath = path.join(
  cocosRoot,
  "assets/scripts/GameSceneController.ts",
);

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

function readPngColorType(filePath: string): number {
  const buffer = fs.readFileSync(filePath);
  expect(buffer.toString("ascii", 1, 4)).toBe("PNG");
  return buffer[25];
}

describe("hulebu Lovart UI asset contract", () => {
  test("keeps the pre-Lovart gameplay catalog on component-pack-v3 assets", () => {
    expect(HULEBU_V3_UI_SPRITES.backgrounds.gameplay).toBe("ui/hulebu/backgrounds/gameplay/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.tools.shuffle).toBe("ui/hulebu/component-pack-v3/tools/tool-shuffle/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.actions.hu).toBe("ui/hulebu/component-pack-v3/actions/action-hu/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.playfield.handSlot).toBe("ui/hulebu/component-pack-v3/playfield/hand-slot/spriteFrame");
  });
  test("uses standalone login button artwork instead of a generic jade panel", () => {
    expect(HULEBU_V3_UI_SPRITES.t291.loginWechat).toBe("ui/hulebu/t291/login-wechat-normal/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.t291.loginGuest).toBe("ui/hulebu/t291/login-guest-normal/spriteFrame");
  });
  test("uses dedicated single-row lobby artwork", () => {
    expect(HULEBU_V3_UI_SPRITES.lobby.entryBar).toBe("ui/hulebu/t293-lobby/entry-bar/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.lobby.journeyArt).toBe("ui/hulebu/t293-lobby/journey-art/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.lobby.bottomnavBg).toBe("ui/hulebu/t293-lobby/bottomnav-bg/spriteFrame");
  });
  test("uses a single horizontal panel for meta-flow cards", () => {
    expect(HULEBU_V3_UI_SPRITES.jadeTable.cardPanel).toBe("ui/hulebu/t291-jade-table/card-panel/spriteFrame");
    expect(HULEBU_V3_UI_SPRITES.jadeTable.secondaryButton).toBe("ui/hulebu/t291-jade-table/button-secondary/spriteFrame");
  });
  test("uses seaside secondary button for menu back actions (T313)", () => {
    const controller = fs.readFileSync(controllerPath, "utf8");
    expect(controller).toContain('"ModesBack", "返回大厅"');
    expect(controller).toContain("HULEBU_SEASIDE_UI_SPRITES.buttons.secondary, false");
  });
  test("archives every target page background", () => {
    const manifest = readJson<{
      pages: Record<string, { source: string; output: string }>;
    }>(path.join(uiRoot, "manifest.json"));

    expect(Object.keys(manifest.pages)).toEqual([
      "login",
      "lobby",
      "modes",
      "map",
      "growth",
      "collection",
      "event",
      "reward",
      "victory",
      "failure",
      "gameplay",
    ]);

    for (const page of Object.values(manifest.pages)) {
      expect(page.source.length).toBeGreaterThan(0);
      expect(fs.existsSync(path.join(uiRoot, page.output)), page.output).toBe(true);
    }
  });

  test("keeps reusable component crops transparent", () => {
    const manifest = readJson<{
      components: Record<string, { output: string; colorType: number }>;
    }>(path.join(uiRoot, "manifest.json"));

    expect(Object.keys(manifest.components).length).toBeGreaterThanOrEqual(12);
    for (const component of Object.values(manifest.components)) {
      const outputPath = path.join(uiRoot, component.output);
      expect(fs.existsSync(outputPath), component.output).toBe(true);
      expect(component.colorType).toBe(6);
      expect(readPngColorType(outputPath)).toBe(6);
      expect(fs.existsSync(`${outputPath}.meta`), `${component.output}.meta`).toBe(true);
    }
  });

  test("keeps tool and reward artwork as independent sprite frames", () => {
    const manifest = readJson<{
      tools: Record<string, { output: string; colorType: number }>;
      rewardIcons: Record<string, { output: string; colorType: number }>;
    }>(path.join(uiRoot, "manifest.json"));

    expect(Object.keys(manifest.tools)).toEqual(["shuffle", "vision", "discard", "undo"]);
    expect(Object.keys(manifest.rewardIcons)).toHaveLength(8);
    for (const asset of [...Object.values(manifest.tools), ...Object.values(manifest.rewardIcons)]) {
      const outputPath = path.join(uiRoot, asset.output);
      expect(fs.existsSync(outputPath), asset.output).toBe(true);
      expect(asset.colorType).toBe(6);
      expect(readPngColorType(outputPath)).toBe(6);
      expect(fs.existsSync(`${outputPath}.meta`), `${asset.output}.meta`).toBe(true);
    }
  });

  test("keeps Vitest tests out of the Cocos runtime asset tree", () => {
    const assetsRoot = path.join(cocosRoot, "assets");
    const pendingDirectories = [assetsRoot];
    const runtimeScriptFiles: string[] = [];

    while (pendingDirectories.length > 0) {
      const directory = pendingDirectories.pop();
      if (!directory) {
        continue;
      }
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          pendingDirectories.push(entryPath);
        } else if (entry.isFile() && /\.(?:ts|js|cjs|mjs)$/.test(entry.name)) {
          runtimeScriptFiles.push(entryPath);
        }
      }
    }

    expect(runtimeScriptFiles.filter((filePath) => filePath.endsWith(".test.ts"))).toEqual([]);
    for (const filePath of runtimeScriptFiles) {
      const source = fs.readFileSync(filePath, "utf8");
      expect(source).not.toMatch(/(?:from|require\()\s*[\"']vitest/);
      expect(source).not.toMatch(/(?:from|require\()\s*[\"']node:/);
    }
  });

  test("exposes Lovart sprite paths without breaking existing catalog exports", () => {
    const catalog = fs.readFileSync(catalogPath, "utf8");
    const v3Catalog = fs.readFileSync(
      path.join(cocosRoot, "assets/scripts/assets/HulebuV3UiCatalog.ts"),
      "utf8",
    );
    const formalCatalog = fs.readFileSync(
      path.join(cocosRoot, "assets/scripts/assets/HulebuFormalUiCatalog.ts"),
      "utf8",
    );

    expect(catalog).toContain("HULEBU_LOVART_UI_SPRITES");
    for (const key of [
      "backgrounds",
      "components",
      "actions",
      "buttons",
      "cards",
      "hud",
      "tiles",
      "mascot",
    ]) {
      expect(catalog).toContain(`${key}:`);
    }

    for (const key of ["HULEBU_V3_UI_SPRITES", "getHulebuV3TileSpritePath"]) {
      expect(v3Catalog).toContain(key);
    }
    for (const key of ["HULEBU_FORMAL_UI_SPRITES", "getHulebuFormalMahjongSpritePath"]) {
      expect(formalCatalog).toContain(key);
    }
  });

  test("preserves the event flow while restoring menu-only backgrounds", () => {
    const controller = fs.readFileSync(controllerPath, "utf8");
    const eventRendererStart = controller.indexOf("private renderEventOverlay(): void");
    const eventRendererEnd = controller.indexOf("private showComboChoiceOverlay", eventRendererStart);

    expect(eventRendererStart).toBeGreaterThanOrEqual(0);
    expect(eventRendererEnd).toBeGreaterThan(eventRendererStart);
    const eventRenderer = controller.slice(eventRendererStart, eventRendererEnd);
    expect(eventRenderer).toContain("drawMetaFlowBackdrop(overlay, layout)");
    const backgroundResolverStart = controller.indexOf("private resolveMetaFlowBackgroundSprite(): string");
    const backgroundResolverEnd = controller.indexOf("private resolveMetaFlowBackdropColor", backgroundResolverStart);
    const backgroundResolver = controller.slice(backgroundResolverStart, backgroundResolverEnd);
    // T313：登录/大厅已切换到 seaside-20261216 薄荷海风背景；旧 Lovart titleLobby 不再守护。
    expect(backgroundResolver).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.login");
    expect(backgroundResolver).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.lobby");
    expect(backgroundResolver).not.toContain("HULEBU_V3_UI_SPRITES.backgrounds.result");
    expect(backgroundResolver).toContain('this.gamePhase === "playing"');
    expect(backgroundResolver).toContain("HULEBU_SEASIDE_UI_SPRITES.backgrounds.board");

    const eventChoicesStart = controller.indexOf("private drawEventChoices(overlay: Node): void");
    const eventChoicesEnd = controller.indexOf("private formatSpecialEventMeta", eventChoicesStart);
    const eventChoices = controller.slice(eventChoicesStart, eventChoicesEnd);
    expect(eventChoices).toContain("drawMetaFlowActionButton(");
    expect(eventChoices).toContain("applyMetaFlowArt");
  });

  test("every Lovart catalog sprite path resolves to an existing png", async () => {
    const { HULEBU_LOVART_UI_SPRITES } = await import(
      "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuLovartUiCatalog"
    );
    const missing: string[] = [];
    const walk = (value: unknown): void => {
      if (typeof value === "string") {
        const relative = value
          .replace(/^ui\/hulebu\/lovart-20260911\//, "")
          .replace(/\/spriteFrame$/, "");
        if (!fs.existsSync(path.join(uiRoot, `${relative}.png`))) {
          missing.push(value);
        }
        return;
      }
      if (value && typeof value === "object") {
        for (const child of Object.values(value)) {
          walk(child);
        }
      }
    };
    walk(HULEBU_LOVART_UI_SPRITES);
    expect(missing).toEqual([]);
  });
});

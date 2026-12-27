import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test, vi } from "vitest";
import type { HulebuMetaUpgradeState } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState";

type MetaUpgradeAxis = keyof HulebuMetaUpgradeState;
interface MetaUpgradeSubject {
  metaCoins: number;
  metaUpgrades: HulebuMetaUpgradeState;
  achievements: Record<string, string>;
  getMetaUpgradeCost(axis: MetaUpgradeAxis): number | null;
  upgradeMetaAxis(axis: MetaUpgradeAxis): void;
  applyMetaUpgrades(upgrades: Partial<HulebuMetaUpgradeState>): void;
  persistMetaProfile(): void;
}

// Execute the real purchase methods, price tables and achievement merge without Cocos.
const source = ts.createSourceFile("Controller.ts", fs.readFileSync(path.resolve(__dirname,
  "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts"), "utf8"), ts.ScriptTarget.Latest, true);
const controller = source.statements.find((node) => ts.isClassDeclaration(node) && node.name?.text === "GameSceneController") as ts.ClassDeclaration;
const constantNames = [
  "HULEBU_META_UPGRADE_OPTIONS", "HULEBU_META_UPGRADE_COSTS",
  "HULEBU_META_UPGRADE_MAX_LEVELS", "HULEBU_ACHIEVEMENTS_STORAGE_KEY",
];
const constants = source.statements.filter(ts.isVariableStatement)
  .flatMap((node) => node.declarationList.declarations)
  .filter((node) => constantNames.includes(node.name.getText(source)))
  .map((node) => `const ${node.getText(source)};`);
const helpers = source.statements.filter((node) => ts.isFunctionDeclaration(node) && node.name?.text === "mergeAchievementSnapshot");
const methodNames = [
  "upgradeMetaAxis", "getMetaUpgradeValue", "getMetaUpgradeCost",
  "applyMetaUpgrades", "persistAchievements", "resumePendingSettlement",
];
const selected = controller.members.filter((node) => ts.isMethodDeclaration(node) && methodNames.includes(node.name.getText(source)));
const code = ts.transpileModule([
  ...constants,
  ...helpers.map((node) => node.getText(source)),
  `class Subject {${selected.map((node) => node.getText(source)).join("\n")}}\nSubject;`,
].join("\n"), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;

function harness(upgrades: Partial<HulebuMetaUpgradeState> = {}) {
  const Subject = vm.runInNewContext(code, {
    sys: { localStorage: { setItem: vi.fn() } },
  }) as new () => MetaUpgradeSubject;
  const h = new Subject();
  Object.assign(h, {
    metaCoins: 1000,
    metaUpgrades: {
      reserveBonus: 0, shieldBonus: 0, toolBonus: 0,
      riverBonus: 0, startingCoins: 0, visionBonus: 0, ...upgrades,
    },
    achievements: {},
    persistMetaProfile: vi.fn(),
    queueAccountProgressPush: vi.fn(),
    showMetaUpgradeOverlay: vi.fn(),
    createAchievementTimestamp: () => "2026-11-09",
  });
  const applyMetaUpgrades = vi.spyOn(h, "applyMetaUpgrades");
  return { h, applyMetaUpgrades };
}

test.each([0, 1, 2, 3])(
  "牌河固定2：riverBonus=%i 时不售卖、不扣metaCoins、不applyMetaUpgrades、不解锁首次购买成就",
  (riverBonus) => {
    const { h, applyMetaUpgrades } = harness({ riverBonus });
    const initialUpgrades = { ...h.metaUpgrades };
    const cost = h.getMetaUpgradeCost("riverBonus");

    h.upgradeMetaAxis("riverBonus");

    expect({
      cost,
      metaCoins: h.metaCoins,
      metaUpgrades: h.metaUpgrades,
      applyMetaUpgradesCalls: applyMetaUpgrades.mock.calls,
      firstPurchaseUnlocked: h.achievements["upgrade-first-buy"] ?? null,
    }).toEqual({
      cost: null,
      metaCoins: 1000,
      metaUpgrades: initialUpgrades,
      applyMetaUpgradesCalls: [],
      firstPurchaseUnlocked: null,
    });
  },
);

test.each<[MetaUpgradeAxis, number, number, number]>([
  ["reserveBonus", 0, 1, 80],
  ["reserveBonus", 1, 2, 240],
  ["shieldBonus", 0, 1, 120],
  ["shieldBonus", 1, 2, 260],
  ["shieldBonus", 2, 3, 420],
  ["toolBonus", 0, 1, 100],
  ["toolBonus", 1, 2, 220],
  ["toolBonus", 2, 3, 360],
  ["startingCoins", 0, 10, 70],
  ["startingCoins", 10, 20, 160],
  ["startingCoins", 20, 30, 300],
  ["visionBonus", 0, 1, 80],
  ["visionBonus", 1, 2, 180],
  ["visionBonus", 2, 3, 320],
])(
  "其他升级可正常购买：%s 从%i升到%i，扣除%i metaCoins",
  (axis, before, after, cost) => {
    const { h, applyMetaUpgrades } = harness({ [axis]: before });
    const initialUpgrades = { ...h.metaUpgrades };
    expect(h.getMetaUpgradeCost(axis)).toBe(cost);

    h.upgradeMetaAxis(axis);

    expect(h.metaCoins).toBe(1000 - cost);
    expect(applyMetaUpgrades).toHaveBeenCalledExactlyOnceWith({ [axis]: after });
    expect(h.metaUpgrades).toEqual({ ...initialUpgrades, [axis]: after });
    expect(h.persistMetaProfile).toHaveBeenCalledTimes(1);
    expect(h.achievements["upgrade-first-buy"]).toBe("2026-11-09");
  },
);

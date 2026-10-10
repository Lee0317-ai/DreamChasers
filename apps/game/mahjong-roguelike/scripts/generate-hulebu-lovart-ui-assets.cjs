const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");

const outputRoot = path.resolve(
  __dirname,
  "../cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911",
);
const sourceRoot = process.env.HULEBU_LOVART_SOURCE || "/tmp/hulebu-lovart-export-20260911";
const generatedDirectories = [
  "source",
  "backgrounds",
  "components",
  "actions",
  "cards",
  "hud",
  "tools",
  "mascot",
  "reward-icons",
  "tiles",
];

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function resetGeneratedDirectory(name) {
  const directory = path.join(outputRoot, name);
  fs.rmSync(directory, { recursive: true, force: true });
  ensureDirectory(directory);
}

function sourceFile(name) {
  const filePath = path.join(sourceRoot, name);
  if (!fs.existsSync(filePath)) {
    throw new Error("Missing Lovart source: " + name);
  }
  return filePath;
}

function stableUuid(relativePath, suffix = "") {
  const digest = crypto.createHash("sha1").update(relativePath + suffix).digest("hex");
  return [digest.slice(0, 8), digest.slice(8, 12), digest.slice(12, 16), digest.slice(16, 20), digest.slice(20, 32)].join("-");
}

function writeMeta(filePath, width, height, hasAlpha) {
  const relativePath = path.relative(outputRoot, filePath).replaceAll(path.sep, "/");
  const uuid = stableUuid(relativePath);
  const textureUuid = uuid + "@6c48a";
  const spriteUuid = uuid + "@f9941";
  const meta = {
    ver: "1.0.27",
    importer: "image",
    imported: true,
    uuid,
    files: [".json", ".png"],
    subMetas: {
      "6c48a": {
        importer: "texture",
        uuid: textureUuid,
        displayName: path.basename(filePath, ".png"),
        id: "6c48a",
        name: "texture",
        userData: {
          wrapModeS: "clamp-to-edge",
          wrapModeT: "clamp-to-edge",
          imageUuidOrDatabaseUri: uuid,
          isUuid: true,
          visible: false,
          minfilter: "linear",
          magfilter: "linear",
          mipfilter: "none",
          anisotropy: 0,
        },
        ver: "1.0.22",
        imported: true,
        files: [".json"],
        subMetas: {},
      },
      f9941: {
        importer: "sprite-frame",
        uuid: spriteUuid,
        displayName: path.basename(filePath, ".png"),
        id: "f9941",
        name: "spriteFrame",
        userData: {
          trimThreshold: 1,
          rotated: false,
          offsetX: 0,
          offsetY: 0,
          trimX: 0,
          trimY: 0,
          width,
          height,
          rawWidth: width,
          rawHeight: height,
          borderTop: 0,
          borderBottom: 0,
          borderLeft: 0,
          borderRight: 0,
          packable: true,
          pixelsToUnit: 100,
          pivotX: 0.5,
          pivotY: 0.5,
          meshType: 0,
          vertices: {
            rawPosition: [-width / 2, -height / 2, 0, width / 2, -height / 2, 0, -width / 2, height / 2, 0, width / 2, height / 2, 0],
            indexes: [0, 1, 2, 2, 1, 3],
            uv: [0, height, width, height, 0, 0, width, 0],
            nuv: [0, 0, 1, 0, 0, 1, 1, 1],
            minPos: [-width / 2, -height / 2, 0],
            maxPos: [width / 2, height / 2, 0],
          },
          isUuid: true,
          imageUuidOrDatabaseUri: textureUuid,
          atlasUuid: "",
          trimType: "auto",
        },
        ver: "1.0.12",
        imported: true,
        files: [".json"],
        subMetas: {},
      },
    },
    userData: {
      type: "sprite-frame",
      fixAlphaTransparencyArtifacts: false,
      hasAlpha,
      redirect: textureUuid,
    },
  };
  fs.writeFileSync(filePath + ".meta", JSON.stringify(meta, null, 2) + "\n", "utf8");
}

function writeDirectoryMeta(directory) {
  const relativePath = path.relative(path.dirname(outputRoot), directory).replaceAll(path.sep, "/");
  const metaPath = directory + ".meta";
  if (fs.existsSync(metaPath)) return;
  fs.writeFileSync(metaPath, JSON.stringify({
    ver: "1.0.27",
    importer: "directory",
    imported: true,
    uuid: stableUuid(relativePath),
    files: [],
    subMetas: {},
    userData: {},
  }, null, 2) + "\n", "utf8");
}

async function readSourceManifest() {
  const files = fs.readdirSync(sourceRoot).filter((name) => /\.(png|webp)$/i.test(name)).sort();
  const entries = [];
  for (const name of files) {
    const filePath = sourceFile(name);
    const metadata = await sharp(filePath).metadata();
    entries.push({
      name,
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || "unknown",
      sha256: crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex"),
    });
    fs.copyFileSync(filePath, path.join(outputRoot, "source", name));
  }
  return entries;
}

function isCheckerboardPixel(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const average = (r + g + b) / 3;
  return max - min <= 10 && average >= 214;
}

async function writeTransparentCrop(inputPath, outputPath, crop) {
  let image = sharp(inputPath);
  if (crop) {
    const metadata = await sharp(inputPath).metadata();
    const sourceWidth = metadata.width || 0;
    const sourceHeight = metadata.height || 0;
    if (crop.left < 0 || crop.top < 0 || crop.width <= 0 || crop.height <= 0
      || crop.left + crop.width > sourceWidth || crop.top + crop.height > sourceHeight) {
      throw new Error("Crop is outside source bounds: " + JSON.stringify({ inputPath, crop, sourceWidth, sourceHeight }));
    }
    image = image.extract(crop);
  }
  const raw = await image.raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(raw.info.width * raw.info.height * 4);
  for (let index = 0; index < raw.info.width * raw.info.height; index += 1) {
    const sourceIndex = index * raw.info.channels;
    const targetIndex = index * 4;
    const r = raw.data[sourceIndex];
    const g = raw.data[sourceIndex + 1];
    const b = raw.data[sourceIndex + 2];
    const sourceAlpha = raw.info.channels >= 4 ? raw.data[sourceIndex + 3] : 255;
    rgba[targetIndex] = r;
    rgba[targetIndex + 1] = g;
    rgba[targetIndex + 2] = b;
    rgba[targetIndex + 3] = sourceAlpha > 0 && !isCheckerboardPixel(r, g, b) ? sourceAlpha : 0;
  }
  ensureDirectory(path.dirname(outputPath));
  const result = await sharp(rgba, {
    raw: { width: raw.info.width, height: raw.info.height, channels: 4 },
  })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 })
    .png()
    .toFile(outputPath);
  writeMeta(outputPath, result.width, result.height, true);
  return { output: path.relative(outputRoot, outputPath).replaceAll(path.sep, "/"), width: result.width, height: result.height, colorType: 6 };
}

async function writeOpaquePage(inputPath, outputPath) {
  ensureDirectory(path.dirname(outputPath));
  const result = await sharp(inputPath).png().toFile(outputPath);
  writeMeta(outputPath, result.width, result.height, false);
  return { output: path.relative(outputRoot, outputPath).replaceAll(path.sep, "/"), width: result.width, height: result.height, colorType: 2 };
}

async function main() {
  if (!fs.existsSync(sourceRoot)) throw new Error("Lovart source directory does not exist: " + sourceRoot);
  generatedDirectories.forEach(resetGeneratedDirectory);

  const sources = await readSourceManifest();
  const pages = {};
  const pageSpecs = {
    login: "胡了卜-登录页概念图.png",
    lobby: "胡了卜-登录后大厅概念图.png",
    modes: "胡了卜-模式选择页概念图.png",
    map: "胡了卜-主线地图页概念图.png",
    growth: "胡了卜-局外成长页概念图.png",
    collection: "胡了卜-成就图鉴页概念图.png",
    event: "胡了卜-事件选择页概念图.png",
    reward: "胡了卜-奖励三选一选择页概念图.png",
    victory: "胡了卜-通关页概念图.png",
    failure: "胡了卜-失败页概念图-v2.png",
    gameplay: "胡了卜-游戏内主界面概念图-v4定稿.png",
  };
  for (const [key, sourceName] of Object.entries(pageSpecs)) {
    const outputPath = path.join(outputRoot, "backgrounds", key + ".png");
    const info = await writeOpaquePage(sourceFile(sourceName), outputPath);
    pages[key] = { source: sourceName, ...info };
  }

  const components = {};
  const componentSpecs = {
    frameworkHeader: ["胡了卜-UI框架组件透明素材组.png", { left: 18, top: 22, width: 1116, height: 330 }],
    frameworkGreenCard: ["胡了卜-UI框架组件透明素材组.png", { left: 32, top: 388, width: 390, height: 220 }],
    frameworkLightCard: ["胡了卜-UI框架组件透明素材组.png", { left: 410, top: 388, width: 365, height: 220 }],
    frameworkLockedCard: ["胡了卜-UI框架组件透明素材组.png", { left: 750, top: 388, width: 370, height: 220 }],
    frameworkLongBar: ["胡了卜-UI框架组件透明素材组.png", { left: 32, top: 632, width: 1090, height: 190 }],
    frameworkProgress: ["胡了卜-UI框架组件透明素材组.png", { left: 28, top: 1635, width: 1096, height: 125 }],
    frameworkBottomNav: ["胡了卜-UI框架组件透明素材组.png", { left: 28, top: 1195, width: 1096, height: 270 }],
    cardNormal: ["胡了卜-卡片三态透明素材组.png", { left: 80, top: 360, width: 610, height: 1500 }],
    cardSelected: ["胡了卜-卡片三态透明素材组.png", { left: 710, top: 360, width: 610, height: 1500 }],
    cardLocked: ["胡了卜-卡片三态透明素材组.png", { left: 1340, top: 360, width: 630, height: 1500 }],
    modalCompact: ["胡了卜-通用弹框组件概念图.png", { left: 110, top: 30, width: 932, height: 730 }],
    modalSettings: ["胡了卜-弹框底板透明素材组.png", { left: 380, top: 390, width: 1290, height: 1180 }],
    modalResult: ["胡了卜-弹框底板透明素材组.png", { left: 300, top: 1160, width: 1450, height: 820 }],
    rewardIconSet: ["胡了卜-奖励道具图标透明素材组.png", null],
  };
  for (const [key, spec] of Object.entries(componentSpecs)) {
    const sourceName = spec[0];
    const crop = spec[1];
    const outputPath = path.join(outputRoot, "components", key + ".png");
    components[key] = { source: sourceName, crop, ...(await writeTransparentCrop(sourceFile(sourceName), outputPath, crop)) };
  }

  const actions = {};
  const actionSources = {
    chi: "胡了卜-单图-吃按钮-normal.png",
    peng: "胡了卜-单图-碰按钮-normal.png",
    gang: "胡了卜-单图-杠按钮-normal.png",
    bugang: "胡了卜-单图-补杠按钮-normal.png",
    hu: "胡了卜-单图-胡按钮-normal.webp",
  };
  const actionStateSources = {
    normal: {},
    pressed: { chi: "胡了卜-单图-吃按钮-pressed.png", peng: "胡了卜-单图-碰按钮-pressed.png", hu: "胡了卜-单图-胡按钮-pressed.png" },
    disabled: { chi: "胡了卜-单图-吃按钮-disabled.png", hu: "胡了卜-单图-胡按钮-disabled.png" },
  };
  for (const [state, overrides] of Object.entries(actionStateSources)) {
    actions[state] = {};
    for (const [key, fallbackSource] of Object.entries(actionSources)) {
      const sourceName = overrides[key] || fallbackSource;
      const outputPath = path.join(outputRoot, "actions", key + "-" + state + ".png");
      actions[state][key] = { source: sourceName, ...(await writeTransparentCrop(sourceFile(sourceName), outputPath, null)) };
    }
  }

  const hud = {};
  const hudSpecs = {
    level: "frameworkGreenCard",
    score: "frameworkLightCard",
    remaining: "frameworkLongBar",
    counter: "frameworkHeader",
    currency: "frameworkLongBar",
  };
  for (const [key, componentKey] of Object.entries(hudSpecs)) {
    hud[key] = { ...components[componentKey], output: components[componentKey].output };
  }

  const tools = {};
  const toolSpecs = {
    shuffle: ["胡了卜-奖励道具图标透明素材组.png", { left: 50, top: 700, width: 680, height: 580 }],
    vision: ["胡了卜-奖励道具图标透明素材组.png", { left: 820, top: 700, width: 500, height: 540 }],
    discard: ["胡了卜-奖励道具图标透明素材组.png", { left: 1320, top: 700, width: 680, height: 620 }],
  };
  for (const [key, spec] of Object.entries(toolSpecs)) {
    const outputPath = path.join(outputRoot, "tools", key + ".png");
    tools[key] = { source: spec[0], crop: spec[1], ...(await writeTransparentCrop(sourceFile(spec[0]), outputPath, spec[1])) };
  }
  const legacyUndoPath = path.resolve(outputRoot, "../component-pack-v3/tools/tool-undo.png");
  const undoOutputPath = path.join(outputRoot, "tools/undo.png");
  if (fs.existsSync(legacyUndoPath)) {
    fs.copyFileSync(legacyUndoPath, undoOutputPath);
    const undoMetadata = await sharp(undoOutputPath).metadata();
    writeMeta(undoOutputPath, undoMetadata.width || 0, undoMetadata.height || 0, true);
    tools.undo = { source: "component-pack-v3/tools/tool-undo.png", output: "tools/undo.png", width: undoMetadata.width || 0, height: undoMetadata.height || 0, colorType: 6 };
  }

  const rewardIcons = {};
  const rewardIconSpecs = {
    amulet: { left: 180, top: 25, width: 850, height: 710 },
    tileBox: { left: 980, top: 25, width: 880, height: 710 },
    shuffle: { left: 50, top: 700, width: 680, height: 580 },
    compass: { left: 820, top: 700, width: 500, height: 540 },
    coinTiles: { left: 1320, top: 700, width: 680, height: 620 },
    coinString: { left: 50, top: 1330, width: 620, height: 700 },
    mahjongWhirl: { left: 700, top: 1330, width: 620, height: 650 },
    honorSet: { left: 1320, top: 1330, width: 680, height: 700 },
  };
  for (const [key, crop] of Object.entries(rewardIconSpecs)) {
    const outputPath = path.join(outputRoot, "reward-icons", key + ".png");
    rewardIcons[key] = { source: "胡了卜-奖励道具图标透明素材组.png", crop, ...(await writeTransparentCrop(sourceFile("胡了卜-奖励道具图标透明素材组.png"), outputPath, crop)) };
  }

  const mascot = {};
  const mascotSpecs = {
    happy: { left: 0, top: 0, width: 1024, height: 1024 },
    guide: { left: 1024, top: 0, width: 1024, height: 1024 },
    failed: { left: 0, top: 1024, width: 1024, height: 1024 },
    idle: { left: 1024, top: 1024, width: 1024, height: 1024 },
  };
  for (const [key, crop] of Object.entries(mascotSpecs)) {
    const outputPath = path.join(outputRoot, "mascot", key + ".png");
    mascot[key] = { source: "胡了卜-萝卜吉祥物透明素材组.png", crop, ...(await writeTransparentCrop(sourceFile("胡了卜-萝卜吉祥物透明素材组.png"), outputPath, crop)) };
  }

  const tiles = {};
  const numberedSource = sourceFile("胡了卜-麻将牌全套-万条筒透明大图.png");
  const numberedNames = ["wan", "tiao", "tong"];
  const xStart = 62;
  const xStep = 222;
  const rows = [150, 585, 1020];
  for (let suitIndex = 0; suitIndex < numberedNames.length; suitIndex += 1) {
    const suit = numberedNames[suitIndex];
    for (let index = 0; index < 9; index += 1) {
      const key = suit + "-" + String(index + 1).padStart(2, "0");
      const outputPath = path.join(outputRoot, "tiles", key + ".png");
      const crop = { left: xStart + index * xStep, top: rows[suitIndex], width: 190, height: 395 };
      tiles[key] = { source: "胡了卜-麻将牌全套-万条筒透明大图.png", crop, ...(await writeTransparentCrop(numberedSource, outputPath, crop)) };
    }
  }
  const honorSource = sourceFile("胡了卜-麻将牌全套-字牌与牌背透明大图.png");
  const honorNames = ["honor-east", "honor-south", "honor-west", "honor-north", "honor-red", "honor-green", "honor-white", "tile-back"];
  for (let index = 0; index < honorNames.length; index += 1) {
    const key = honorNames[index];
    const outputPath = path.join(outputRoot, "tiles", key + ".png");
    const crop = { left: 54 + index * 246, top: 350, width: 215, height: 470 };
    tiles[key] = { source: "胡了卜-麻将牌全套-字牌与牌背透明大图.png", crop, ...(await writeTransparentCrop(honorSource, outputPath, crop)) };
  }

  generatedDirectories.forEach((name) => writeDirectoryMeta(path.join(outputRoot, name)));
  const manifest = {
    version: "lovart-20260911",
    sourceDirectory: sourceRoot,
    generatedAt: "2026-09-11",
    sources,
    pages,
    components,
    actions,
    hud,
    tools,
    rewardIcons,
    mascot,
    tiles,
  };
  fs.writeFileSync(path.join(outputRoot, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(outputRoot, "manifest.json.meta"), JSON.stringify({
    ver: "1.0.27",
    importer: "json",
    imported: true,
    uuid: stableUuid("manifest.json"),
    files: [".json"],
    subMetas: {},
    userData: {},
  }, null, 2) + "\n", "utf8");
  console.log("Generated " + Object.keys(pages).length + " page backgrounds, " + Object.keys(components).length + " components, " + Object.keys(tiles).length + " tile sprites.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

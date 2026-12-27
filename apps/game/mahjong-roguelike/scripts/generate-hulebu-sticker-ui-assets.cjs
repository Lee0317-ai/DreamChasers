const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");

// T307：把 source-assets/sticker-20261125 的 AI 原始图规范化为 Cocos 可用资源。
// 透明组件：统一 RGBA、裁掉透明边、写 sprite-frame meta（稳定 UUID）。
// 不透明背景（playfield/table-felt）：不裁剪，colorType=2。
// 不使用棋盘格假透明检测：本包素材带真实 alpha，白色贴纸边必须保留。

const outputRoot = path.resolve(
  __dirname,
  "../cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/sticker-20261125",
);
const sourceRoot = process.env.HULEBU_STICKER_SOURCE || path.resolve(__dirname, "../source-assets/sticker-20261125");

const OPAQUE_FILES = new Set(["playfield/table-felt.png"]);

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function stableUuid(relativePath, suffix = "") {
  const digest = crypto.createHash("sha1").update(relativePath + suffix).digest("hex");
  return [digest.slice(0, 8), digest.slice(8, 12), digest.slice(12, 16), digest.slice(16, 20), digest.slice(20, 32)].join("-");
}

function writeMeta(filePath, width, height, hasAlpha) {
  const relativePath = path.relative(outputRoot, filePath).replaceAll(path.sep, "/");
  // UUID 前缀带版本名，避免与 lovart-20260911 同名资源（如 backgrounds/login.png）撞 UUID。
  const uuid = stableUuid("sticker-20261125/" + relativePath);
  const textureUuid = uuid + "@6c48a";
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
          wrapModeS: "clamp-to-edge", wrapModeT: "clamp-to-edge",
          imageUuidOrDatabaseUri: uuid, isUuid: true, visible: false,
          minfilter: "linear", magfilter: "linear", mipfilter: "none", anisotropy: 0,
        },
        ver: "1.0.22", imported: true, files: [".json"], subMetas: {},
      },
      f9941: {
        importer: "sprite-frame",
        uuid: uuid + "@f9941",
        displayName: path.basename(filePath, ".png"),
        id: "f9941",
        name: "spriteFrame",
        userData: {
          trimThreshold: 1, rotated: false, offsetX: 0, offsetY: 0, trimX: 0, trimY: 0,
          width, height, rawWidth: width, rawHeight: height,
          borderTop: 0, borderBottom: 0, borderLeft: 0, borderRight: 0,
          packable: true, pixelsToUnit: 100, pivotX: 0.5, pivotY: 0.5, meshType: 0,
          vertices: {
            rawPosition: [-width / 2, -height / 2, 0, width / 2, -height / 2, 0, -width / 2, height / 2, 0, width / 2, height / 2, 0],
            indexes: [0, 1, 2, 2, 1, 3],
            uv: [0, height, width, height, 0, 0, width, 0],
            nuv: [0, 0, 1, 0, 0, 1, 1, 1],
            minPos: [-width / 2, -height / 2, 0],
            maxPos: [width / 2, height / 2, 0],
          },
          isUuid: true, imageUuidOrDatabaseUri: textureUuid, atlasUuid: "", trimType: "auto",
        },
        ver: "1.0.12", imported: true, files: [".json"], subMetas: {},
      },
    },
    userData: {
      type: "sprite-frame", fixAlphaTransparencyArtifacts: false, hasAlpha, redirect: textureUuid,
    },
  };
  fs.writeFileSync(filePath + ".meta", JSON.stringify(meta, null, 2) + "\n", "utf8");
}

function writeDirectoryMeta(directory) {
  const relativePath = path.relative(path.dirname(outputRoot), directory).replaceAll(path.sep, "/");
  const metaPath = directory + ".meta";
  const meta = {
    ver: "1.0.27", importer: "directory", imported: true,
    uuid: stableUuid(relativePath), files: [], subMetas: {}, userData: {},
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n", "utf8");
}

function listSourcePngs(directory) {
  const entries = [];
  for (const name of fs.readdirSync(directory).sort()) {
    const full = path.join(directory, name);
    if (fs.statSync(full).isDirectory()) {
      entries.push(...listSourcePngs(full));
    } else if (/\.png$/i.test(name)) {
      entries.push(path.relative(sourceRoot, full).replaceAll(path.sep, "/"));
    }
  }
  return entries;
}

async function processAsset(relative) {
  const inputPath = path.join(sourceRoot, relative);
  const outputPath = path.join(outputRoot, relative);
  ensureDirectory(path.dirname(outputPath));
  const opaque = OPAQUE_FILES.has(relative);
  // 透明组件保留 alpha 并裁边；不透明背景去除 alpha，产出 colorType=2 的真 RGB PNG。
  let pipeline = opaque
    ? sharp(inputPath).flatten({ background: "#0b6e4f" })
    : sharp(inputPath).ensureAlpha().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 });
  const result = await pipeline.png().toFile(outputPath);
  writeMeta(outputPath, result.width, result.height, !opaque);
  return {
    output: relative,
    width: result.width,
    height: result.height,
    colorType: opaque ? 2 : 6,
    sourceSha256: crypto.createHash("sha256").update(fs.readFileSync(inputPath)).digest("hex"),
  };
}

async function main() {
  if (!fs.existsSync(sourceRoot)) throw new Error("Sticker source directory does not exist: " + sourceRoot);
  fs.rmSync(outputRoot, { recursive: true, force: true });
  ensureDirectory(outputRoot);

  const relatives = listSourcePngs(sourceRoot);
  if (relatives.length === 0) throw new Error("No source pngs under " + sourceRoot);

  const manifestAssets = {};
  for (const relative of relatives) {
    const record = await processAsset(relative);
    manifestAssets[relative.replace(/\.png$/i, "")] = record;
  }

  // 归档原始 AI 图，保持来源可追溯。
  for (const relative of relatives) {
    const archivePath = path.join(outputRoot, "source", relative);
    ensureDirectory(path.dirname(archivePath));
    fs.copyFileSync(path.join(sourceRoot, relative), archivePath);
  }

  const manifest = {
    version: "sticker-20261125",
    task: "T307",
    assetCount: relatives.length,
    assets: manifestAssets,
  };
  fs.writeFileSync(path.join(outputRoot, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // 目录 meta 最后写，覆盖 outputRoot 及所有子孙目录（含 source）。
  const pending = [outputRoot];
  while (pending.length > 0) {
    const current = pending.pop();
    writeDirectoryMeta(current);
    for (const name of fs.readdirSync(current)) {
      const full = path.join(current, name);
      if (fs.statSync(full).isDirectory()) pending.push(full);
    }
  }

  const aggregate = crypto.createHash("sha256");
  for (const relative of relatives) {
    aggregate.update(fs.readFileSync(path.join(outputRoot, relative)));
    aggregate.update(fs.readFileSync(path.join(outputRoot, relative + ".meta")));
  }
  aggregate.update(fs.readFileSync(path.join(outputRoot, "manifest.json")));
  console.log("sticker ui assets:", relatives.length, "files");
  console.log("aggregate sha256:", aggregate.digest("hex"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

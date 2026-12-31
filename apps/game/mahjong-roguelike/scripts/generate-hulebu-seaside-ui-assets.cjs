const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");

// 薄荷海风 UI 资源生成器(方向 2: 绿松石海 + 珊瑚红 + 香蕉黄,粗描边矢量卡通)。
// 把 source-assets/seaside-20261216 的 AI 物料规范化为 Cocos 资源。
// 透明组件: 统一 RGBA + trim 裁边 + 写 sprite-frame meta(稳定 UUID 带版本前缀)。
// 不透明背景(bg-login/bg-lobby): 不裁边, colorType=2。
// 产物 + manifest 落在 assets/resources/ui/hulebu/seaside-20261216/。

const VERSION = "seaside-20261216";
const outputRoot = path.resolve(__dirname, `../cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/${VERSION}`);
const sourceRoot = process.env.HULEBU_SEASIDE_SOURCE || path.resolve(__dirname, "../source-assets/seaside-20261216");

// 不裁边的不透明背景(场景图要铺满,不能被 trim 缩掉)。
const OPAQUE_FILES = new Set(["bg-login.png", "bg-lobby.png", "bg-board.png", "bg-board-wide.png", "bg-map.png"]);

function ensureDirectory(d) { fs.mkdirSync(d, { recursive: true }); }
function stableUuid(relativePath, suffix = "") {
  const digest = crypto.createHash("sha1").update(relativePath + suffix).digest("hex");
  return [digest.slice(0,8), digest.slice(8,12), digest.slice(12,16), digest.slice(16,20), digest.slice(20,32)].join("-");
}

function writeMeta(filePath, width, height, hasAlpha) {
  const relativePath = path.relative(outputRoot, filePath).replaceAll(path.sep, "/");
  const uuid = stableUuid(VERSION + "/" + relativePath);
  const textureUuid = uuid + "@6c48a";
  const meta = {
    ver: "1.0.27", importer: "image", imported: true, uuid,
    files: [".json", ".png"],
    subMetas: {
      "6c48a": {
        importer: "texture", uuid: textureUuid, displayName: path.basename(filePath, ".png"), id: "6c48a", name: "texture",
        userData: { wrapModeS: "clamp-to-edge", wrapModeT: "clamp-to-edge", imageUuidOrDatabaseUri: uuid, isUuid: true, visible: false, minfilter: "linear", magfilter: "linear", mipfilter: "none", anisotropy: 0 },
        ver: "1.0.22", imported: true, files: [".json"], subMetas: {},
      },
      f9941: {
        importer: "sprite-frame", uuid: uuid + "@f9941", displayName: path.basename(filePath, ".png"), id: "f9941", name: "spriteFrame",
        userData: {
          trimThreshold: 1, rotated: false, offsetX: 0, offsetY: 0, trimX: 0, trimY: 0,
          width, height, rawWidth: width, rawHeight: height,
          borderTop: 0, borderBottom: 0, borderLeft: 0, borderRight: 0,
          packable: true, pixelsToUnit: 100, pivotX: 0.5, pivotY: 0.5, meshType: 0,
          vertices: { rawPosition: [-width/2,-height/2,0, width/2,-height/2,0, -width/2,height/2,0, width/2,height/2,0], indexes: [0,1,2,2,1,3], uv: [0,height,width,height,0,0,width,0], nuv: [0,0,1,0,0,1,1,1], minPos: [-width/2,-height/2,0], maxPos: [width/2,height/2,0] },
          isUuid: true, imageUuidOrDatabaseUri: textureUuid, atlasUuid: "", trimType: "auto",
        },
        ver: "1.0.12", imported: true, files: [".json"], subMetas: {},
      },
    },
    userData: { type: "sprite-frame", fixAlphaTransparencyArtifacts: false, hasAlpha, redirect: textureUuid },
  };
  fs.writeFileSync(filePath + ".meta", JSON.stringify(meta, null, 2) + "\n", "utf8");
}

function writeDirectoryMeta(directory) {
  const relativePath = path.relative(path.dirname(outputRoot), directory).replaceAll(path.sep, "/");
  const meta = { ver: "1.0.27", importer: "directory", imported: true, uuid: stableUuid(relativePath), files: [], subMetas: {}, userData: {} };
  fs.writeFileSync(directory + ".meta", JSON.stringify(meta, null, 2) + "\n", "utf8");
}

function listSourcePngs(directory) {
  const entries = [];
  for (const name of fs.readdirSync(directory).sort()) {
    const full = path.join(directory, name);
    if (fs.statSync(full).isDirectory()) entries.push(...listSourcePngs(full));
    else if (/\.png$/i.test(name)) entries.push(path.relative(sourceRoot, full).replaceAll(path.sep, "/"));
  }
  return entries;
}

async function processAsset(relative) {
  const inputPath = path.join(sourceRoot, relative);
  const outputPath = path.join(outputRoot, relative);
  ensureDirectory(path.dirname(outputPath));
  const sourceBuffer = fs.readFileSync(inputPath);
  const sourceSha = crypto.createHash("sha256").update(sourceBuffer).digest("hex");
  let pipeline = sharp(sourceBuffer);
  let hasAlpha = true;
  if (OPAQUE_FILES.has(relative)) {
    pipeline = pipeline.flatten({ background: "#2fb9ce" }); // 场景图压成不透明,底色用绿松石海色
    hasAlpha = false;
  } else {
    pipeline = pipeline.ensureAlpha().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 6 });
  }
  const { data, info } = await pipeline.png().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(outputPath, data);
  writeMeta(outputPath, info.width, info.height, hasAlpha);
  return { output: relative, width: info.width, height: info.height, colorType: hasAlpha ? 6 : 2, sourceSha256: sourceSha };
}

async function main() {
  ensureDirectory(outputRoot);
  writeDirectoryMeta(outputRoot);
  const relatives = listSourcePngs(sourceRoot);
  const manifest = { version: VERSION, task: "T312-seaside", assetCount: 0, assets: {} };
  for (const rel of relatives) {
    const info = await processAsset(rel);
    const key = rel.replace(/\.png$/i, "");
    manifest.assets[key] = { output: rel, width: info.width, height: info.height, colorType: info.colorType, sourceSha256: info.sourceSha256 };
    manifest.assetCount++;
    console.log("processed", rel, info.width + "x" + info.height);
  }
  fs.writeFileSync(path.join(outputRoot, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  writeMeta(path.join(outputRoot, "manifest.json"), 0, 0, false);
  console.log("DONE total", manifest.assetCount);
}
main().catch(e => { console.error(e); process.exit(1); });

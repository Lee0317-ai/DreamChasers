import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, expect, test } from "vitest";
import { HulebuAudioService, HULEBU_AUDIO_CUES, type AudioDriver, type AudioVoice } from "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/audio/HulebuAudioService";

function harness() {
  const played: Array<{ key: string; volume: number; loop: boolean; stopped: boolean; paused: boolean }> = [];
  let now = 0;
  const driver: AudioDriver = {
    load: async () => {},
    play(key, volume, loop) {
      const record = { key, volume, loop, stopped: false, paused: false };
      played.push(record);
      const voice: AudioVoice = {
        stop: () => { record.stopped = true; },
        pause: () => { record.paused = true; },
        resume: () => { record.paused = false; },
        setVolume: (value) => { record.volume = value; },
      };
      return voice;
    },
  };
  const service = new HulebuAudioService(driver, () => now);
  return { service, driver, played, advance: (ms: number) => { now += ms; } };
}

const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

describe("胡了卜音频播放边界", () => {
  test("首次手势前不播放，解锁只启动一次音乐并刷新近期音效", async () => {
    const h = harness();
    h.service.setMusic("table");
    h.service.playSfx("tile");
    await flush();
    expect(h.played).toEqual([]);
    h.service.unlock();
    h.service.unlock();
    await flush();
    expect(h.played.map((v) => v.key).sort()).toEqual(["table", "tile"]);
    expect(h.played.find((v) => v.key === "table")?.loop).toBe(true);
  });

  test("相同音效 50ms 内节流，成功事件重复路由不重复播放", async () => {
    const h = harness();
    h.service.unlock();
    const event = { type: "combo.executed", combo: "hu", candidateId: "one" } as const;
    h.service.route([event, { type: "command.rejected", commandType: "combo.execute", reason: "invalid" }]);
    h.advance(100);
    h.service.route([event]);
    await flush();
    expect(h.played.map((v) => v.key)).toEqual(["hu"]);
    h.service.playSfx("tile");
    h.service.playSfx("tile");
    await flush();
    expect(h.played.filter((v) => v.key === "tile")).toHaveLength(1);
  });

  test("每种成功动作都有对应音色，候选菜单与拒绝事件静音", async () => {
    const h = harness();
    h.service.unlock();
    h.service.route([
      { type: "combo.executed", combo: "gang", candidateId: "g" },
      { type: "combo.executed", combo: "bugang", candidateId: "b" },
      { type: "tile.selected", tileId: "1" },
      { type: "tool.used", tool: "shuffle" },
      { type: "level.cleared" },
      { type: "combo.choice.required", combo: "hu", candidates: [] },
    ]);
    await flush();
    expect(h.played.map((v) => v.key)).toEqual(["gang", "bugang", "tile", "shuffle", "clear"]);
  });

  test("总音量乘总线和音色增益，静音立即停止音效", async () => {
    const h = harness();
    h.service.setVolumes({ master: 0.5, music: 0.2, sfx: 0.8 });
    h.service.unlock();
    h.service.setMusic("table");
    h.service.playSfx("hu");
    await flush();
    expect(h.played.find((v) => v.key === "hu")?.volume).toBeCloseTo(0.4 * HULEBU_AUDIO_CUES.hu.gain);
    expect(h.played.find((v) => v.key === "table")?.volume).toBeCloseTo(0.1 * HULEBU_AUDIO_CUES.table.gain);
    h.service.setMuted(true);
    expect(h.played.find((v) => v.key === "hu")?.stopped).toBe(true);
    expect(h.played.find((v) => v.key === "table")?.paused).toBe(true);
    h.service.setMuted(false);
    expect(h.played.find((v) => v.key === "table")?.paused).toBe(false);
  });

  test("隐藏时停止短音效且暂停音乐，恢复不补播旧音效", async () => {
    const h = harness();
    h.service.unlock();
    h.service.setMusic("table");
    h.service.playSfx("gang");
    await flush();
    h.service.setHidden(true);
    h.service.playSfx("hu");
    expect(h.played[0].paused).toBe(true);
    expect(h.played[1].stopped).toBe(true);
    h.service.setHidden(false);
    await flush();
    expect(h.played).toHaveLength(2);
    expect(h.played[0].paused).toBe(false);
  });

  test("音频加载晚于隐藏或销毁时不会幽灵播放", async () => {
    for (const cancel of ["hide", "dispose"] as const) {
      const h = harness();
      let resolve!: () => void;
      h.driver.load = () => new Promise<void>((done) => { resolve = done; });
      h.service.unlock();
      h.service.playSfx("hu");
      if (cancel === "hide") h.service.setHidden(true);
      else h.service.dispose();
      resolve();
      await flush();
      expect(h.played).toEqual([]);
    }
  });

  test("游戏暂停与页面隐藏互不覆盖，两者解除后才恢复音乐", async () => {
    const h = harness();
    h.service.unlock(); h.service.setMusic("table");
    await flush();
    h.service.route([{ type: "flow.paused" }]);
    h.service.setHidden(true);
    h.service.setHidden(false);
    expect(h.played[0].paused).toBe(true);
    h.service.playSfx("hu");
    await flush();
    expect(h.played).toHaveLength(1);
    h.service.route([{ type: "flow.resumed" }]);
    expect(h.played[0].paused).toBe(false);
    h.service.setHidden(true);
    h.service.route([{ type: "flow.paused" }, { type: "flow.resumed" }]);
    expect(h.played[0].paused).toBe(true);
  });

  test("过期未解锁音效不会补播，取消或销毁的迟到音乐不会启动", async () => {
    const h = harness();
    h.service.playSfx("hu"); h.advance(300); h.service.unlock();
    await flush();
    expect(h.played).toHaveLength(0);
    for (const dispose of [false, true]) {
      const pending = harness();
      let resolve!: () => void;
      pending.driver.load = () => new Promise<void>((done) => { resolve = done; });
      pending.service.unlock(); pending.service.setMusic("table");
      if (dispose) pending.service.dispose();
      else pending.service.setMusic(null);
      resolve(); await flush();
      expect(pending.played).toHaveLength(0);
    }
  });

  test("失败音色不传播异常，其他音色继续播放", async () => {
    const h = harness();
    h.driver.load = async (key) => { if (key === "hu") throw new Error("missing"); };
    h.service.unlock();
    h.service.playSfx("hu");
    h.service.playSfx("gang");
    await flush();
    expect(h.played.map((v) => v.key)).toEqual(["gang"]);
  });

  test("切页取消待播音效但保留背景音乐", async () => {
    const h = harness();
    h.service.unlock(); h.service.setMusic("table");
    await flush();
    let resolve!: () => void;
    h.driver.load = () => new Promise<void>((done) => { resolve = done; });
    h.service.playSfx("hu");
    h.service.cancelEffects();
    resolve(); await flush();
    expect(h.played.map((v) => v.key)).toEqual(["table"]);
    expect(h.played[0].paused).toBe(false);
  });

  test("永不结束的加载超过有效期也释放容量，已加载音色能播放", async () => {
    const h = harness();
    h.driver.load = (key) => key === "tile" ? new Promise<void>(() => {}) : Promise.resolve();
    h.service.unlock();
    for (let i = 0; i < 8; i++) { h.service.playSfx("tile"); h.advance(60); }
    h.advance(1100);
    h.service.playSfx("hu");
    await flush();
    expect(h.played.map((v) => v.key)).toEqual(["hu"]);
  });

  test("并发和加载预留都不超过八个，过期音效释放容量", async () => {
    const h = harness();
    h.service.unlock();
    for (let i = 0; i < 12; i++) {
      h.service.playSfx("hu");
      h.advance(60);
    }
    await flush();
    expect(h.played.length).toBeLessThanOrEqual(8);
    h.advance(2000);
    h.service.playSfx("gang");
    await flush();
    expect(h.played.at(-1)?.key).toBe("gang");
  });

  test("销毁停止所有通道，之后的解锁及事件没有副作用", async () => {
    const h = harness();
    h.service.unlock(); h.service.setMusic("table"); h.service.playSfx("hu");
    await flush();
    h.service.dispose();
    expect(h.played.every((v) => v.stopped)).toBe(true);
    h.service.unlock(); h.service.playSfx("tile"); h.service.setMusic("table");
    await flush();
    expect(h.played).toHaveLength(2);
  });

  test.each(["hu", "gang", "bugang"] as const)("通道满时 %s 替换普通音效且不超过八路", async (combo) => {
    const h = harness();
    h.service.unlock();
    for (const key of ["tile", "chi", "peng", "shuffle", "undo", "discard", "reward", "clear"] as const) {
      h.service.playSfx(key);
    }
    await flush();
    h.service.playSfx(combo);
    await flush();
    expect(h.played.at(-1)?.key).toBe(combo);
    expect(h.played[0].stopped).toBe(true);
    expect(h.played.filter((voice) => !voice.stopped)).toHaveLength(8);
  });

  test("被重要组合替换的待加载音效不会迟到播放", async () => {
    const h = harness();
    let resolve!: () => void;
    h.driver.load = (key) => key === "tile"
      ? new Promise<void>((done) => { resolve = done; }) : Promise.resolve();
    h.service.unlock();
    for (const key of ["tile", "chi", "peng", "shuffle", "undo", "discard", "reward", "clear"] as const) {
      h.service.playSfx(key);
    }
    await flush();
    h.service.playSfx("hu");
    await flush();
    resolve();
    await flush();
    expect(h.played.map((voice) => voice.key)).not.toContain("tile");
    expect(h.played.at(-1)?.key).toBe("hu");
    expect(h.played).toHaveLength(8);
  });
});

test("所有音色都有可解码、非静音、无削波的 WAV 与对应元数据", () => {
  const root = path.resolve(__dirname, "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
  for (const [key, cue] of Object.entries(HULEBU_AUDIO_CUES)) {
    const entry = manifest.clips[key];
    const data = fs.readFileSync(path.join(root, entry.file));
    expect(data.toString("ascii", 0, 4)).toBe("RIFF");
    expect(data.toString("ascii", 8, 12)).toBe("WAVE");
    expect(data.readUInt32LE(24)).toBe(22050);
    expect(data.readUInt32LE(40)).toBe(data.length - 44);
    expect(data.readInt16LE(44)).toBe(0);
    expect(data.readInt16LE(data.length - 2)).toBe(0);
    let peak = 0;
    for (let i = 44; i < data.length; i += 2) peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
    expect(peak).toBeGreaterThan(100);
    expect(peak).toBeLessThan(32767);
    expect(entry.sha256).toBe(crypto.createHash("sha256").update(data).digest("hex"));
    expect(entry.duration).toBe(cue.duration);
    expect(entry.license).toBe("project-original");
    const meta = JSON.parse(fs.readFileSync(path.join(root, entry.file + ".meta"), "utf8"));
    expect(meta.importer).toBe("audio-clip");
    expect(meta.ver).toBe("1.0.0");
  }
});

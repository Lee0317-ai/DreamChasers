import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { expect, test } from "vitest";

function harness() {
  const sources: Source[] = [];
  class Source {
    isValid = true; plays = 0; pauses = 0; stops = 0; volume = 0;
    play() { this.plays++; }
    pause() { this.pauses++; }
    stop() { this.stops++; }
  }
  class Node {
    isValid = true;
    addChild() {}
    addComponent() { const source = new Source(); sources.push(source); return source; }
    destroy() { this.isValid = false; }
  }
  const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname,
    "../../../apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/audio/HulebuCocosAudioDriver.ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports: any = {};
  const cc = {
    Node, AudioSource: Source, AudioClip: class {},
    resources: { load: (_key: string, _type: unknown, done: Function) => done(null, {}) },
    Tween: { stopAllByTarget() {} },
    tween: () => ({ to: () => ({ start() {} }) }),
  };
  vm.runInNewContext(code, { exports, require: (name: string) => {
    if (name !== "cc") throw new Error("Unexpected runtime import " + name);
    return cc;
  } });
  return { driver: new exports.HulebuCocosAudioDriver(new Node()), sources };
}

test("恢复通知不能重启正在播放的音乐，只有暂停后恢复才调用 play", async () => {
  const h = harness();
  await h.driver.load("table");
  const voice = h.driver.play("table", 0.2, true);
  voice.resume(); voice.resume();
  expect(h.sources[0].plays).toBe(1);
  voice.pause(); voice.pause(); voice.resume(); voice.resume();
  expect(h.sources[0].pauses).toBe(1);
  expect(h.sources[0].plays).toBe(2);
  voice.stop(); voice.resume();
  expect(h.sources[0].plays).toBe(2);
});

test("播放异常释放音源预留，停止后可重用音源，销毁停止全部源", async () => {
  const h = harness();
  await h.driver.load("hu");
  const first = h.sources[1];
  const play = first.play;
  first.play = () => { throw new Error("play failed"); };
  expect(() => h.driver.play("hu", 0.5, false)).toThrow("play failed");
  first.play = play;
  const voices = Array.from({ length: 8 }, () => h.driver.play("hu", 0.5, false));
  expect(() => h.driver.play("hu", 0.5, false)).toThrow("Audio voice unavailable");
  voices[0].stop();
  expect(() => h.driver.play("hu", 0.5, false)).not.toThrow();
  h.driver.dispose();
  expect(h.sources.every((source) => source.stops > 0)).toBe(true);
  expect(() => h.driver.play("hu", 0.5, false)).toThrow();
});

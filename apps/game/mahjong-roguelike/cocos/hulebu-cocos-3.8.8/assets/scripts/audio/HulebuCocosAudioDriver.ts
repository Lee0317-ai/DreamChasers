import { AudioClip, AudioSource, Node, resources, tween, Tween } from "cc";
import type { AudioDriver, AudioKey, AudioVoice } from "./HulebuAudioService";

export class HulebuCocosAudioDriver implements AudioDriver {
  private readonly clips = new Map<AudioKey, Promise<AudioClip>>();
  private readonly loaded = new Map<AudioKey, AudioClip>();
  private readonly sources: Array<{ source: AudioSource; busy: boolean }> = [];
  private readonly music: AudioSource;
  private readonly root: Node;
  private disposed = false;

  constructor(parent: Node) {
    this.root = new Node("AudioRoot");
    parent.addChild(this.root);
    this.music = this.createSource("Music");
    for (let i = 0; i < 8; i++) this.sources.push({ source: this.createSource("Effect" + i), busy: false });
  }

  private createSource(name: string): AudioSource {
    const node = new Node(name);
    this.root.addChild(node);
    const source = node.addComponent(AudioSource);
    source.playOnAwake = false;
    return source;
  }

  load(key: AudioKey): Promise<void> {
    let pending = this.clips.get(key);
    if (!pending) {
      pending = new Promise<AudioClip>((resolve, reject) => {
        resources.load("audio/m2/" + key, AudioClip, (error, clip) => {
          if (error || !clip) { reject(error ?? new Error("Missing audio: " + key)); return; }
          if (!this.disposed) this.loaded.set(key, clip);
          resolve(clip);
        });
      });
      this.clips.set(key, pending);
    }
    return pending.then(() => {});
  }

  play(key: AudioKey, volume: number, loop: boolean): AudioVoice {
    const clip = this.loaded.get(key);
    const slot = loop ? null : this.sources.find((entry) => !entry.busy);
    if (this.disposed || !clip || (!loop && !slot)) throw new Error("Audio voice unavailable");
    const source = loop ? this.music : slot!.source;
    if (slot) slot.busy = true;
    try {
      source.stop();
      Tween.stopAllByTarget(source);
      source.clip = clip;
      source.loop = loop;
      source.volume = loop ? 0 : volume;
      source.play();
      if (loop) tween(source).to(0.4, { volume }).start();
    } catch (error) {
      if (slot) slot.busy = false;
      throw error;
    }
    let stopped = false;
    let paused = false;
    const stop = (): void => {
      if (stopped) return;
      stopped = true;
      if (slot) slot.busy = false;
      if (source.isValid) { Tween.stopAllByTarget(source); source.stop(); }
    };
    return {
      stop,
      pause: () => {
        if (!stopped && !paused && source.isValid) { paused = true; source.pause(); }
      },
      resume: () => {
        if (!stopped && paused && source.isValid) { paused = false; source.play(); }
      },
      setVolume: (value) => {
        if (!stopped && source.isValid) { Tween.stopAllByTarget(source); source.volume = value; }
      },
    };
  }

  dispose(): void {
    this.disposed = true;
    for (const source of [this.music, ...this.sources.map((slot) => slot.source)]) {
      if (source.isValid) { Tween.stopAllByTarget(source); source.stop(); }
    }
    if (this.root.isValid) this.root.destroy();
    this.loaded.clear();
    this.clips.clear();
  }
}

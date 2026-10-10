import type { DomainEvent } from "../domain/GameContracts";

export const HULEBU_AUDIO_CUES = {
  table: { gain: 0.55, duration: 8 },
  tile: { gain: 0.65, duration: 0.12 },
  chi: { gain: 0.7, duration: 0.28 },
  peng: { gain: 0.75, duration: 0.24 },
  gang: { gain: 0.85, duration: 0.48 },
  bugang: { gain: 0.85, duration: 0.52 },
  hu: { gain: 0.9, duration: 0.72 },
  shuffle: { gain: 0.65, duration: 0.45 },
  undo: { gain: 0.6, duration: 0.3 },
  discard: { gain: 0.6, duration: 0.18 },
  reward: { gain: 0.7, duration: 0.5 },
  clear: { gain: 0.65, duration: 0.9 },
  failed: { gain: 0.6, duration: 0.65 },
} as const;
export type AudioKey = keyof typeof HULEBU_AUDIO_CUES;
export interface AudioVoice {
  stop(): void;
  pause(): void;
  resume(): void;
  setVolume(volume: number): void;
}
export interface AudioDriver {
  load(key: AudioKey): Promise<void>;
  play(key: AudioKey, volume: number, loop: boolean): AudioVoice;
}
interface Effect { key: AudioKey; endsAt: number; voice?: AudioVoice }
interface Volumes { master: number; music: number; sfx: number }

export class HulebuAudioService {
  private unlocked = false;
  private hidden = false;
  private paused = false;
  private muted = false;
  private disposed = false;
  private volumes: Volumes = { master: 0.8, music: 0.25, sfx: 0.85 };
  private effects = new Set<Effect>();
  private recent = new Map<AudioKey, number>();
  private failed = new Set<AudioKey>();
  private routed = new WeakSet<object>();
  private queued: Array<{ key: AudioKey; time: number }> = [];
  private musicKey: AudioKey | null = null;
  private music: AudioVoice | null = null;
  private musicLoading = false;
  private musicVersion = 0;

  constructor(private readonly driver: AudioDriver, private readonly now = () => Date.now()) {}

  preload(): void {
    for (const key of Object.keys(HULEBU_AUDIO_CUES) as AudioKey[]) {
      void this.driver.load(key).catch(() => this.failed.add(key));
    }
  }

  unlock(): void {
    if (this.disposed || this.unlocked) return;
    this.unlocked = true;
    this.syncMusic();
    const queued = this.queued.splice(0);
    for (const item of queued) {
      if (this.now() - item.time <= 250) this.playSfx(item.key);
    }
  }

  route(events: readonly DomainEvent[]): void {
    for (const event of events) {
      if (this.routed.has(event)) continue;
      this.routed.add(event);
      switch (event.type) {
        case "tile.selected": this.playSfx("tile"); break;
        case "combo.executed": this.playSfx(event.combo); break;
        case "tool.used": this.playSfx(event.tool); break;
        case "slot.discarded": this.playSfx("discard"); break;
        case "reward.chosen": case "event.chosen": this.playSfx("reward"); break;
        case "level.cleared": this.playSfx("clear"); break;
        case "level.failed": this.playSfx("failed"); break;
        case "flow.paused": this.paused = true; this.syncVisibility(); break;
        case "flow.resumed": this.paused = false; this.syncVisibility(); break;
      }
    }
  }

  playSfx(key: AudioKey): void {
    if (this.disposed || this.hidden || this.paused || this.muted || this.failed.has(key)) return;
    if (!this.unlocked) {
      this.queued.push({ key, time: this.now() });
      this.queued = this.queued.slice(-8);
      return;
    }
    if (this.now() - (this.recent.get(key) ?? -Infinity) < 50) return;
    for (const effect of this.effects) {
      if (effect.endsAt <= this.now()) {
        effect.voice?.stop();
        this.effects.delete(effect);
      }
    }
    if (this.effects.size >= 8) {
      if (key !== "hu" && key !== "gang" && key !== "bugang") return;
      const replaceable = [...this.effects].find((effect) =>
        effect.key !== "hu" && effect.key !== "gang" && effect.key !== "bugang");
      if (!replaceable) return;
      replaceable.voice?.stop();
      this.effects.delete(replaceable);
    }
    this.recent.set(key, this.now());
    const effect: Effect = { key, endsAt: this.now() + 1000 };
    this.effects.add(effect);
    const requestedAt = this.now();
    void this.driver.load(key).then(() => {
      if (!this.effects.has(effect)) return;
      // Slow downloads must not produce a delayed burst unrelated to the action.
      if (this.now() - requestedAt > 1000) { this.effects.delete(effect); return; }
      effect.voice = this.driver.play(key, this.volume(key, "sfx"), false);
      effect.endsAt = this.now() + HULEBU_AUDIO_CUES[key].duration * 1000;
    }).catch(() => {
      this.failed.add(key);
      this.effects.delete(effect);
    });
  }

  setMusic(key: AudioKey | null): void {
    if (this.disposed) return;
    if (this.musicKey !== key) {
      this.musicVersion++;
      this.music?.stop();
      this.music = null;
      this.musicLoading = false;
      this.musicKey = key;
    }
    this.syncMusic();
  }

  setVolumes(volumes: Partial<Volumes>): void {
    for (const bus of ["master", "music", "sfx"] as const) {
      const value = volumes[bus];
      if (typeof value === "number" && Number.isFinite(value)) this.volumes[bus] = Math.max(0, Math.min(1, value));
    }
    if (this.musicKey) this.music?.setVolume(this.volume(this.musicKey, "music"));
    for (const effect of this.effects) effect.voice?.setVolume(this.volume(effect.key, "sfx"));
  }

  setMuted(muted: boolean): void { this.muted = muted; this.syncVisibility(); }
  setHidden(hidden: boolean): void { this.hidden = hidden; this.syncVisibility(); }
  cancelEffects(): void { this.clearEffects(); }

  dispose(): void {
    this.disposed = true;
    this.musicVersion++;
    this.clearEffects();
    this.music?.stop();
    this.music = null;
  }

  private volume(key: AudioKey, bus: "music" | "sfx"): number {
    return this.volumes.master * this.volumes[bus] * HULEBU_AUDIO_CUES[key].gain;
  }

  private clearEffects(): void {
    this.queued = [];
    for (const effect of this.effects) effect.voice?.stop();
    this.effects.clear();
  }

  private syncVisibility(): void {
    if (this.disposed) return;
    if (this.hidden || this.paused || this.muted) { this.clearEffects(); this.music?.pause(); }
    else if (this.unlocked) {
      if (this.music) this.music.resume();
      else this.syncMusic();
    }
  }

  private syncMusic(): void {
    const key = this.musicKey;
    if (!key || this.disposed || !this.unlocked || this.hidden || this.paused || this.muted || this.music || this.musicLoading || this.failed.has(key)) return;
    this.musicLoading = true;
    const version = this.musicVersion;
    void this.driver.load(key).then(() => {
      if (version !== this.musicVersion || this.disposed) return;
      this.musicLoading = false;
      if (!this.hidden && !this.paused && !this.muted) this.music = this.driver.play(key, this.volume(key, "music"), true);
    }).catch(() => {
      this.failed.add(key);
      if (version === this.musicVersion) this.musicLoading = false;
    });
  }
}

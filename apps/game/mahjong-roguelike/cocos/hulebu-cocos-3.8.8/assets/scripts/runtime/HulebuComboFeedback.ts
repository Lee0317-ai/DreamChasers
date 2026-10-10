import type { HulebuComboType } from "../contracts/HulebuSceneModel";

export type HulebuComboFeedbackIntensity = "medium" | "strong";

export interface HulebuComboFeedbackProfile {
  readonly intensity: HulebuComboFeedbackIntensity;
  readonly label: string;
  readonly durationSeconds: number;
  readonly shakeAmplitude: number;
  readonly shakeFrequency: number;
  readonly burstScale: number;
}

const HULEBU_COMBO_FEEDBACK: Partial<Record<HulebuComboType, HulebuComboFeedbackProfile>> = {
  gang: {
    intensity: "medium",
    label: "杠",
    durationSeconds: 0.48,
    shakeAmplitude: 5,
    shakeFrequency: 8,
    burstScale: 1.12,
  },
  bugang: {
    intensity: "medium",
    label: "杠",
    durationSeconds: 0.52,
    shakeAmplitude: 6,
    shakeFrequency: 8,
    burstScale: 1.14,
  },
  hu: {
    intensity: "strong",
    label: "胡",
    durationSeconds: 0.72,
    shakeAmplitude: 10,
    shakeFrequency: 10,
    burstScale: 1.22,
  },
};

export function getHulebuComboFeedbackProfile(
  combo: HulebuComboType,
): HulebuComboFeedbackProfile | null {
  return HULEBU_COMBO_FEEDBACK[combo] ?? null;
}

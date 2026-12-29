export const LABELS = [
  "NATURAL",
  "CINEMATIC",
  "FUTURISTIC",
  "DREAMSCAPE",
  "WHIMSICAL",
  "POP ART",
  "RETRO",
  "PHOTO REALISTIC",
] as const;

export interface LabelPosition {
  label: string;
  angle: number;
  distance: number;
  isDashed: boolean;
}

// Specific positions matching the design layout
const LABEL_CONFIG: Record<string, { angle: number; isDashed: boolean }> = {
  "PHOTO REALISTIC": { angle: -135, isDashed: true },
  NATURAL: { angle: -90, isDashed: false },
  CINEMATIC: { angle: -45, isDashed: true },
  RETRO: { angle: -180, isDashed: false },
  FUTURISTIC: { angle: 0, isDashed: false },
  "POP ART": { angle: 135, isDashed: false },
  WHIMSICAL: { angle: 90, isDashed: false },
  DREAMSCAPE: { angle: 45, isDashed: false },
};

export const LABEL_POSITIONS: LabelPosition[] = LABELS.map((label) => {
  const config = LABEL_CONFIG[label];
  return {
    label,
    angle: config.angle,
    distance: 280,
    isDashed: config.isDashed,
  };
});


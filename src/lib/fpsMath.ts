export interface FpsGameProfile {
  id: string;
  name: string;
  /** Degrees of yaw per count at sensitivity 1.0 */
  yaw: number;
}

export const FPS_GAME_PROFILES: FpsGameProfile[] = [
  { id: "valorant", name: "Valorant", yaw: 0.07 },
  { id: "cs2", name: "CS2 / Source", yaw: 0.022 },
  { id: "overwatch2", name: "Overwatch 2", yaw: 0.0066 },
  { id: "apex", name: "Apex Legends", yaw: 0.022 },
  { id: "r6", name: "Rainbow Six Siege", yaw: 0.00572957795 },
  { id: "fortnite", name: "Fortnite (%)", yaw: 0.005555 },
  { id: "cod", name: "Call of Duty / Warzone", yaw: 0.0066 },
];

export interface SensitivityConversionResult {
  targetSens: number;
  sourceEdpi: number;
  targetEdpi: number;
  cmPer360: number;
  inPer360: number;
}

export function convertSensitivity(
  fromGameId: string,
  toGameId: string,
  dpi: number,
  sensitivity: number
): SensitivityConversionResult {
  const from = FPS_GAME_PROFILES.find((g) => g.id === fromGameId) ?? FPS_GAME_PROFILES[0];
  const to = FPS_GAME_PROFILES.find((g) => g.id === toGameId) ?? FPS_GAME_PROFILES[1];

  const safeDpi = Math.max(100, dpi || 800);
  const safeSens = Math.max(0.001, sensitivity || 0.35);

  const degreesPerCount = safeSens * from.yaw;
  const countsPer360 = 360 / degreesPerCount;
  const inPer360 = countsPer360 / safeDpi;
  const cmPer360 = inPer360 * 2.54;

  const targetSens = degreesPerCount / to.yaw;

  return {
    targetSens: Number(targetSens.toFixed(4)),
    sourceEdpi: Number((safeDpi * safeSens).toFixed(1)),
    targetEdpi: Number((safeDpi * targetSens).toFixed(1)),
    cmPer360: Number(cmPer360.toFixed(2)),
    inPer360: Number(inPer360.toFixed(2)),
  };
}

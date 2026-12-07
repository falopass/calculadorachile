export const BAES_YEAR = 2026;
export const BAES_AMOUNTS = { resto: 48_000, magallanes: 50_000 } as const;
export type BaesZone = keyof typeof BAES_AMOUNTS;

export function presupuestoBaes(zona: BaesZone, diasHabiles: number): number | null {
  if (!Number.isInteger(diasHabiles) || diasHabiles < 1 || diasHabiles > 23) return null;
  return Math.floor(BAES_AMOUNTS[zona] / diasHabiles);
}

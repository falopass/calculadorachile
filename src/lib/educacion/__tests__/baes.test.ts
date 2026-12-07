import { describe, expect, it } from 'vitest';
import { presupuestoBaes } from '../baes';

describe('presupuesto BAES', () => {
  it('calcula el presupuesto por día según la zona', () => {
    expect(presupuestoBaes('resto', 20)).toBe(2400);
    expect(presupuestoBaes('magallanes', 20)).toBe(2500);
    expect(presupuestoBaes('resto', 23)).toBe(2086);
  });

  it.each([0, -1, 2.5, 24, Number.NaN, Infinity])('rechaza %s días hábiles en un mes', (days) => {
    expect(presupuestoBaes('resto', days)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { batteryChargeSources } from './energy';
import type { DayData, DayTotals } from '../types';

const day = (grid: number[], b1: number[], b2: number[]): DayData => ({
  date: '2026-12-01',
  start: 0,
  step: 3600, // 1 punt per uur: W == Wh
  n: grid.length,
  ch: { grid_w: grid, bat1_w: b1, bat2_w: b2 },
  totals: {} as DayTotals,
});

describe('batteryChargeSources', () => {
  it('laden bij teruglevering komt van de zon', () => {
    const r = batteryChargeSources(day([-100], [1000], [500]));
    expect(r.fromSolar).toBeCloseTo(1.5);
    expect(r.fromGrid).toBe(0);
  });
  it('laden terwijl er stroom van het net komt telt als uit het net (1 dec 13:53: net 436 W, laden 2115 W)', () => {
    const r = batteryChargeSources(day([436], [1186], [929]));
    expect(r.fromGrid).toBeCloseTo(0.436);
    expect(r.fromSolar).toBeCloseTo(2.115 - 0.436);
    expect(r.hourlyGrid[0]).toBeCloseTo(0.436);
  });
  it('ontladen telt niet mee', () => {
    const r = batteryChargeSources(day([2000], [-800], [-700]));
    expect(r.fromGrid + r.fromSolar).toBe(0);
  });
});

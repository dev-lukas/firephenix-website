import { describe, expect, it } from 'vitest';
import {
  getCurrentSeason,
  getSeasonEnd,
  getSkinState,
} from '../../src/services/cosmetics';
import type { UserProfile } from '../../src/types/user';

const none = { 2: false, 3: false, 4: false, 5: false, 6: false };
const user = {
  division: 4,
  best_division_achieved: 5,
  best_division_by_season: { 1: 5, 2: 0 },
  season_one_skins_unlocked: { ...none, 2: true },
  season_skins_unlocked: { 1: { ...none, 2: true } },
} as unknown as UserProfile;
const midSeasonTwo = new Date(2026, 11, 22);

describe('season calendar', () => {
  it('switches season on June 1st', () => {
    expect(getCurrentSeason(new Date(2026, 4, 31))).toBe(1);
    expect(getCurrentSeason(new Date(2026, 5, 1))).toBe(2);
    expect(getSeasonEnd(midSeasonTwo)).toEqual(new Date(2027, 5, 1));
  });
});

describe('getSkinState', () => {
  const state = (season: number, tier: 2 | 3 | 4 | 5 | 6, data = user) =>
    getSkinState({ season, tier }, data, midSeasonTwo);

  it('separates owned, claimable and missed skins of a past season', () => {
    expect(state(1, 2)).toBe('owned');
    expect(state(1, 5)).toBe('claimable');
    expect(state(1, 6)).toBe('missed');
  });

  it('does not offer skins of the running season before it ends', () => {
    expect(state(2, 4)).toBe('secured');
    expect(state(2, 5)).toBe('locked');
  });

  it('offers them once the season has been awarded', () => {
    const awarded = {
      ...user,
      best_division_by_season: { 1: 5, 2: 4 },
    } as UserProfile;
    expect(state(2, 4, awarded)).toBe('claimable');
  });

  it('handles a user without any data', () => {
    expect(getSkinState({ season: 2, tier: 2 }, null, midSeasonTwo)).toBe('locked');
  });
});

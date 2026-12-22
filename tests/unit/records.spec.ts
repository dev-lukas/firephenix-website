import { describe, expect, it } from 'vitest';
import { getTitleHolders, rankEntries } from '../../src/services/records';

const entry = (id: number, value: number | string) => ({
  id,
  name: `P${id}`,
  level: 1,
  value,
});

describe('rankEntries', () => {
  it('shares a place between equal values and reads numbers sent as text', () => {
    const ranked = rankEntries([
      entry(1, '17'),
      entry(2, '10'),
      entry(3, '10'),
    ]);
    expect(ranked.map(({ value, place }) => [value, place])).toEqual([
      [17, 1],
      [10, 2],
      [10, 2],
    ]);
  });

  it('accepts a missing list', () => {
    expect(rankEntries(undefined)).toEqual([]);
  });
});

describe('getTitleHolders', () => {
  it('puts the player with the most records first and counts shared records for everyone', () => {
    const holders = getTitleHolders(
      {
        ttt_kills: rankEntries([entry(1, 5), entry(2, 4)]),
        ttt_wins: rankEntries([entry(2, 9), entry(1, 9)]),
        most_logins: rankEntries([entry(3, 28)]),
      },
      ['ttt_kills', 'ttt_wins']
    );
    expect(holders.map(({ id, titles }) => [id, titles])).toEqual([
      [1, ['Scharfschütze', 'Seriensieger']],
      [2, ['Seriensieger']],
    ]);
  });
});

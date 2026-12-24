import { describe, expect, it } from 'vitest';
import {
  coverFor,
  formatRemaining,
  formatSleepsFrom,
} from '../../src/services/communityServer';

describe('formatRemaining', () => {
  const now = new Date('2026-12-23T12:00:00Z');
  it.each([
    ['2026-12-26T12:00:00Z', 'noch 3 Tage'],
    ['2026-12-25T11:00:00Z', 'noch 47 Stunden'],
    ['2026-12-23T13:00:00Z', 'noch 1 Stunde'],
    ['2026-12-23T12:00:30Z', 'noch 1 Minute'],
    ['2026-12-23T11:59:00Z', 'endet jetzt'],
  ])('%s', (end, text) => {
    expect(formatRemaining(end, now)).toBe(text);
  });
});

it.each([
  ['2026-12-25T12:00:00Z', 'Schaltet sich in 2 Tagen ab, wenn niemand spielt.'],
  [
    '2026-12-24T12:00:00Z',
    'Schaltet sich in 24 Stunden ab, wenn niemand spielt.',
  ],
  ['2026-12-23T11:00:00Z', 'Schaltet sich gleich ab, weil niemand spielt.'],
])('tells when the server goes off: %s', (end, text) => {
  expect(formatSleepsFrom(end, new Date('2026-12-23T12:00:00Z'))).toBe(text);
});

it('has no cover for unknown games', () => {
  expect(coverFor(undefined, null, 'nope')).toBeUndefined();
});

import { describe, expect, it } from 'vitest';
import {
  changedValues,
  formatValue,
  problemWith,
} from '../../src/services/gameSettings';
import { describeEntry } from '../../src/services/admin';
import type { AuditEntry } from '../../src/types/admin';
import type { GameSetting } from '../../src/types/communityServer';

const field = (values: Partial<GameSetting>): GameSetting => ({
  name: 'x',
  label: 'X',
  hint: null,
  unit: null,
  type: 'number',
  new_world: false,
  default: 1,
  value: 1,
  min: 1,
  max: 20,
  step: 1,
  ...values,
});

describe('game settings', () => {
  it('sends only what changed, and null for the default', () => {
    const fields = [
      field({ name: 'same', default: 1, value: 2 }),
      field({ name: 'new', default: 1, value: 1 }),
      field({ name: 'back', default: 1, value: 2 }),
    ];
    expect(changedValues(fields, { same: 2, new: 5, back: 1 })).toEqual({
      new: 5,
      back: null,
    });
  });

  it('finds values the server would refuse', () => {
    expect(problemWith(field({}), 20)).toBe('');
    expect(problemWith(field({}), 21)).toBe('Erlaubt ist 1 bis 20.');
    expect(problemWith(field({}), 1.5)).toBe('Nur ganze Zahlen.');
    expect(problemWith(field({ step: 0.1 }), 1.5)).toBe('');
    expect(problemWith(field({}), NaN)).toBe('Hier fehlt eine Zahl.');
    expect(problemWith(field({ type: 'text' }), '$a')).not.toBe('');
  });

  it('shows values in words', () => {
    expect(formatValue(field({ unit: 'fach' }), 1.5)).toBe('1,5 fach');
    expect(formatValue(field({ type: 'switch' }), false)).toBe('aus');
    expect(formatValue(field({ type: 'text' }), '')).toBe('leer');
    expect(
      formatValue(
        field({ type: 'choice', choices: [{ value: 0, label: 'Klassisch' }] }),
        0
      )
    ).toBe('Klassisch');
  });

  it('describes a change in the log', () => {
    const entry = {
      action: 'community_settings',
      target_identifiers: { game: 'palworld', name: 'Palworld' },
      summary: {
        changes: { Erfahrung: [1, 2.5], PvP: [false, true] },
        restart: true,
      },
      result_status: 'success',
    } as unknown as AuditEntry;
    expect(describeEntry(entry)).toMatchObject({
      title: 'Spieleinstellungen geändert',
      change: 'Palworld: Erfahrung 1 → 2,5, PvP aus → an, neu gestartet',
    });
  });
});

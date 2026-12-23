import { describe, expect, it } from 'vitest';
import {
  describeEntry,
  editBlocker,
  errorText,
  formatLastSeen,
} from '../../src/services/admin';
import type { AuditEntry, PlayerDetail } from '../../src/types/admin';

const entry = (part: Partial<AuditEntry>): AuditEntry => ({
  id: 1,
  admin_steam_id: '1',
  action: '',
  target_identifiers: {},
  summary: {},
  result_status: 'success',
  created_at: null,
  ...part,
});

describe('describeEntry', () => {
  it('only names the times that changed', () => {
    const text = describeEntry(
      entry({
        action: 'ranking_time_update',
        target_identifiers: { platform: 'teamspeak' },
        summary: {
          old_time: { total_time: 60, season_time: 30 },
          new_time: { total_time: 125, season_time: 30 },
          reason: 'Bot aus',
        },
      })
    );
    expect(text.change).toBe('TeamSpeak: gesamt 1 Std 0 Min → 2 Std 5 Min');
    expect(text.reason).toBe('Bot aus');
    expect(text.error).toBe('');
  });

  it('explains a failed skin in plain words', () => {
    const text = describeEntry(
      entry({
        action: 'ttt_season_skin_grant',
        target_identifiers: { season: 2, tier: 3 },
        summary: { response: { error: 'player_offline' } },
        result_status: 'failed',
      })
    );
    expect(text.change).toBe('Season II, Gold');
    expect(text.error).toContain('nicht auf dem TTT Server');
  });

  it('copes with incomplete and unknown entries', () => {
    expect(describeEntry(entry({ action: 'ranking_transfer' })).title).toBe(
      'Zeit übertragen'
    );
    expect(describeEntry(entry({ action: 'new_action' })).title).toBe(
      'new_action'
    );
  });
});

describe('admin helpers', () => {
  it('formats when a player was last seen', () => {
    const now = new Date('2026-12-22T12:00:00');
    expect(formatLastSeen(null, now)).toBe('nie aktiv');
    expect(formatLastSeen('2026-12-22T11:58:00', now)).toBe('gerade aktiv');
    expect(formatLastSeen('2026-12-22T09:00:00', now)).toBe('vor 3 Stunden');
    expect(formatLastSeen('2025-01-05T09:00:00', now)).toBe('05.01.2025');
  });

  it('blocks edits for excluded or unlinked players', () => {
    const player = {
      discord_id: 'd',
      teamspeak_id: null,
      ranking: { disabled: false },
    } as PlayerDetail;
    expect(editBlocker(player)).toBeNull();
    expect(editBlocker({ ...player, discord_id: null })).not.toBeNull();
    expect(
      editBlocker({
        ...player,
        ranking: { ...player.ranking, disabled: true },
      })
    ).not.toBeNull();
  });

  it('keeps unknown errors readable', () => {
    expect(errorText('something new')).toBe('something new');
    expect(errorText(undefined)).toContain('nicht geklappt');
  });
});

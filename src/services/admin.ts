import { useAuthStore } from './auth';
import { getRank } from './cosmetics';
import { formatTime } from './format';
import { getRomanTimeString } from './romanTimeString';
import { plainValue } from './gameSettings';
import type { SettingValue } from '../types/communityServer';
import type { AuditEntry, Platform, PlayerDetail } from '../types/admin';

export const PLATFORMS: Platform[] = ['teamspeak', 'discord'];

export const platformName = (platform: unknown): string =>
  platform === 'discord' ? 'Discord' : 'TeamSpeak';

export const platformId = (
  player: { discord_id: string | null; teamspeak_id: string | null },
  platform: Platform
): string | null =>
  platform === 'discord' ? player.discord_id : player.teamspeak_id;

export const linkedPlatforms = (
  player: Parameters<typeof platformId>[0]
): Platform[] => PLATFORMS.filter((platform) => platformId(player, platform));

export const TEAM_ONLY = 'Accounts vom Team kann nur ein Admin ändern';

/** Everything except bringing back and moving time needs an active player */
export const editBlocker = (player: PlayerDetail): string | null => {
  if (player.protected) return TEAM_ONLY;
  if (player.ranking.disabled) return 'Erst wieder in die Rangliste aufnehmen';
  if (!linkedPlatforms(player).length) return 'Keine Plattform verbunden';
  return null;
};

const ERRORS: Record<string, string> = {
  player_offline: 'Der Spieler ist gerade nicht auf dem TTT Server.',
  pointshop_unavailable: 'Der Skinshop auf dem TTT Server antwortet nicht.',
  pointshop_inventory_unavailable:
    'Das Inventar des Spielers ist noch nicht geladen. Versuche es gleich noch einmal.',
  manager_unavailable: 'Die Steuerung des TTT Servers ist nicht erreichbar.',
  manager_timeout: 'Der TTT Server hat nicht rechtzeitig geantwortet.',
  bot_timeout: 'Der Bot hat nicht rechtzeitig geantwortet.',
  'user not found': 'Diesen Spieler gibt es nicht mehr.',
  'User not found': 'Diesen Spieler gibt es nicht mehr.',
  'ranking-disabled users cannot be edited':
    'Der Spieler ist aus der Rangliste ausgeschlossen.',
  'team accounts are protected': 'Accounts vom Team kann nur ein Admin ändern.',
  'user has no linked platform': 'Der Spieler hat keine Plattform verbunden.',
  'user has no SteamID': 'Der Spieler hat kein Steam-Konto verbunden.',
  'season_time must not exceed total_time':
    'Die Seasonzeit darf nicht größer als die Gesamtzeit sein.',
  'CSRF token invalid': 'Deine Sitzung ist abgelaufen. Lade die Seite neu.',
  'CSRF token missing': 'Deine Sitzung ist abgelaufen. Lade die Seite neu.',
  Unauthorized: 'Du bist nicht mehr angemeldet. Lade die Seite neu.',
  Forbidden: 'Dafür fehlen dir die Rechte.',
  'Internal Server Error': 'Auf dem Server ist ein Fehler aufgetreten.',
};

export const errorText = (error: unknown): string =>
  typeof error === 'string' && error
    ? (ERRORS[error] ?? error)
    : 'Das hat nicht geklappt. Bitte versuche es erneut.';

export async function adminFetch<T = unknown>(
  url: string,
  body?: Record<string, unknown>
): Promise<T> {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...(body && {
      method: 'POST',
      headers: {
        ...useAuthStore().csrfHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }),
  });
  // A proxy error is not JSON
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(errorText(data?.error));
  return data as T;
}

export const formatDate = (date: string | null, withTime = false): string =>
  date
    ? new Intl.DateTimeFormat('de-DE', {
        dateStyle: 'medium',
        ...(withTime && { timeStyle: 'short' }),
      }).format(new Date(date))
    : 'unbekannt';

const relative = new Intl.RelativeTimeFormat('de-DE', { numeric: 'auto' });

export const formatLastSeen = (
  date: string | null,
  now = new Date()
): string => {
  if (!date) return 'nie aktiv';
  const minutes = Math.round(
    (now.getTime() - new Date(date).getTime()) / 60000
  );
  if (minutes < 5) return 'gerade aktiv';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (minutes < 24 * 60) {
    return relative.format(-Math.round(minutes / 60), 'hour');
  }
  const days = Math.round(minutes / (24 * 60));
  return days <= 30 ? relative.format(-days, 'day') : formatDate(date);
};

export const seasonSkinName = (season: unknown, tier: unknown): string =>
  `Season ${getRomanTimeString(Number(season))}, ${getRank(Number(tier))?.name ?? `Stufe ${tier}`}`;

const ACTIONS: Record<string, string> = {
  ranking_transfer: 'Zeit übertragen',
  steam_unlink: 'Plattform getrennt',
  ranking_ignore_role: 'Aus der Rangliste ausgeschlossen',
  ranking_exclude: 'Aus der Rangliste ausgeschlossen',
  ranking_include: 'Wieder in die Rangliste aufgenommen',
  ttt_season_skin_grant: 'Skin vergeben',
  ranking_time_update: 'Zeit korrigiert',
  user_join_date_update: 'Beitrittsdatum geändert',
  special_achievement_grant: 'Errungenschaft vergeben',
  special_achievement_revoke: 'Errungenschaft entfernt',
  community_set_game: 'Community Server gewechselt',
  community_new_world: 'Community Server mit neuer Welt gestartet',
  community_power_on: 'Community Server eingeschaltet',
  community_power_off: 'Community Server ausgeschaltet',
  community_restart: 'Community Server neu gestartet',
  community_settings: 'Spieleinstellungen geändert',
  community_settings_refused: 'Spiel startet nicht mit neuen Einstellungen',
  ttt_restart: 'TTT Server neu gestartet',
  ttt_start: 'TTT Server gestartet',
  ttt_stop: 'TTT Server gestoppt',
  community_vote_start: 'Abstimmung gestartet',
  community_vote_finish: 'Abstimmung ausgezählt',
  community_vote_cancel: 'Abstimmung abgebrochen',
  minecraft_block: 'Minecraft Account gesperrt',
  minecraft_unblock: 'Minecraft Account entsperrt',
  minecraft_remove: 'Minecraft Account entfernt',
};

type Times = { total_time: number; season_time: number };

const describeChange = ({
  action,
  target_identifiers: target,
  summary,
  target_name,
}: AuditEntry): string => {
  switch (action) {
    case 'ranking_time_update': {
      const before = summary.old_time as Times | undefined;
      const after = summary.new_time as Times | undefined;
      if (!before || !after) return platformName(target.platform);
      const parts = (
        [
          ['gesamt', 'total_time'],
          ['Season', 'season_time'],
        ] as const
      )
        .filter(([, key]) => before[key] !== after[key])
        .map(
          ([label, key]) =>
            `${label} ${formatTime(before[key])} → ${formatTime(after[key])}`
        );
      return `${platformName(target.platform)}: ${parts.join(', ') || 'unverändert'}`;
    }
    case 'user_join_date_update':
      return summary.new_created_at
        ? `${formatDate(summary.old_created_at as string | null)} → ${formatDate(summary.new_created_at as string)}`
        : '';
    case 'ranking_transfer':
      return `${((target.platforms as string[]) ?? []).map(platformName).join(' und ')} an ${target_name ?? `#${target.target_user_id}`}`;
    case 'ttt_season_skin_grant':
      return seasonSkinName(target.season, target.tier);
    case 'special_achievement_grant':
    case 'special_achievement_revoke':
      return String(summary.achievement_name ?? '');
    case 'community_new_world':
      return String(summary.after ?? '');
    case 'community_settings': {
      const changes = Object.entries(
        (summary.changes ?? {}) as Record<string, [SettingValue, SettingValue]>
      ).map(
        ([label, [before, after]]) =>
          `${label} ${plainValue(before)} → ${plainValue(after)}`
      );
      return [
        `${target.name ?? target.game}: ${changes.join(', ') || 'nichts geändert'}`,
        ...(summary.restart ? ['neu gestartet'] : []),
      ].join(', ');
    }
    case 'community_restart':
    case 'community_settings_refused':
      return String(target.name ?? '');
    case 'community_set_game':
      return summary.after
        ? `${summary.before ?? 'nichts'} → ${summary.after}`
        : '';
    case 'minecraft_block':
    case 'minecraft_unblock':
    case 'minecraft_remove':
      return String(summary.minecraft_name ?? '');
    case 'steam_unlink':
    case 'ranking_ignore_role':
      return platformName(target.platform);
    case 'ranking_exclude':
    case 'ranking_include': {
      const failed = (summary.failed_platforms as string[]) ?? [];
      return failed.length
        ? `Rolle auf ${failed.map(platformName).join(' und ')} nicht geändert`
        : '';
    }
    default:
      return '';
  }
};

export interface AuditText {
  title: string;
  change: string;
  reason: string;
  error: string;
}

export const describeEntry = (entry: AuditEntry): AuditText => {
  const { summary } = entry;
  const response = (summary.response ?? summary.command_response) as
    { error?: string } | undefined;
  return {
    title: ACTIONS[entry.action] ?? entry.action,
    change: describeChange(entry),
    reason: String(summary.reason ?? ''),
    error:
      entry.result_status === 'success'
        ? ''
        : errorText(summary.error ?? response?.error),
  };
};

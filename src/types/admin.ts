export type Platform = 'teamspeak' | 'discord';

export interface PlayerSummary {
  id: number;
  steam_id: string | null;
  discord_id: string | null;
  teamspeak_id: string | null;
  name: string;
  level: number;
  division: number;
  ranking_disabled: boolean;
  total_time: number;
  last_seen: string | null;
}

export interface PlatformTime {
  total_time: number;
  monthly_time: number;
  season_time: number;
  last_update: string | null;
}

export interface LoginStreak {
  logins: number;
  current_streak: number;
  longest_streak: number;
}

export interface PlayerDetail {
  id: number;
  /** Part of the team, so moderators cannot change it */
  protected?: boolean;
  steam_id: string | null;
  discord_id: string | null;
  teamspeak_id: string | null;
  name: string;
  level: number;
  division: number;
  channels: Record<Platform, string | null>;
  moveable: Record<Platform, boolean>;
  created_at: string | null;
  ranking: {
    disabled: boolean;
    disabled_at: string | null;
    disabled_reason: string | null;
  };
  platform_time: Record<Platform, PlatformTime | null>;
  login_streaks: Partial<Record<Platform, LoginStreak>>;
  special_achievements: {
    platform: Platform;
    achievement_type: number;
    name: string;
  }[];
  season_skins?: { season: number; tier: number }[];
}

export interface AuditEntry {
  id: number;
  admin_steam_id: string;
  admin_name?: string | null;
  player_id?: number | null;
  player_name?: string | null;
  target_name?: string | null;
  action: string;
  target_identifiers: Record<string, unknown>;
  summary: Record<string, unknown>;
  result_status: string;
  created_at: string | null;
}

export interface SpecialAchievement {
  achievement_type: number;
  name: string;
  description: string;
}

export interface TttStatus {
  status?: string;
  name?: string;
  current_map?: string;
  players?: { current?: number; max?: number };
}

export type PlayerAction =
  | 'time'
  | 'joinDate'
  | 'transfer'
  | 'skin'
  | 'achievement'
  | 'unlink'
  | 'exclude'
  | 'include';

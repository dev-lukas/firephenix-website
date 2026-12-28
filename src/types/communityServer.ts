export interface GameOption {
  id: string;
  name: string;
  description: string | null;
}

export interface CommunityGame {
  id: string;
  display_name: string;
  group: string | null;
  description: string | null;
  players: number;
  join: string | null;
  access: string | null;
}

export interface MinecraftAccount {
  uuid: string;
  name: string;
  skin: string | null;
  confirmed?: boolean;
  code_sent?: boolean;
  blocked?: boolean;
}

export interface GameVote {
  id: number;
  group: GameOption | null;
  ends_at: string;
  voters: number;
  min_voters: number | null;
  options: (GameOption & { votes: number })[];
  /** On a draw: the running game that would stay, or null if chance would decide */
  draw: { stays: string | null } | null;
  /** Whether to go on in the saved world, asked if one of the options has one */
  world: { keep: number; new: number; games: string[] } | null;
}

export interface CommunityServer {
  server: {
    status: 'online' | 'starting' | 'offline' | 'sleeping';
    game: CommunityGame | null;
    next_game: string | null;
    players: number;
    address: string;
    /** Set when it goes off soon because nobody plays */
    sleeps_from: string | null;
  };
  options: GameOption[];
  vote: GameVote | null;
  vote_level: number;
  requests: { count: number; needed: number; possible_from: string | null };
  me: {
    authenticated: boolean;
    member: boolean;
    can_vote: boolean;
    ballot?: string[];
    requested?: boolean;
    minecraft?: MinecraftAccount | null;
    join_password?: string | null;
  };
}

/** waiting: counts from the next start. failed: the game did not start with it */
export type SettingsStatus = 'default' | 'waiting' | 'active' | 'failed';

export type SettingValue = string | number | boolean;

export interface GameSetting {
  name: string;
  label: string;
  hint: string | null;
  unit: string | null;
  type: 'switch' | 'number' | 'choice' | 'text';
  new_world: boolean;
  /** Only admins may change it, and this is a moderator */
  locked?: boolean;
  default: SettingValue;
  value: SettingValue;
  choices?: { value: SettingValue; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  max_length?: number;
}

export interface GameSettings {
  id: string;
  name: string;
  status: SettingsStatus;
  running: boolean;
  /** The last change was saved together with a restart */
  restarting: boolean;
  players: number;
  groups: { title: string; fields: GameSetting[] }[];
}

export interface AdminCommunityServer extends CommunityServer {
  reported_at: string | null;
  desired_game: string | null;
  games: {
    id: string;
    name: string;
    has_world: boolean;
    has_settings: boolean;
    changed_settings: number;
    settings_status: SettingsStatus;
    /** An ordered restart that is under way or did not bring the game back */
    restart: 'running' | 'failed' | null;
  }[];
  minecraft_accounts: {
    steam_id: string;
    name: string;
    confirmed: boolean;
    blocked: boolean;
    /** Part of the team, so moderators cannot change it */
    protected?: boolean;
    created_at: string;
    user_id: number | null;
    user_name: string | null;
  }[];
}

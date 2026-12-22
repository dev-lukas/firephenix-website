export interface Community {
  /** Weekday (0 = Monday) to minutes per time of day */
  heatmap: Record<string, Record<string, number>>;
  days: { date: string; hours: number }[];
  typical_day: Record<string, number>;
  peak: { date: string; users: number } | null;
  active: { week: number; month: number; season: number };
  new_players: { year: number; count: number }[];
  ttt: {
    players: number;
    rounds_played: number;
    kills: number;
    innocent_wins: number;
    detective_wins: number;
    traitor_wins: number;
  };
}

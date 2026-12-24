import type { UserProfile } from '../types/user';

import s1Silver from '../assets/images/games/ttt_rewards/season-1/silver.webp';
import s1Gold from '../assets/images/games/ttt_rewards/season-1/gold.webp';
import s1Platinum from '../assets/images/games/ttt_rewards/season-1/platinum.webp';
import s1Diamond from '../assets/images/games/ttt_rewards/season-1/diamond.webp';
import s1Phoenix from '../assets/images/games/ttt_rewards/season-1/phoenix.webp';
import s1Banner from '../assets/images/games/ttt_rewards/season-1/banner.webp';
import s2Silver from '../assets/images/games/ttt_rewards/season-2/silver.webp';
import s2Gold from '../assets/images/games/ttt_rewards/season-2/gold.webp';
import s2Platinum from '../assets/images/games/ttt_rewards/season-2/platinum.webp';
import s2Diamond from '../assets/images/games/ttt_rewards/season-2/diamond.webp';
import s2Phoenix from '../assets/images/games/ttt_rewards/season-2/phoenix.webp';
import s2Banner from '../assets/images/games/ttt_rewards/season-2/banner.webp';
import bronze from '../assets/images/ranks/bronze.webp';
import silver from '../assets/images/ranks/silver.webp';
import gold from '../assets/images/ranks/gold.webp';
import platinum from '../assets/images/ranks/platinum.webp';
import diamond from '../assets/images/ranks/diamond.webp';
import phoenix from '../assets/images/ranks/phoenix.webp';

export type SkinTier = 2 | 3 | 4 | 5 | 6;

export interface Rank {
  id: number;
  name: string;
  image: string;
  color: string;
}

export const RANKS: Rank[] = [
  { id: 1, name: 'Bronze', image: bronze, color: '#cd7f32' },
  { id: 2, name: 'Silber', image: silver, color: '#c0c0c0' },
  { id: 3, name: 'Gold', image: gold, color: '#ffd700' },
  { id: 4, name: 'Platin', image: platinum, color: '#8fc7d6' },
  { id: 5, name: 'Diamant', image: diamond, color: '#8b5cf6' },
  { id: 6, name: 'Phönix', image: phoenix, color: '#ff4500' },
];

export const getRank = (division: number): Rank | undefined =>
  RANKS.find((rank) => rank.id === division);

/**
 * owned:     already claimed
 * claimable: awarded at season end, can be claimed now
 * secured:   rank reached in the running season, awarded when it ends
 * locked:    rank not reached yet, season still running
 * missed:    season is over and the rank was not reached
 */
export type SkinState = 'owned' | 'claimable' | 'secured' | 'locked' | 'missed';

export interface Skin {
  key: string;
  season: number;
  tier: SkinTier;
  name: string;
  image: string;
  rank: Rank;
}

export interface SeasonCollection {
  season: number;
  title: string;
  banner: string;
  skins: Skin[];
}

const TIERS: SkinTier[] = [2, 3, 4, 5, 6];

const buildSeason = (
  season: number,
  title: string,
  banner: string,
  images: string[]
): SeasonCollection => ({
  season,
  title,
  banner,
  skins: TIERS.map((tier, index) => {
    const rank = RANKS[tier - 1];
    return {
      key: `${season}-${tier}`,
      season,
      tier,
      name: `${rank.name} Rüstung`,
      image: images[index],
      rank,
    };
  }),
});

// Newest season first
export const SEASONS: SeasonCollection[] = [
  buildSeason(2, 'Season II', s2Banner, [
    s2Silver,
    s2Gold,
    s2Platinum,
    s2Diamond,
    s2Phoenix,
  ]),
  buildSeason(1, 'Season I', s1Banner, [
    s1Silver,
    s1Gold,
    s1Platinum,
    s1Diamond,
    s1Phoenix,
  ]),
];

// Seasons end on June 1st, season 1 ended in 2026 (same rule as the backend)
const SEASON_ONE_END_YEAR = 2026;
const SEASON_RESET_MONTH = 5;

export const getSeasonEnd = (now = new Date()): Date => {
  const reset = new Date(now.getFullYear(), SEASON_RESET_MONTH, 1);
  return now < reset
    ? reset
    : new Date(now.getFullYear() + 1, SEASON_RESET_MONTH, 1);
};

export const getCurrentSeason = (now = new Date()): number =>
  Math.max(1, getSeasonEnd(now).getFullYear() - SEASON_ONE_END_YEAR + 1);

export const getSkinState = (
  skin: Pick<Skin, 'season' | 'tier'>,
  user: UserProfile | null,
  now = new Date()
): SkinState => {
  const unlocked =
    user?.season_skins_unlocked?.[skin.season] ??
    (skin.season === 1 ? user?.season_one_skins_unlocked : undefined);
  if (unlocked?.[skin.tier]) return 'owned';

  const awarded =
    user?.best_division_by_season?.[skin.season] ??
    (skin.season === 1 ? user?.best_division_achieved : 0) ??
    0;
  if (awarded >= skin.tier) return 'claimable';

  if (skin.season < getCurrentSeason(now)) return 'missed';
  return (user?.division ?? 0) >= skin.tier ? 'secured' : 'locked';
};

export const countClaimable = (user: UserProfile | null): number =>
  SEASONS.flatMap((season) => season.skins).filter(
    (skin) => getSkinState(skin, user) === 'claimable'
  ).length;

export const getBestDivision = (user: UserProfile | null): number =>
  Math.max(
    0,
    user?.best_division_achieved ?? 0,
    ...Object.values(user?.best_division_by_season ?? {})
  );

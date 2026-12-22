import { getRomanTimeString } from './romanTimeString';

export const formatLevel = (level: number): string =>
  level > 20 ? `Prestige ${getRomanTimeString(level - 20)}` : `Level ${level}`;

export const formatTime = (minutes: number): string =>
  `${Math.floor(minutes / 60).toLocaleString('de-DE')} Std ${minutes % 60} Min`;

export const getLevelImage = (level: number): string =>
  new URL(`../assets/images/level/${level}.webp`, import.meta.url).href;

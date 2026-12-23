import { errorText } from './admin';
import { useAuthStore } from './auth';
import type { CommunityServer } from '../types/communityServer';

/** Like fetch, but returns the data or throws an error with a readable German text. */
export async function requestJson<T>(
  url: string,
  method: 'GET' | 'PUT' | 'POST' | 'DELETE' = 'GET',
  body?: Record<string, unknown>
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      credentials: 'same-origin',
      ...(method !== 'GET' && {
        headers: {
          'Content-Type': 'application/json',
          ...useAuthStore().csrfHeaders(),
        },
        body: JSON.stringify(body ?? {}),
      }),
    });
  } catch {
    throw new Error('Netzwerkfehler. Bitte prüfe deine Internetverbindung.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(errorText(data?.error));
  return data as T;
}

const BASE = '/api/gameservers/community';

export const fetchCommunityServer = () => requestJson<CommunityServer>(BASE);

export const castVote = (voteId: number, options: string[]) =>
  requestJson<CommunityServer>(`${BASE}/vote`, 'PUT', {
    vote_id: voteId,
    options,
  });

export const requestVote = (wanted: boolean) =>
  requestJson<CommunityServer>(`${BASE}/request`, wanted ? 'PUT' : 'DELETE');

// A picture named like the recipe or group (minecraft.webp) is used on its own
const covers = import.meta.glob<string>(
  '../assets/images/games/community/*.webp',
  { eager: true, import: 'default' }
);

export const coverFor = (...ids: (string | null | undefined)[]) => {
  for (const id of ids) {
    const cover = id && covers[`../assets/images/games/community/${id}.webp`];
    if (cover) return cover;
  }
  return undefined;
};

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const formatRemaining = (end: string, now = new Date()): string => {
  const minutes = Math.ceil((new Date(end).getTime() - now.getTime()) / 60000);
  if (minutes <= 0) return 'endet jetzt';
  if (minutes < 60) return `noch ${plural(minutes, 'Minute', 'Minuten')}`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `noch ${plural(hours, 'Stunde', 'Stunden')}`;
  return `noch ${plural(Math.round(hours / 24), 'Tag', 'Tage')}`;
};

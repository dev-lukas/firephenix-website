import { useAuthStore } from './auth';

// The API answers in English, the site is German
const MESSAGES: Record<string, string> = {
  'You must be online on the TTT server to claim this reward':
    'Du bist gerade nicht auf dem TTT Server. Verbinde dich und versuche es erneut.',
  'TTT Pointshop inventory is still loading, try again in a moment':
    'Dein Inventar auf dem TTT Server lädt noch. Versuche es gleich noch einmal.',
  'This skin has already been unlocked': 'Diesen Skin besitzt du bereits.',
  'This account has not reached the needed tier':
    'Du hast den nötigen Rang in dieser Season nicht erreicht.',
  'User not connected':
    'Dieser Account ist gerade nicht online. Melde dich an und versuche es erneut.',
  'This account is already linked to another Steam profile':
    'Dieser Account ist bereits mit einem anderen Steam-Profil verbunden.',
  'Invalid or expired code': 'Der Code ist falsch oder abgelaufen.',
  'Too many invalid attempts. Please request a new code.':
    'Zu viele Fehlversuche. Bitte fordere einen neuen Code an.',
};

export type ApiResult = { ok: true } | { ok: false; message: string };

export async function sendProfileRequest(
  path: string,
  body: Record<string, unknown>,
  fallback: string,
  method: 'POST' | 'DELETE' = 'POST'
): Promise<ApiResult> {
  try {
    const response = await fetch(`/api/user/profile/${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...useAuthStore().csrfHeaders(),
      },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };

    const error = (await response.json().catch(() => null))?.error;
    if (typeof error === 'string' && MESSAGES[error]) {
      return { ok: false, message: MESSAGES[error] };
    }
    if (response.status === 429) {
      return {
        ok: false,
        message: 'Zu viele Versuche. Bitte warte eine Minute.',
      };
    }
    if (typeof error === 'string' && error.startsWith('TTT server')) {
      return {
        ok: false,
        message:
          'Der TTT Server antwortet gerade nicht. Bitte versuche es später erneut.',
      };
    }
    return { ok: false, message: fallback };
  } catch {
    return {
      ok: false,
      message: 'Netzwerkfehler. Bitte prüfe deine Internetverbindung.',
    };
  }
}

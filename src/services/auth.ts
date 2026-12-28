import { defineStore } from 'pinia';

interface AuthState {
  steamId: string | null;
  csrfToken: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isModerator: boolean;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    steamId: null,
    csrfToken: null,
    isAuthenticated: false,
    isAdmin: false,
    isModerator: false,
  }),
  getters: {
    /** May open the admin area; the server decides what works there */
    isTeam: (state) => state.isAdmin || state.isModerator,
  },
  actions: {
    async checkAuth() {
      const response = await fetch('/api/auth/check', {
        credentials: 'same-origin',
      });
      const data = await response.json();
      this.isAuthenticated = data.authenticated;
      this.steamId = data.steam_id;
      this.csrfToken = data.csrf_token;
      this.isAdmin = Boolean(data.is_admin);
      this.isModerator = Boolean(data.is_moderator);
      return this.isAuthenticated;
    },
    csrfHeaders(): Record<string, string> {
      return this.csrfToken ? { 'X-CSRF-Token': this.csrfToken } : {};
    },
  },
});

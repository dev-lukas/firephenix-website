import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import AdminCommunityServer from '../../src/components/profile/admin/AdminCommunityServer.vue';
import AdminPlayerDetails from '../../src/components/profile/admin/AdminPlayerDetails.vue';
import AdminServer from '../../src/components/profile/admin/AdminServer.vue';
import { useAuthStore } from '../../src/services/auth';
import type { PlayerDetail } from '../../src/types/admin';

const player = (values: Partial<PlayerDetail> = {}): PlayerDetail => ({
  id: 7,
  steam_id: '76561198000000009',
  discord_id: null,
  teamspeak_id: 'uid',
  name: 'Erik',
  level: 5,
  division: 1,
  channels: { discord: null, teamspeak: null },
  moveable: { discord: true, teamspeak: true },
  created_at: '2020-01-01T00:00:00',
  ranking: { disabled: false, disabled_at: null, disabled_reason: null },
  platform_time: { discord: null, teamspeak: null },
  login_streaks: {},
  special_achievements: [],
  ...values,
});

const community = {
  server: { status: 'online', game: { id: 'terraria' }, players: 0 },
  reported_at: null,
  desired_game: 'terraria',
  vote: null,
  options: [{ id: 'a' }, { id: 'b' }],
  requests: { count: 0, needed: 3 },
  games: [
    { id: 'terraria', name: 'Terraria', has_world: true, has_settings: true },
    { id: 'valheim', name: 'Valheim', has_world: false, has_settings: true },
  ],
  minecraft_accounts: [
    { steam_id: '1', name: 'Chef', confirmed: true, protected: true },
    { steam_id: '2', name: 'Gast', confirmed: true, protected: false },
  ],
};

describe('admin area for moderators', () => {
  const as = (role: 'isAdmin' | 'isModerator') =>
    useAuthStore().$patch({ [role]: true });
  const buttons = async (component: object, props = {}) => {
    const wrapper = mount(component, {
      props,
      global: { stubs: { 'font-awesome-icon': true, AdminLog: true } },
    });
    await flushPromises();
    const result = wrapper.findAll('button').map((item) => ({
      text: item.text(),
      disabled: item.attributes('disabled') !== undefined,
    }));
    wrapper.unmount();
    return result;
  };
  const texts = async (component: object, props = {}) =>
    (await buttons(component, props)).map(({ text }) => text).join('|');

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => ({
        ok: true,
        json: async () =>
          url.includes('ttt') ? { status: 'online' } : community,
      }))
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('offers only the restart of the TTT server', async () => {
    as('isModerator');
    expect(await buttons(AdminServer)).toHaveLength(1);
    expect(await texts(AdminServer)).toContain('Neu starten');
    as('isAdmin');
    expect(await buttons(AdminServer)).toHaveLength(3);
  });

  it('hides what only admins may do with a player', async () => {
    as('isModerator');
    const shown = await texts(AdminPlayerDetails, { player: player() });
    expect(shown).toContain('Zeit korrigieren');
    expect(shown).toContain('Errungenschaften');
    expect(shown).toContain('Ausschließen');
    expect(shown).not.toMatch(/übertragen|Skin|trennen/);
    as('isAdmin');
    expect(await texts(AdminPlayerDetails, { player: player() })).toMatch(
      /übertragen.*Skin.*trennen/s
    );
  });

  it('blocks changes to accounts of the team', async () => {
    as('isModerator');
    const shown = await buttons(AdminPlayerDetails, {
      player: player({ protected: true }),
    });
    const actions = shown.filter(({ text }) => text.includes('vom Team'));
    expect(actions).toHaveLength(4);
    expect(actions.every(({ disabled }) => disabled)).toBe(true);
  });

  it('leaves the control of the community server to admins', async () => {
    as('isModerator');
    expect(await texts(AdminCommunityServer)).toBe(
      'Neu starten|Einstellungen|Einstellungen|Sperren|Entfernen'
    );
    as('isAdmin');
    expect(await texts(AdminCommunityServer)).toMatch(
      /Neu starten.*Ausschalten.*Neue Welt.*Wechseln.*Abstimmung starten/
    );
  });
});

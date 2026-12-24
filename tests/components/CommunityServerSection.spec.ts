import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CommunityServerSection from '../../src/components/gameserver/CommunityServerSection.vue';
import type { CommunityServer } from '../../src/types/communityServer';

const options = [
  { id: 'minecraft', name: 'Minecraft', description: 'Bauen' },
  { id: 'terraria', name: 'Terraria', description: 'Graben' },
];
const vote = (ballot: string[] = []) => ({
  id: 7,
  group: null,
  ends_at: '2026-12-26T12:00:00Z',
  voters: 2,
  min_voters: 3,
  draw: null,
  world: null,
  options: options.map((option) => ({
    ...option,
    votes: ballot.includes(option.id) ? 2 : 1,
  })),
});
const state = (changes: Partial<CommunityServer> = {}): CommunityServer => ({
  server: {
    status: 'online',
    game: {
      id: 'minecraft-vanilla',
      display_name: 'Minecraft Vanilla',
      group: 'minecraft',
      description: 'Ohne Mods',
      players: 20,
      join: 'Starten',
      access: 'whitelist',
    },
    next_game: null,
    players: 3,
    address: 'play.firephenix.de',
    sleeps_from: null,
  },
  options,
  vote: null,
  vote_level: 6,
  requests: { count: 1, needed: 4, possible_from: null },
  me: {
    authenticated: true,
    member: true,
    can_vote: true,
    ballot: [],
    requested: false,
    minecraft: null,
  },
  ...changes,
});

let answers: Record<string, { status?: number; body: unknown }>;
let calls: { url: string; method: string; body: unknown }[];

const show = async () => {
  const wrapper = mount(CommunityServerSection, {
    global: {
      stubs: { 'font-awesome-icon': true, RouterLink: RouterLinkStub },
    },
  });
  await flushPromises();
  return wrapper;
};

describe('CommunityServerSection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-23T12:00:00Z'));
    setActivePinia(createPinia());
    calls = [];
    answers = {
      '/api/gameservers/community': { body: state() },
      '/api/auth/check': { body: { authenticated: true, csrf_token: 'token' } },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        calls.push({
          url,
          method: init.method ?? 'GET',
          body: init.body ? JSON.parse(init.body as string) : undefined,
        });
        const { status = 200, body } = answers[url];
        return { ok: status < 400, status, json: async () => body };
      })
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the running game and leads members to the Minecraft link', async () => {
    const wrapper = await show();
    expect(wrapper.find('.hero').text()).toContain('Minecraft Vanilla');
    expect(wrapper.find('.pill').text()).toBe('3 von 20 online');
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe(
      '/profile#settings'
    );
    expect(wrapper.find('.running').text()).toBe('Läuft gerade');
  });

  it.each([
    [false, 'Code eingeben'],
    [true, undefined],
  ])('Minecraft name confirmed: %s', async (confirmed, label) => {
    const anna = { uuid: 'u', name: 'Anna', skin: null, confirmed };
    answers['/api/gameservers/community'].body = state({
      me: { ...state().me, minecraft: anna },
    });
    const wrapper = await show();
    expect(wrapper.find('.access').text()).toContain('Anna');
    expect(wrapper.find('.access').findComponent(RouterLinkStub).exists()).toBe(
      !confirmed
    );
    if (label) expect(wrapper.find('.access').text()).toContain(label);
  });

  it('sends visitors to the login and lets them only look', async () => {
    answers['/api/gameservers/community'].body = state({
      vote: vote(),
      me: { authenticated: false, member: false, can_vote: false },
    });
    const wrapper = await show();
    expect(wrapper.find('.blocker').text()).toContain('angemeldet');
    expect(wrapper.findAll('button.game')).toHaveLength(0);
    expect(wrapper.findAll('.game')).toHaveLength(2);
  });

  it('tells newcomers from which level they can vote', async () => {
    answers['/api/gameservers/community'].body = state({
      vote: vote(),
      me: { authenticated: true, member: true, can_vote: false },
    });
    const wrapper = await show();
    expect(wrapper.find('.blocker').text()).toContain('ab Level 6');
    expect(wrapper.findAll('button.game')).toHaveLength(0);
  });

  it('sends quick clicks as one ballot', async () => {
    answers['/api/gameservers/community'].body = state({ vote: vote() });
    answers['/api/gameservers/community/vote'] = {
      body: state({
        vote: vote(['minecraft']),
        me: {
          authenticated: true,
          member: true,
          can_vote: true,
          ballot: ['minecraft'],
        },
      }),
    };
    const wrapper = await show();
    const [minecraft, terraria] = wrapper.findAll('button.game');
    await minecraft.trigger('click');
    await terraria.trigger('click');
    await terraria.trigger('click');
    expect(minecraft.attributes('aria-pressed')).toBe('true');
    vi.advanceTimersByTime(500);
    await flushPromises();
    expect(calls.filter((call) => call.method === 'PUT')).toEqual([
      {
        url: '/api/gameservers/community/vote',
        method: 'PUT',
        body: { vote_id: 7, options: ['minecraft'] },
      },
    ]);
    expect(wrapper.find('.game').text()).toContain('2 Stimmen');
  });

  it('takes a choice back that could not be saved', async () => {
    answers['/api/gameservers/community'].body = state({ vote: vote() });
    answers['/api/gameservers/community/vote'] = {
      status: 409,
      body: { error: 'Diese Abstimmung ist schon vorbei.' },
    };
    const wrapper = await show();
    await wrapper.find('button.game').trigger('click');
    vi.advanceTimersByTime(500);
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toBe(
      'Diese Abstimmung ist schon vorbei.'
    );
    expect(wrapper.find('button.game').attributes('aria-pressed')).toBe(
      'false'
    );
  });

  it('asks for a new vote', async () => {
    answers['/api/gameservers/community/request'] = {
      body: state({
        requests: { count: 2, needed: 4, possible_from: null },
        me: {
          authenticated: true,
          member: true,
          can_vote: true,
          requested: true,
        },
      }),
    };
    const wrapper = await show();
    await wrapper.find('.request button').trigger('click');
    await flushPromises();
    expect(wrapper.find('.request').text()).toContain('2 von 4');
    expect(wrapper.find('.request button').text()).toBe('Wunsch zurücknehmen');
  });

  const sleeping = {
    status: 'sleeping' as const,
    game: null,
    next_game: null,
    players: 0,
    address: 'play.firephenix.de',
    sleeps_from: null,
  };

  it('invites to vote while the server sleeps', async () => {
    answers['/api/gameservers/community'].body = state({ server: sleeping });
    const wrapper = await show();
    expect(wrapper.find('.panel').text()).toContain('Der Server schläft');
    expect(wrapper.find('.panel').text()).toContain('Es fehlen noch 3 Leute');
    expect(wrapper.find('.copy').exists()).toBe(false);
    expect(wrapper.find('.request').text()).toContain('wollen abstimmen');
    expect(wrapper.find('.running').exists()).toBe(false);

    answers['/api/gameservers/community'].body = state({
      server: sleeping,
      vote: vote(),
    });
    const voting = await show();
    expect(voting.find('.panel').text()).toContain('startet nach der');
    expect(voting.find('.vote h2').text()).toBe('Was wollen wir spielen?');
  });

  it('tells how long the chosen game stays', async () => {
    answers['/api/gameservers/community'].body = state({
      requests: { count: 1, needed: 4, possible_from: '2027-01-22T12:00:00Z' },
    });
    const wrapper = await show();
    expect(wrapper.find('.vote-header').text()).toContain(
      'bleibt mindestens bis zum 22. Januar'
    );
  });

  it('warns before the server goes off', async () => {
    answers['/api/gameservers/community'].body = state({
      server: { ...state().server, sleeps_from: '2026-12-25T12:00:00Z' },
    });
    const wrapper = await show();
    expect(wrapper.find('.panel-note').text()).toBe(
      'Schaltet sich in 2 Tagen ab, wenn niemand spielt.'
    );
  });

  const world = { keep: 1, new: 2, games: ['minecraft'] };

  it('asks only about the world of a game without variants', async () => {
    answers['/api/gameservers/community'].body = state({
      vote: {
        ...vote(),
        group: { id: 'minecraft', name: 'Terraria', description: null },
        options: vote().options.slice(0, 1),
        world,
      },
    });
    answers['/api/gameservers/community/vote'] = {
      body: answers['/api/gameservers/community'].body,
    };
    const wrapper = await show();
    expect(wrapper.find('.vote h2').text()).toContain('Alte oder neue Welt?');
    const [keep, fresh] = wrapper.findAll('button.game');
    expect(wrapper.findAll('button.game')).toHaveLength(2);
    expect(fresh.text()).toContain('2 Stimmen');
    await keep.trigger('click');
    await fresh.trigger('click');
    vi.advanceTimersByTime(500);
    await flushPromises();
    expect(calls.find((call) => call.method === 'PUT')?.body).toEqual({
      vote_id: 7,
      options: ['world:new'],
    });
  });

  it.each([
    [null, 'entscheidet das Los'],
    ['Terraria', 'spielen wir Terraria weiter'],
  ])('explains a draw, staying: %s', async (stays, text) => {
    answers['/api/gameservers/community'].body = state({
      vote: { ...vote(), draw: { stays } },
    });
    const wrapper = await show();
    expect(wrapper.find('.draw').text()).toContain(text);
  });

  it('asks about variant and world together', async () => {
    answers['/api/gameservers/community'].body = state({
      vote: { ...vote(), group: options[0], world },
    });
    const wrapper = await show();
    expect(wrapper.find('.vote h2').text()).toContain('Welche Variante?');
    expect(wrapper.findAll('button.game')).toHaveLength(4);
    expect(wrapper.find('.question-text').text()).toContain(
      'gewinnt: Minecraft.'
    );
    const buttons = wrapper.findAll('button.game');
    await buttons[0].trigger('click');
    await buttons[3].trigger('click');
    expect(buttons[0].attributes('aria-pressed')).toBe('true');
  });

  it('copes with a server that never reported', async () => {
    answers['/api/gameservers/community'].body = state({
      server: {
        status: 'offline',
        game: null,
        next_game: null,
        players: 0,
        address: 'play.firephenix.de',
        sleeps_from: null,
      },
      options: [],
    });
    const wrapper = await show();
    expect(wrapper.find('.panel').text()).toBe('Offline');
    expect(wrapper.find('.request').exists()).toBe(false);
  });
});

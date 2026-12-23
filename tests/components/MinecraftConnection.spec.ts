import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MinecraftConnection from '../../src/components/profile/MinecraftConnection.vue';
import type { MinecraftAccount } from '../../src/types/communityServer';

const URL = '/api/user/profile/minecraft';
const anna: MinecraftAccount = { uuid: 'u', name: 'Anna', skin: null };

// A small stand-in for the backend
let account: MinecraftAccount | null;
let ready: boolean;
let calls: string[];
const respond = (request: string, body: Record<string, string>) => {
  const answer = () => ({ account, server: { address: 'play.test', ready } });
  switch (request) {
    case `GET ${URL}`:
      return [200, answer()];
    case `GET ${URL}/lookup?name=anna`:
      return [200, { account: anna }];
    case `PUT ${URL}`:
      account = { ...anna, confirmed: false, code_sent: false };
      return [200, answer()];
    case `POST ${URL}/confirm`:
      if (body.code !== '123456') return [400, { error: 'Falsch.' }];
      account = { ...account!, confirmed: true };
      return [200, answer()];
    case `DELETE ${URL}`:
      account = null;
      return [200, answer()];
    default:
      return [404, { error: 'Diesen Namen gibt es nicht.' }];
  }
};

const show = async (member = true) => {
  const wrapper = mount(MinecraftConnection, {
    props: { member },
    global: { stubs: { 'font-awesome-icon': true } },
  });
  await flushPromises();
  return wrapper;
};
type Wrapper = Awaited<ReturnType<typeof show>>;

const submit = async (wrapper: Wrapper, value: string) => {
  await wrapper.find('input').setValue(value);
  await wrapper.find('form').trigger('submit');
  await flushPromises();
};

describe('MinecraftConnection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    account = null;
    ready = true;
    calls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        const request = `${init.method ?? 'GET'} ${url}`;
        const body = init.body ? JSON.parse(init.body as string) : {};
        calls.push(request);
        const [status, data] = respond(request, body);
        return {
          ok: (status as number) < 400,
          status,
          json: async () => data,
        };
      })
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('goes from the name to the code to the link', async () => {
    const wrapper = await show();
    await wrapper.find('.row-control button').trigger('click');
    await submit(wrapper, ' anna ');
    expect(wrapper.find('.found').text()).toContain('Anna');
    await wrapper.find('.found button').trigger('click');
    await flushPromises();
    expect(wrapper.find('.row-control').text()).toBe('Noch nicht bestätigt');
    expect(wrapper.find('form').text()).toContain('play.test');

    account = { ...account!, code_sent: true };
    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(wrapper.find('form').text()).toContain('Dein Code steht im Chat');

    await submit(wrapper, '000000');
    expect(wrapper.find('[role="alert"]').text()).toBe('Falsch.');
    await submit(wrapper, '123456');
    expect(wrapper.find('.connected').text()).toBe('Anna');

    const before = calls.length;
    vi.advanceTimersByTime(30000);
    expect(calls).toHaveLength(before);
  });

  it('can go back to another name', async () => {
    account = { ...anna, confirmed: false };
    const wrapper = await show();
    await wrapper.find('.text-button').trigger('click');
    await flushPromises();
    expect(wrapper.find('#minecraft-name').exists()).toBe(true);
    expect(wrapper.find('.row-details').classes()).toContain('open');
  });

  it('says when no code can arrive', async () => {
    account = { ...anna, confirmed: false };
    ready = false;
    const wrapper = await show();
    expect(wrapper.find('form').text()).toContain(
      'Gerade läuft kein Minecraft'
    );
  });

  it('shows why a name does not work', async () => {
    const wrapper = await show();
    await wrapper.find('.row-control button').trigger('click');
    await submit(wrapper, 'nobody');
    expect(wrapper.find('[role="alert"]').text()).toBe(
      'Diesen Namen gibt es nicht.'
    );
  });

  it('needs Discord or TeamSpeak first', async () => {
    const wrapper = await show(false);
    expect(wrapper.find('.row-control button').exists()).toBe(false);
    expect(wrapper.text()).toContain('Verbinde zuerst Discord oder TeamSpeak');
  });

  it('cannot be changed while blocked', async () => {
    account = { ...anna, confirmed: false, blocked: true };
    const wrapper = await show();
    expect(wrapper.find('.row-control').text()).toBe('Gesperrt');
    expect(wrapper.find('.row-details').classes()).not.toContain('open');
  });
});

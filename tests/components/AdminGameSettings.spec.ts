import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import AdminGameSettings from '../../src/components/profile/admin/AdminGameSettings.vue';
import type { GameSettings } from '../../src/types/communityServer';

const plain = { hint: null, unit: null, new_world: false };

const settings = (values: Partial<GameSettings> = {}): GameSettings => ({
  id: 'terraria',
  name: 'Terraria',
  status: 'default',
  running: true,
  restarting: false,
  players: 2,
  groups: [
    {
      title: 'Spiel',
      fields: [
        {
          ...plain,
          name: 'players',
          label: 'Plätze',
          type: 'number',
          default: 16,
          value: 16,
          min: 1,
          max: 32,
          step: 1,
        },
        {
          ...plain,
          name: 'PVP',
          label: 'PvP',
          type: 'switch',
          default: true,
          value: false,
        },
        {
          ...plain,
          name: 'size',
          label: 'Größe',
          type: 'choice',
          default: 2,
          value: 2,
          new_world: true,
          choices: [
            { value: 1, label: 'Klein' },
            { value: 2, label: 'Mittel' },
          ],
        },
      ],
    },
  ],
  ...values,
});

describe('AdminGameSettings.vue', () => {
  let wrapper: VueWrapper;
  let answer: GameSettings;
  const fetchMock = vi.fn();

  const button = (text: string) =>
    wrapper.findAll('button').find((item) => item.text() === text);
  const sent = () =>
    fetchMock.mock.calls
      .filter(([, options]) => options?.method === 'POST')
      .map(([, options]) => JSON.parse(options.body));

  const open = async (values: Partial<GameSettings> = {}) => {
    answer = settings(values);
    wrapper = mount(AdminGameSettings, {
      props: { game: 'terraria', name: 'Terraria' },
      global: { stubs: { 'font-awesome-icon': true } },
    });
    await flushPromises();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    setActivePinia(createPinia());
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => ({
      ok: true,
      json: async () => answer,
    }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    wrapper.unmount();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('saves only the changes and sends the default as null', async () => {
    await open();
    expect(button('Speichern')!.attributes('disabled')).toBeDefined();
    await wrapper.find('#setting-players').setValue('8');
    await wrapper.find('#setting-PVP').setValue(true);
    await wrapper.find('#setting-size').setValue('1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(sent()).toEqual([
      { values: { players: 8, PVP: null, size: 1 }, restart: false },
    ]);
  });

  it('does not save a value that is out of range', async () => {
    await open();
    await wrapper.find('#setting-players').setValue('99');
    expect(wrapper.text()).toContain('Erlaubt ist 1 bis 32.');
    await wrapper.find('form').trigger('submit');
    expect(sent()).toEqual([]);
  });

  it('asks before a restart and names what needs a new world', async () => {
    await open({ status: 'waiting', restarting: true });
    expect(button('Jetzt neu starten')!.attributes('disabled')).toBeDefined();
    await wrapper.find('#setting-size').setValue('1');
    await button('Speichern und neu starten')!.trigger('click');
    expect(wrapper.text()).toContain('Gerade spielen 2 Leute');
    expect(wrapper.text()).toContain('Erst in einer neuen Welt gilt: Größe.');
    expect(sent()).toEqual([]);
    await wrapper.find('dialog form').trigger('submit');
    await flushPromises();
    expect(sent()).toEqual([{ values: { size: 1 }, restart: true }]);
  });

  it('restarts without changes, too', async () => {
    await open();
    await button('Jetzt neu starten')!.trigger('click');
    expect(wrapper.text()).toContain('gesichert und startet neu.');
    await wrapper.find('dialog form').trigger('submit');
    await flushPromises();
    expect(sent()).toEqual([{ values: {}, restart: true }]);
  });

  it('offers no restart while the game is off', async () => {
    await open({ running: false, status: 'waiting' });
    expect(button('Jetzt neu starten')).toBeUndefined();
    expect(wrapper.text()).toContain('gilt ab dem nächsten Start');
  });

  it('keeps what is being edited when the page refreshes', async () => {
    await open();
    await wrapper.find('#setting-players').setValue('8');
    answer = settings({ status: 'failed' });
    answer.groups[0].fields[1].value = true;
    vi.advanceTimersByTime(10_000);
    await flushPromises();
    expect(
      (wrapper.find('#setting-players').element as HTMLInputElement).value
    ).toBe('8');
    expect(
      (wrapper.find('#setting-PVP').element as HTMLInputElement).checked
    ).toBe(true);
    expect(wrapper.text()).toContain(
      'Mit diesen Werten ist das Spiel nicht gestartet'
    );
  });

  it('leaves locked settings alone', async () => {
    const values = settings();
    Object.assign(values.groups[0].fields[0], { locked: true, value: 20 });
    await open({ groups: values.groups });
    expect(
      wrapper.find('#setting-players').attributes('disabled')
    ).toBeDefined();
    expect(wrapper.text()).toContain('Nur Admins');
    await button('Alles auf Standard')!.trigger('click');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(sent()).toEqual([{ values: { PVP: null }, restart: false }]);
  });

  it('warns before unsaved changes are lost', async () => {
    await open();
    await button('Alles auf Standard')!.trigger('click');
    await button('Zurück')!.trigger('click');
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.text()).toContain('Änderungen verwerfen?');
    await button('Verwerfen')!.trigger('click');
  });
});

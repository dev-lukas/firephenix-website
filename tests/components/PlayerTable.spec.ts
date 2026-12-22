import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import PlayerTable from '../../src/components/ranking/PlayerTable.vue';

const answer = (name: string, page = 1, pages = 3) => ({
  ok: true,
  json: async () => ({
    players: [{ id: 1, name, level: 3, minutes: 90, rank: 1, last_online: 'Online' }],
    page,
    pages,
  }),
});

const mountTable = () =>
  mount(PlayerTable, {
    props: { title: 'Alle Spieler', endpoint: '/api/ranking' },
    global: {
      stubs: { 'font-awesome-icon': true, RouterLink: { template: '<a><slot /></a>' } },
    },
  });

const requestedPage = (call: unknown[]) =>
  new URL(String(call[0]), 'http://localhost').searchParams.get('page');

describe('PlayerTable.vue', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('goes back to the first page when searching', async () => {
    fetchMock.mockResolvedValueOnce(answer('Erik')).mockResolvedValueOnce(answer('Felix', 2));
    const wrapper = mountTable();
    await flushPromises();
    await wrapper.find('.next').trigger('click');
    await flushPromises();
    expect(requestedPage(fetchMock.mock.calls[1])).toBe('2');

    fetchMock.mockResolvedValueOnce(answer('Lukas', 1, 1));
    await wrapper.find('input').setValue('Lukas');
    vi.advanceTimersByTime(300);
    await flushPromises();
    expect(requestedPage(fetchMock.mock.calls[2])).toBe('1');
    expect(wrapper.text()).toContain('Lukas');
  });

  it('ignores a slow answer that arrives after a newer one', async () => {
    let finishSlow: (value: unknown) => void = () => {};
    fetchMock
      .mockReturnValueOnce(new Promise((resolve) => (finishSlow = resolve)))
      .mockResolvedValueOnce(answer('Neu'));
    const wrapper = mountTable();
    await wrapper.find('input').setValue('Neu');
    vi.advanceTimersByTime(300);
    await flushPromises();
    finishSlow(answer('Alt'));
    await flushPromises();
    expect(wrapper.text()).toContain('Neu');
    expect(wrapper.text()).not.toContain('Alt');
  });

  it('offers a retry after an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 }).mockResolvedValueOnce(answer('Erik'));
    const wrapper = mountTable();
    await flushPromises();
    expect(wrapper.text()).toContain('konnte nicht geladen werden');
    await wrapper.find('.table-message button').trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Erik');
  });
});

import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ActivityCalendar from '../../src/components/ranking/ActivityCalendar.vue';
import HeatMapChart from '../../src/components/ranking/HeatMapChart.vue';

describe('ActivityCalendar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // A Tuesday
    vi.setSystemTime(new Date(2026, 11, 22, 23, 30));
  });
  afterEach(() => vi.useRealTimers());

  it('ends today and names the hovered day', async () => {
    const wrapper = mount(ActivityCalendar, {
      props: {
        days: [
          { date: '2026-12-21', hours: 4 },
          { date: '2026-12-22', hours: 12 },
        ],
      },
    });
    expect(wrapper.findAll('.grid .outside')).toHaveLength(5);
    expect(wrapper.find('.detail').text()).toContain('16 Stunden');

    // Second weekday row, last week
    await wrapper.findAll('.grid .day')[53 * 2 - 1].trigger('mouseenter');
    expect(wrapper.find('.detail').text()).toBe(
      'Dienstag, 22. Dezember: 12 Stunden'
    );
  });
});

describe('HeatMapChart', () => {
  it('reads day 6 as Sunday', () => {
    const wrapper = mount(HeatMapChart, {
      props: { heatmapData: { data: { 6: { evening: 90 } } } },
    });
    expect(
      wrapper.find('.cell:not(.empty)').attributes('aria-label')
    ).toContain('Sonntag abends: 100');
  });
});

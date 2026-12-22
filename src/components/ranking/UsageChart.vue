<template>
  <section class="usage">
    <div class="usage-bar">
      <h2>
        {{ period === 'monthly' ? 'Stunden online pro Tag' : 'Nutzer online' }}
      </h2>
      <SegmentedTabs v-model="period" :tabs="periods" label="Zeitraum" />
    </div>
    <p v-if="hasTypical && !failed" class="legend">
      <span class="now">Letzte 24 Stunden</span>
      <span class="typical">Üblich um diese Zeit</span>
    </p>
    <p v-if="failed" class="usage-message">
      Der Verlauf konnte nicht geladen werden.
    </p>
    <div v-show="!failed" class="usage-chart">
      <canvas
        ref="canvas"
        role="img"
        :aria-label="
          period === 'monthly'
            ? 'Stunden online an jedem der letzten 30 Tage'
            : 'Verlauf der Nutzer, die online sind'
        "
      ></canvas>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import Chart from 'chart.js/auto';
import SegmentedTabs from '../base/SegmentedTabs.vue';

const PERIODS = [
  { id: 'monthly', label: '30 Tage' },
  { id: 'weekly', label: 'Letzte Woche' },
  { id: 'daily', label: '24 Stunden' },
];

// The API sends "14" for the day view and "Mon 14" for the week view
const WEEKDAYS: Record<string, string> = {
  Mon: 'Mo',
  Tue: 'Di',
  Wed: 'Mi',
  Thu: 'Do',
  Fri: 'Fr',
  Sat: 'Sa',
  Sun: 'So',
};
const formatLabel = (label: string) => {
  const [first, hour] = label.split(' ');
  return hour ? `${WEEKDAYS[first] ?? first} ${hour} Uhr` : `${first} Uhr`;
};

const props = defineProps<{
  typicalDay?: Record<string, number>;
  days?: { date: string; hours: number }[];
}>();

// Today is not over yet and would look like a drop
const lastDays = computed(() => {
  const today = new Date().toLocaleDateString('sv-SE');
  return (props.days ?? []).filter((day) => day.date < today).slice(-30);
});
const periods = computed(() =>
  PERIODS.filter(({ id }) => id !== 'monthly' || lastDays.value.length)
);

const canvas = ref<HTMLCanvasElement | null>(null);
const period = ref('weekly');
const failed = ref(false);
const hasTypical = ref(false);
let chart: Chart | undefined;

const draw = async (selected: string) => {
  let usage: { labels: string[]; data: number[] };
  if (selected === 'monthly') {
    usage = {
      labels: lastDays.value.map(({ date }) =>
        new Date(`${date}T12:00`).toLocaleDateString('de-DE', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })
      ),
      data: lastDays.value.map((day) => day.hours),
    };
  } else {
    try {
      const response = await fetch(`/api/ranking/usage?period=${selected}`);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      usage = await response.json();
    } catch (error) {
      console.error('Error fetching usage data:', error);
      failed.value = selected === period.value || failed.value;
      return;
    }
  }
  if (selected !== period.value || !canvas.value) return;
  failed.value = false;

  // Labels of the day view are plain hours, "05" to match key "5"
  const typical = props.typicalDay ?? {};
  const showTypical = selected === 'daily' && Object.keys(typical).length > 0;
  hasTypical.value = showTypical;

  chart?.destroy();
  chart = new Chart(canvas.value, {
    type: 'line',
    data: {
      labels:
        selected === 'monthly' ? usage.labels : usage.labels.map(formatLabel),
      datasets: [
        {
          label: selected === 'monthly' ? 'Stunden' : 'Nutzer online',
          data: usage.data,
          borderColor: '#f98500',
          borderWidth: 2,
          backgroundColor: 'rgba(249, 133, 0, 0.12)',
          fill: true,
          cubicInterpolationMode: 'monotone',
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#ffaa4b',
        },
        ...(showTypical
          ? [
              {
                label: 'Üblich um diese Zeit',
                data: usage.labels.map((label) => typical[Number(label)] ?? 0),
                borderColor: '#a6a6a6',
                borderWidth: 2,
                borderDash: [5, 5],
                cubicInterpolationMode: 'monotone' as const,
                pointRadius: 0,
                pointHoverRadius: 4,
                pointHoverBackgroundColor: '#a6a6a6',
              },
            ]
          : []),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { displayColors: false, padding: 10 },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: 'rgba(255, 255, 255, 0.07)' },
          ticks: { color: '#a6a6a6', precision: 0, maxTicksLimit: 6 },
        },
        x: {
          border: { display: false },
          grid: { display: false },
          ticks: { color: '#a6a6a6', maxRotation: 0, autoSkipPadding: 24 },
        },
      },
    },
  });
};

watch(period, draw);
watch(lastDays, () => {
  if (lastDays.value.length && period.value === 'weekly')
    period.value = 'monthly';
  else draw(period.value);
});
onMounted(() => draw(period.value));
onBeforeUnmount(() => chart?.destroy());
</script>

<style scoped>
.usage {
  padding: 1rem 1.25rem 1.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.usage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.5rem;
  margin-bottom: 1rem;
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.legend span::before {
  content: '';
  display: inline-block;
  width: 20px;
  margin-right: 0.5rem;
  border-top: 2px solid var(--clr-primary);
  vertical-align: middle;
}

.legend .typical::before {
  border-top: 2px dashed var(--clr-muted);
}

.usage-chart {
  height: 320px;
}

@media (min-width: 1400px) {
  .usage-chart {
    height: 360px;
  }
}

.usage-message {
  padding: 4rem 1rem;
  color: var(--clr-muted);
  text-align: center;
}

@media (max-width: 600px) {
  .usage-chart {
    height: 240px;
  }
}
</style>

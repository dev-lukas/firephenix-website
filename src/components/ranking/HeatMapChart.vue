<template>
  <section class="heatmap">
    <h3>Aktivität in der Woche</h3>
    <div class="grid">
      <template v-for="slot in SLOTS" :key="slot.id">
        <span class="slot-label">{{ slot.label }}</span>
        <span
          v-for="day in DAYS"
          :key="day.id"
          class="cell"
          :class="{ empty: !minutesAt(day.id, slot.id) }"
          :style="{ '--strength': minutesAt(day.id, slot.id) / max }"
          :data-tip="describe(day, slot)"
          role="img"
          :aria-label="describe(day, slot)"
        ></span>
      </template>
      <span></span>
      <span v-for="day in DAYS" :key="day.id" class="day-label">{{ day.short }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// The API counts days from Sunday
const DAYS = [
  { id: '1', short: 'Mo', name: 'Montag' },
  { id: '2', short: 'Di', name: 'Dienstag' },
  { id: '3', short: 'Mi', name: 'Mittwoch' },
  { id: '4', short: 'Do', name: 'Donnerstag' },
  { id: '5', short: 'Fr', name: 'Freitag' },
  { id: '6', short: 'Sa', name: 'Samstag' },
  { id: '0', short: 'So', name: 'Sonntag' },
];
const SLOTS = [
  { id: 'morning', label: 'Morgens' },
  { id: 'noon', label: 'Mittags' },
  { id: 'evening', label: 'Abends' },
  { id: 'night', label: 'Nachts' },
];

const props = defineProps<{
  heatmapData: { data?: Record<string, object> };
}>();

const minutesAt = (day: string, slot: string): number => {
  const values = props.heatmapData.data?.[day] as
    | Record<string, number | string>
    | undefined;
  return Number(values?.[slot]) || 0;
};

const all = computed(() =>
  DAYS.flatMap((day) => SLOTS.map((slot) => minutesAt(day.id, slot.id)))
);
const max = computed(() => Math.max(1, ...all.value));
const total = computed(() => all.value.reduce((sum, minutes) => sum + minutes, 0));

const describe = (day: (typeof DAYS)[number], slot: (typeof SLOTS)[number]) => {
  const share = total.value
    ? (minutesAt(day.id, slot.id) / total.value) * 100
    : 0;
  return `${day.name} ${slot.label.toLowerCase()}: ${share.toLocaleString('de-DE', {
    maximumFractionDigits: 1,
  })} % der Zeit`;
};
</script>

<style scoped>
.heatmap {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

h3 {
  margin-bottom: 1.25rem;
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.grid {
  display: grid;
  grid-template-columns: auto repeat(7, minmax(0, 1fr));
  gap: 4px;
  align-items: center;
}

.slot-label,
.day-label {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.slot-label {
  padding-right: 0.6rem;
}

.day-label {
  padding-top: 0.3rem;
  text-align: center;
}

.cell {
  position: relative;
  height: 38px;
  border-radius: 6px;
  background: rgba(249, 133, 0, calc(0.12 + var(--strength) * 0.83));
}

.cell.empty {
  background: var(--clr-surface-2);
}

.cell:hover {
  outline: 2px solid var(--clr-primary-light);
}

.cell:hover::after {
  content: attr(data-tip);
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  z-index: 2;
  padding: 0.35rem 0.65rem;
  transform: translateX(-50%);
  border-radius: 6px;
  background: var(--clr-background);
  color: var(--clr-text-primary);
  font-size: 0.82rem;
  white-space: nowrap;
  pointer-events: none;
}

.cell:nth-child(8n):hover::after,
.cell:nth-child(8n - 1):hover::after {
  right: 0;
  left: auto;
  transform: none;
}
</style>

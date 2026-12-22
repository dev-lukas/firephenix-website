<template>
  <section class="calendar">
    <header>
      <h2>Das letzte Jahr</h2>
      <p class="detail" aria-live="off">{{ detail }}</p>
    </header>

    <div ref="scroller" class="scroller">
      <div
        class="grid"
        role="img"
        :aria-label="`Stunden online pro Tag. ${summary}`"
        :style="{ '--weeks': weeks.length }"
        @mouseleave="hovered = null"
      >
        <span class="corner"></span>
        <span v-for="week in weeks" :key="week.key" class="month">{{
          week.month
        }}</span>
        <template v-for="(day, index) in WEEKDAYS" :key="day">
          <span class="weekday">{{
            index % 2 === 0 ? day.slice(0, 2) : ''
          }}</span>
          <span
            v-for="week in weeks"
            :key="week.key"
            class="day"
            :class="
              week.days[index] ? `level-${week.days[index].level}` : 'outside'
            "
            @mouseenter="hovered = week.days[index]"
          ></span>
        </template>
      </div>
    </div>

    <footer>
      <dl>
        <div v-for="fact in facts" :key="fact.label">
          <dt>{{ fact.label }}</dt>
          <dd>{{ fact.value }}</dd>
        </div>
      </dl>
      <p class="scale" aria-hidden="true">
        ruhig
        <span
          v-for="level in 5"
          :key="level"
          class="day"
          :class="`level-${level - 1}`"
        ></span>
        viel los
      </p>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { WEEKDAYS, formatNumber } from '../../services/format';

interface CalendarDay {
  date: Date;
  hours: number;
  level: number;
}

const WEEKS = 53;

const props = defineProps<{ days: { date: string; hours: number }[] }>();

const hovered = ref<CalendarDay | null>(null);
const scroller = ref<HTMLElement | null>(null);

const keyOf = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
const longDate = (date: Date) =>
  date.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

const hoursByDay = computed(
  () => new Map(props.days.map((day) => [day.date, day.hours]))
);

// One exceptional day should not make all others look quiet
const top = computed(() => {
  const sorted = props.days.map((day) => day.hours).sort((a, b) => a - b);
  return Math.max(1, sorted[Math.floor((sorted.length - 1) * 0.95)] ?? 1);
});

const weeks = computed(() => {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const cursor = new Date(today);
  cursor.setDate(
    cursor.getDate() - ((today.getDay() + 6) % 7) - (WEEKS - 1) * 7
  );

  let lastMonth = -1;
  return Array.from({ length: WEEKS }, (_, index) => {
    const month = cursor.getMonth();
    // A label needs about two columns, so none right before the next month
    const label = month !== lastMonth && (index > 0 || cursor.getDate() < 15);
    lastMonth = month;
    const week = {
      key: keyOf(cursor),
      month: label
        ? cursor.toLocaleDateString('de-DE', { month: 'short' })
        : '',
      days: [] as (CalendarDay | null)[],
    };
    for (let day = 0; day < 7; day += 1) {
      const hours = hoursByDay.value.get(keyOf(cursor)) ?? 0;
      week.days.push(
        cursor <= today
          ? {
              date: new Date(cursor),
              hours,
              level: hours
                ? Math.min(4, Math.ceil((hours / top.value) * 4))
                : 0,
            }
          : null
      );
      cursor.setDate(cursor.getDate() + 1);
    }
    return week;
  });
});

const total = computed(() =>
  props.days.reduce((sum, day) => sum + day.hours, 0)
);
const summary = computed(
  () => `${formatNumber(total.value)} Stunden in den letzten zwölf Monaten`
);
const detail = computed(() =>
  hovered.value
    ? `${longDate(hovered.value.date)}: ${formatNumber(hovered.value.hours)} Stunden`
    : summary.value
);

const facts = computed(() => {
  const best = props.days.reduce((a, b) => (b.hours > a.hours ? b : a));
  const months = new Map<string, number>();
  props.days.forEach((day) => {
    const month = day.date.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + day.hours);
  });
  const [month, monthHours] = [...months].reduce((a, b) =>
    b[1] > a[1] ? b : a
  );
  return [
    {
      label: 'Stärkster Tag',
      value: `${longDate(new Date(`${best.date}T12:00`))} (${formatNumber(best.hours)} Std)`,
    },
    {
      label: 'Stärkster Monat',
      value: `${new Date(`${month}-15T12:00`).toLocaleDateString('de-DE', {
        month: 'long',
        year: 'numeric',
      })} (${formatNumber(monthHours)} Std)`,
    },
    {
      label: 'Durchschnitt',
      value: `${formatNumber(total.value / props.days.length)} Stunden am Tag`,
    },
  ];
});

// On narrow screens the newest weeks matter most
onMounted(async () => {
  await nextTick();
  if (scroller.value) scroller.value.scrollLeft = scroller.value.scrollWidth;
});
</script>

<style scoped>
.calendar {
  padding: 1.25rem 1.5rem 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

header,
footer {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem 2rem;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.detail {
  color: var(--clr-primary-light);
  font-variant-numeric: tabular-nums;
}

.scroller {
  margin: 1rem 0 1.25rem;
  overflow-x: auto;
}

.grid {
  display: grid;
  grid-template-columns: 1.9rem repeat(var(--weeks), minmax(13px, 1fr));
  min-width: 860px;
}

.month,
.weekday {
  color: var(--clr-muted);
  font-size: 0.82rem;
  line-height: 1;
}

.month {
  width: 0;
  height: 1.3rem;
  white-space: nowrap;
}

.weekday {
  align-self: center;
}

/* The gap is part of the cell, so the pointer never falls between two days */
.day {
  height: 24px;
  border: 1.5px solid var(--clr-surface);
  border-radius: 6px;
  background: var(--clr-surface-2);
}

.day.outside {
  visibility: hidden;
}

.grid .day:hover {
  border-color: var(--clr-primary-light);
}

.level-1 {
  background: rgba(249, 133, 0, 0.25);
}

.level-2 {
  background: rgba(249, 133, 0, 0.47);
}

.level-3 {
  background: rgba(249, 133, 0, 0.72);
}

.level-4 {
  background: #ff9a26;
}

dl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 3rem;
}

dt,
.scale {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

dd {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.scale {
  display: flex;
  align-items: center;
  align-self: flex-end;
  gap: 2px;
}

.scale .day {
  width: 18px;
  height: 18px;
}

.scale .day:first-of-type {
  margin-left: 0.4rem;
}

.scale .day:last-of-type {
  margin-right: 0.4rem;
}
</style>

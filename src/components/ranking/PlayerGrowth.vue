<template>
  <section class="growth">
    <header>
      <h2>Neue Spieler pro Jahr</h2>
      <p>seit {{ years[0].year }} dabei: {{ formatNumber(total) }}</p>
    </header>
    <ol>
      <li v-for="bar in bars" :key="bar.year">
        <span class="count">{{ bar.count }}</span>
        <span
          class="bar"
          :style="{ height: `${(bar.count / max) * 100}%` }"
        ></span>
        <span class="year" :class="{ running: bar.year === thisYear }">{{
          bar.year
        }}</span>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatNumber } from '../../services/format';

const props = defineProps<{ years: { year: number; count: number }[] }>();

const thisYear = new Date().getFullYear();

// Years without anyone new still need their place on the axis
const bars = computed(() => {
  const first = props.years[0].year;
  const last = Math.max(first, props.years[props.years.length - 1].year);
  return Array.from({ length: last - first + 1 }, (_, index) => ({
    year: first + index,
    count:
      props.years.find((entry) => entry.year === first + index)?.count ?? 0,
  }));
});
const max = computed(() => Math.max(1, ...bars.value.map((bar) => bar.count)));
const total = computed(() =>
  bars.value.reduce((sum, bar) => sum + bar.count, 0)
);
</script>

<style scoped>
.growth {
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.3rem 1.5rem;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

p,
.year {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

ol {
  display: flex;
  flex: 1;
  gap: 0.6rem;
  min-height: 220px;
  margin-top: 1rem;
  list-style: none;
}

li {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
}

.bar {
  flex: 0 1 auto;
  width: 100%;
  max-width: 56px;
  min-height: 2px;
  border-radius: 4px 4px 0 0;
  background: var(--clr-primary);
}

.count,
.year {
  flex: none;
}

.count {
  padding-bottom: 0.3rem;
  color: var(--clr-text-primary);
  font-size: 0.92rem;
  font-variant-numeric: tabular-nums;
}

.year {
  padding-top: 0.45rem;
}

.running {
  color: var(--clr-primary-light);
}

@media (max-width: 600px) {
  ol {
    gap: 0.25rem;
  }

  .count,
  .year {
    font-size: 0.72rem;
  }
}
</style>

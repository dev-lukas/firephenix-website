<template>
  <section class="stage">
    <div class="ranking-controls">
      <h2>Die Besten {{ PERIOD_TITLES[period] }}</h2>
      <SegmentedTabs v-model="period" :tabs="PERIODS" label="Zeitraum" />
    </div>
    <TopTen v-if="players.length" :key="shownPeriod" :players="players" />
    <p v-else class="empty">
      {{ loading ? 'Bestenliste wird geladen' : 'In diesem Zeitraum gibt es noch keine Einträge.' }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import SegmentedTabs from '../base/SegmentedTabs.vue';
import type { RankedPlayer } from './PlayerRow.vue';
import TopTen from './TopTen.vue';

const PERIODS = [
  { id: 'total', label: 'Aller Zeiten' },
  { id: 'monthly', label: 'Monatlich' },
  { id: 'weekly', label: 'Wöchentlich' },
];
const PERIOD_TITLES: Record<string, string> = {
  total: 'aller Zeiten',
  monthly: 'des Monats',
  weekly: 'der Woche',
};

const period = ref('total');
// Changes only once the new players are there, so the podium rises with them
const shownPeriod = ref('total');
const players = ref<RankedPlayer[]>([]);
const loading = ref(false);

const fetchRanking = async (selected: string) => {
  loading.value = true;
  let result: RankedPlayer[] = [];
  try {
    const response = await fetch(`/api/ranking/top?period=${selected}`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    result = await response.json();
  } catch (error) {
    console.error('Error fetching ranking data:', error);
  }
  // Ignore the answer if another period was picked in the meantime
  if (selected !== period.value) return;
  players.value = result;
  shownPeriod.value = selected;
  loading.value = false;
};

watch(period, fetchRanking, { immediate: true });
</script>

<style scoped>
.stage {
  background:
    radial-gradient(ellipse 50% 70% at 50% 65%, rgba(249, 133, 0, 0.09), transparent),
    var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.ranking-controls {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  padding: 1.25rem 1.5rem 0;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.5rem;
}

.empty {
  padding: 6rem 1rem;
  color: var(--clr-muted);
  text-align: center;
}
</style>

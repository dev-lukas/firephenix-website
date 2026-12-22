<template>
  <section class="compare">
    <h3>Vergleich mit anderen Spielern</h3>
    <div v-for="row in rows" :key="row.label" class="compare-row" :class="{ own: row.own }">
      <p><span>{{ row.label }}</span><span>{{ formatTime(row.minutes) }}</span></p>
      <div class="track"><span :style="{ width: `${(row.minutes / max) * 100}%` }"></span></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Player } from '../../types/player';
import { formatTime } from '../../services/format';

const props = defineProps<{ player: Player }>();

const rows = computed(() => [
  { label: props.player.name, minutes: props.player.total_time, own: true },
  { label: 'Bester Spieler', minutes: props.player.best_player_time, own: false },
  { label: 'Durchschnitt', minutes: Math.round(props.player.mean_total_time), own: false },
]);
const max = computed(() => Math.max(1, ...rows.value.map((row) => row.minutes)));
</script>

<style scoped>
.compare {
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

.compare-row + .compare-row {
  margin-top: 1.25rem;
}

p {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.45rem;
  color: var(--clr-muted);
  font-size: 0.95rem;
}

.own p {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.track {
  height: 12px;
  border-radius: 4px;
  background: var(--clr-surface-2);
  overflow: hidden;
}

.track span {
  display: block;
  height: 100%;
  min-width: 3px;
  border-radius: 0 4px 4px 0;
  background: var(--clr-surface-4);
}

.own .track span {
  background: var(--clr-primary);
}
</style>

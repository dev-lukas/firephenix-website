<template>
  <div class="server-stats" :class="{ extended: community }">
    <UserStats :community="community" />
    <ActivityCalendar v-if="community?.days.length" :days="community.days" />
    <UsageChart
      class="usage"
      :typical-day="community?.typical_day"
      :days="community?.days"
    />
    <HeatMapChart
      v-if="community"
      class="week"
      :heatmap-data="{ data: community.heatmap }"
      title="Wann ist am meisten los?"
    />
    <PlayerGrowth
      v-if="community?.new_players.length"
      class="growth-card"
      :years="community.new_players"
    />
    <UserDistribution :season-players="community?.season_players" />
    <TttStats v-if="community?.ttt.rounds_played" :ttt="community.ttt" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { Community } from '../../types/community';
import ActivityCalendar from './ActivityCalendar.vue';
import HeatMapChart from './HeatMapChart.vue';
import PlayerGrowth from './PlayerGrowth.vue';
import TttStats from './TttStats.vue';
import UsageChart from './UsageChart.vue';
import UserDistribution from './UserDistribution.vue';
import UserStats from './UserStats.vue';

// Without this data the page still shows everything else
const community = ref<Community | null>(null);

onMounted(async () => {
  try {
    const response = await fetch('/api/ranking/community');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    community.value = await response.json();
  } catch (error) {
    console.error('Error fetching community data:', error);
  }
});
</script>

<style scoped>
.server-stats {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

@media (min-width: 1400px) {
  .server-stats {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }

  .server-stats > * {
    grid-column: 1 / -1;
  }

  .extended > .usage {
    grid-column: span 8;
  }

  .extended > .week {
    grid-column: span 4;
  }

  /* As tall as the chart beside it */
  .week {
    display: flex;
    flex-direction: column;
  }

  .week :deep(.grid) {
    flex: 1;
    grid-template-rows: repeat(4, minmax(38px, 1fr)) auto;
  }

  .week :deep(.cell) {
    height: 100%;
  }

  .growth-card {
    grid-column: span 4;
  }

  .extended :deep(.levels) {
    grid-column: span 5;
  }
}
</style>

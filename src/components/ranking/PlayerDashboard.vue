<template>
  <div class="dashboard">
    <div class="dashboard-grid" :class="{ comparing: player }">
      <div class="column">
        <LevelProgress
          class="progress"
          :level="stats.level"
          :division="Number(stats.division)"
          :total-time="stats.total_time"
          :time-to-next-level="stats.time_to_next_level"
          :season-time="stats.season_time"
          :time-to-next-division="stats.time_to_next_division"
        />
        <PlayerAchievements :player-id="String(stats.id)" />
        <GameComparison :total-time="stats.total_time" />
      </div>
      <div class="column">
        <PlayerStats
          class="numbers"
          :total-time="stats.total_time"
          :monthly-time="stats.monthly_time"
          :weekly-time="stats.weekly_time"
          :season-time="stats.season_time"
          :daily-time="stats.daily_time || 0"
          :streak="stats.login_streaks"
        />
        <HeatMapChart :heatmap-data="stats.activity_heatmap || {}" />
        <PlayerChart v-if="player" :player="player" />
        <PlatformBreakdown
          :discord-time="stats.platform_time?.discord || 0"
          :teamspeak-time="stats.platform_time?.teamspeak || 0"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Player } from '../../types/player';
import type { UserProfile } from '../../types/user';
import GameComparison from './GameComparison.vue';
import HeatMapChart from './HeatMapChart.vue';
import LevelProgress from './LevelProgress.vue';
import PlatformBreakdown from './PlatformBreakdown.vue';
import PlayerAchievements from './PlayerAchievements.vue';
import PlayerChart from './PlayerChart.vue';
import PlayerStats from './PlayerStats.vue';

/** Pass `player` for a public profile, `user` for the own one (no comparison). */
const props = defineProps<{ player?: Player; user?: UserProfile }>();

const stats = computed(
  () => (props.player ?? props.user) as Player | UserProfile
);
</script>

<style scoped>
.dashboard {
  container-type: inline-size;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

/* One column: progress and numbers first, then the details */
.column {
  display: contents;
}

.column > :deep(*) {
  order: 2;
  margin: 0;
}

.column > .progress {
  order: 0;
}

.column > .numbers {
  order: 1;
}

.numbers {
  gap: 1rem;
}

@container (min-width: 700px) {
  .numbers {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container (min-width: 1100px) {
  .dashboard-grid {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    align-items: start;
  }

  .column {
    display: grid;
    gap: 1.25rem;
  }

  .numbers {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 1500px) {
  .numbers {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>

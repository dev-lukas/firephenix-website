<template>
  <div v-if="data" class="distribution">
    <section class="levels">
      <h2>Spieler pro Level</h2>
      <div class="level-chart" role="img" :aria-label="levelSummary">
        <div
          v-for="bar in levels"
          :key="bar.level"
          class="level-column"
          :data-tip="`${formatLevel(bar.level)}: ${bar.count} Spieler`"
        >
          <span class="level-bar" :style="{ height: `${share(bar.count, maxLevel)}%` }"></span>
          <span class="level-tick">{{ bar.level % 5 === 0 || bar.level === 1 ? bar.level : '' }}</span>
        </div>
      </div>
      <p class="hint">Ab Level 21 beginnt Prestige.</p>
    </section>

    <section class="division-card">
      <h2>Season-Ränge</h2>
      <ul class="divisions">
        <li v-for="row in divisions" :key="row.rank.id">
          <img :src="row.rank.image" alt="" />
          <span class="division-name">{{ row.rank.name }}</span>
          <span class="track"><span :style="{ width: `${share(row.count, maxDivision)}%` }"></span></span>
          <span class="count">{{ row.count }}</span>
        </li>
      </ul>
    </section>

    <section>
      <h2>Plattformen</h2>
      <ul class="platforms">
        <li v-for="platform in platforms" :key="platform.name">
          <img :src="platform.image" alt="" />
          <div>
            <p><strong>{{ platform.count }}</strong> auf {{ platform.name }}</p>
            <span class="track"><span :style="{ width: `${share(platform.count, data.total_users)}%` }"></span></span>
            <p class="hint">{{ share(platform.count, data.total_users) }} % aller Spieler</p>
          </div>
        </li>
      </ul>
      <p class="hint">Wer beide Plattformen nutzt, zählt bei beiden mit.</p>
    </section>
  </div>
  <p v-else-if="failed" class="failed">Die Verteilung konnte nicht geladen werden.</p>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RANKS } from '../../services/cosmetics';
import { formatLevel } from '../../services/format';
import discordImage from '../../assets/images/other/discord.webp';
import teamspeakImage from '../../assets/images/other/teamspeak.webp';

interface Distribution {
  total_users: number;
  total_discord_users: number;
  total_teamspeak_users: number;
  users_per_rank: Record<string, number>;
  users_per_division: Record<string, number>;
}

const MAX_LEVEL = 25;

const data = ref<Distribution | null>(null);
const failed = ref(false);

const levels = computed(() =>
  Array.from({ length: MAX_LEVEL }, (_, index) => ({
    level: index + 1,
    count: data.value?.users_per_rank?.[index + 1] ?? 0,
  }))
);
const maxLevel = computed(() => Math.max(1, ...levels.value.map((bar) => bar.count)));
const levelSummary = computed(() =>
  levels.value
    .filter((bar) => bar.count)
    .map((bar) => `${formatLevel(bar.level)}: ${bar.count}`)
    .join(', ')
);

const divisions = computed(() =>
  [...RANKS].reverse().map((rank) => ({
    rank,
    count: data.value?.users_per_division?.[rank.id] ?? 0,
  }))
);
const maxDivision = computed(() => Math.max(1, ...divisions.value.map((row) => row.count)));

const platforms = computed(() => [
  { name: 'Discord', image: discordImage, count: data.value?.total_discord_users ?? 0 },
  { name: 'TeamSpeak', image: teamspeakImage, count: data.value?.total_teamspeak_users ?? 0 },
]);

const share = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

onMounted(async () => {
  try {
    const response = await fetch('/api/ranking/user');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    data.value = await response.json();
  } catch (error) {
    console.error('Error fetching distribution data:', error);
    failed.value = true;
  }
});
</script>

<style scoped>
.distribution {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

section,
.failed {
  padding: 1.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.levels {
  grid-column: 1 / -1;
}

h2 {
  margin-bottom: 1.25rem;
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.hint,
.failed {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.level-chart {
  display: grid;
  grid-template-columns: repeat(25, minmax(0, 1fr));
  height: 210px;
}

.level-column {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}

.level-bar {
  width: calc(100% - 4px);
  max-width: 26px;
  /* The tick row below takes 26px of the column */
  flex: 0 1 auto;
  min-height: 2px;
  margin-top: 30px;
  border-radius: 4px 4px 0 0;
  background: var(--clr-primary);
}

.level-column:hover .level-bar {
  background: var(--clr-primary-light);
}

.level-tick {
  flex: 0 0 26px;
  padding-top: 0.4rem;
  color: var(--clr-muted);
  font-size: 0.82rem;
}

.level-column:hover::before {
  content: attr(data-tip);
  position: absolute;
  top: 0;
  z-index: 2;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  background: var(--clr-background);
  color: var(--clr-text-primary);
  font-size: 0.82rem;
  white-space: nowrap;
  pointer-events: none;
}

.level-column:first-child:hover::before {
  left: 0;
}

.level-column:nth-last-child(-n + 3):hover::before {
  right: 0;
}

ul {
  list-style: none;
}

@media (min-width: 1400px) {
  .divisions {
    display: grid;
    gap: 1.05rem;
  }
}

.divisions li {
  display: grid;
  grid-template-columns: 34px 4.5rem minmax(0, 1fr) 2.5rem;
  align-items: center;
  gap: 0.75rem;
  min-height: 42px;
  color: var(--clr-text-primary);
}

.divisions img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.count {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.track {
  display: block;
  height: 10px;
  border-radius: 4px;
  background: var(--clr-surface-2);
  overflow: hidden;
}

.track span {
  display: block;
  height: 100%;
  border-radius: 0 4px 4px 0;
  background: var(--clr-primary);
}

.platforms {
  display: grid;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.platforms li {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 1rem;
  color: var(--clr-text-primary);
}

.platforms img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.platforms .track {
  margin: 0.5rem 0 0.4rem;
}

/* Joins the grid of the statistics page */
@media (min-width: 1400px) {
  .distribution {
    display: contents;
  }

  section {
    display: flex;
    flex-direction: column;
    grid-column: span 3;
  }

  .platforms {
    flex: 1;
    align-content: space-evenly;
  }

  .levels {
    grid-column: span 6;
  }

  .level-chart {
    flex: 1;
    min-height: 290px;
  }
}

@media (max-width: 760px) {
  .distribution {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

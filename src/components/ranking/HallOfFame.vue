<template>
  <p v-if="failed" class="message">
    Die Hall of Fame konnte nicht geladen werden.
  </p>
  <div v-else-if="loaded" class="hall">
    <div class="stage" :class="{ shared: champions }">
      <section v-if="legend" class="legend">
        <div class="light" aria-hidden="true"></div>
        <p class="kicker">Die meisten Rekorde</p>
        <router-link :to="`/ranking/player-${legend.id}`" class="legend-player">
          <img :src="getLevelImage(legend.level)" alt="" />
          <span class="legend-name">{{ legend.name }}</span>
        </router-link>
        <ul class="titles">
          <li v-for="title in legend.titles" :key="title">{{ title }}</li>
        </ul>
        <p v-if="rivals.length" class="rivals">
          Dahinter:
          <template v-for="(rival, index) in rivals" :key="rival.id">
            <router-link :to="`/ranking/player-${rival.id}`">{{
              rival.name
            }}</router-link>
            ({{ rival.titles.length }}){{
              index < rivals.length - 1 ? ', ' : ''
            }}
          </template>
        </p>
      </section>

      <section v-if="champions" class="champions">
        <img class="artwork" :src="artwork" alt="" />
        <header>
          <div>
            <h2>
              Phönix der Season {{ getRomanTimeString(champions.season) }}
            </h2>
            <p>Sie haben die Season im höchsten Rang beendet.</p>
          </div>
          <SegmentedTabs
            v-if="seasons.length > 1"
            v-model="selectedSeason"
            :tabs="seasonTabs"
            label="Season"
          />
        </header>
        <div class="champion-list">
          <router-link
            v-for="player in champions.players"
            :key="player.id"
            :to="`/ranking/player-${player.id}`"
          >
            <img :src="phoenix" alt="" />
            <span>{{ player.name }}</span>
          </router-link>
        </div>
      </section>
    </div>

    <section v-for="group in groups" :key="group.title" class="group">
      <h2>{{ group.title }}</h2>
      <div class="records">
        <RecordCard
          v-for="record in group.records"
          :key="record.key"
          :record="record"
          :entries="records[record.key]"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import SegmentedTabs from '../base/SegmentedTabs.vue';
import RecordCard from './RecordCard.vue';
import phoenix from '../../assets/images/ranks/phoenix.webp';
import { SEASONS } from '../../services/cosmetics';
import { getLevelImage } from '../../services/format';
import {
  RECORD_GROUPS,
  getTitleHolders,
  rankEntries,
  type RecordEntry,
} from '../../services/records';
import { getRomanTimeString } from '../../services/romanTimeString';

interface SeasonChampions {
  season: number;
  players: { id: number; name: string; level: number }[];
}

const loaded = ref(false);
const failed = ref(false);
const records = ref<Record<string, RecordEntry[]>>({});
const seasons = ref<SeasonChampions[]>([]);
const selectedSeason = ref('');

// A record nobody competes for is not shown
const groups = computed(() =>
  RECORD_GROUPS.map((group) => ({
    ...group,
    records: group.records.filter(
      (record) => records.value[record.key]?.length === 3
    ),
  })).filter((group) => group.records.length)
);

const shownKeys = computed(() =>
  groups.value.flatMap((group) => group.records.map((record) => record.key))
);
const holders = computed(() => getTitleHolders(records.value, shownKeys.value));
const legend = computed(() => holders.value[0]);
const rivals = computed(() => holders.value.slice(1, 4));

const seasonTabs = computed(() =>
  seasons.value.map(({ season }) => ({
    id: String(season),
    label: `Season ${getRomanTimeString(season)}`,
  }))
);
const champions = computed(() =>
  seasons.value.find(({ season }) => String(season) === selectedSeason.value)
);
const artwork = computed(
  () =>
    (
      SEASONS.find(({ season }) => season === champions.value?.season) ??
      SEASONS[0]
    ).banner
);

onMounted(async () => {
  try {
    const response = await fetch('/api/ranking/hall-of-fame');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const { season_champions: past = [], ...lists } = await response.json();
    records.value = Object.fromEntries(
      Object.entries(lists).map(([key, entries]) => [
        key,
        rankEntries(entries as RecordEntry[]),
      ])
    );
    seasons.value = past;
    selectedSeason.value = past.length ? String(past[0].season) : '';
    loaded.value = true;
  } catch (error) {
    console.error('Hall of Fame fetch failed:', error);
    failed.value = true;
  }
});
</script>

<style scoped>
.message {
  padding: 4rem 1rem;
  color: var(--clr-muted);
  text-align: center;
}

.hall {
  display: grid;
  gap: 2.25rem;
}

.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

.legend,
.champions {
  position: relative;
  isolation: isolate;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.legend {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.5rem 1.75rem;
  text-align: center;
}

.light {
  position: absolute;
  inset: -5rem 0 0;
  z-index: -1;
  background:
    conic-gradient(
      from 180deg at 50% 0%,
      rgba(255, 226, 178, 0.32),
      rgba(255, 214, 158, 0.11) 16deg,
      transparent 31deg 329deg,
      rgba(255, 214, 158, 0.11) 344deg,
      rgba(255, 226, 178, 0.32)
    ),
    radial-gradient(
      ellipse 50% 30% at 50% 62%,
      rgba(255, 205, 140, 0.16),
      transparent
    );
  -webkit-mask: linear-gradient(
    180deg,
    transparent,
    #000 22%,
    #000 45%,
    transparent 96%
  );
  mask: linear-gradient(
    180deg,
    transparent,
    #000 22%,
    #000 45%,
    transparent 96%
  );
  filter: blur(14px);
  pointer-events: none;
}

.kicker {
  color: #d0d0d0;
  font-size: 1.05rem;
}

.legend-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 100%;
}

.legend-player img {
  width: 220px;
  height: 220px;
  object-fit: contain;
  filter: saturate(0.85) drop-shadow(0 16px 20px rgba(0, 0, 0, 0.5));
  transition: transform 0.5s var(--transition-smooth);
}

.legend-player:hover img {
  transform: translateY(-6px);
}

.legend-name {
  max-width: 100%;
  background: linear-gradient(
    180deg,
    #fbf0d6 12%,
    var(--clr-place-1) 52%,
    #8a6a38 105%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.titles {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin: 0.9rem 0 1.1rem;
  list-style: none;
}

.titles li {
  padding: 0.35rem 0.8rem;
  border-radius: 8px;
  background: var(--clr-primary-transparent);
  color: var(--clr-primary-light);
  font-size: 0.95rem;
}

.rivals {
  color: var(--clr-muted);
}

.rivals a {
  color: var(--clr-text-primary);
}

.rivals a:hover {
  color: var(--clr-primary-light);
}

.artwork {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 30%;
}

.champions {
  display: flex;
  flex-direction: column;
  padding: 1.75rem 2rem 1.5rem;
}

.champions::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--clr-surface) 82%, transparent),
    color-mix(in srgb, var(--clr-surface) 60%, transparent) 40%,
    color-mix(in srgb, var(--clr-surface) 94%, transparent)
  );
}

.champions header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.champions h2 {
  color: var(--clr-text-primary);
  font-size: 1.7rem;
}

.champions p {
  margin-top: 0.25rem;
  color: #d0d0d0;
}

.champion-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  align-content: center;
  flex: 1;
  gap: 1.5rem 1rem;
  margin-top: 1.5rem;
}

.champion-list a {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: var(--clr-text-primary);
  font-size: 1.1rem;
  font-weight: 600;
}

.champion-list a:hover {
  color: var(--clr-primary-light);
}

.champion-list img {
  width: 104px;
  height: 104px;
  object-fit: contain;
  filter: saturate(0.85) drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55));
  transition: transform 0.4s var(--transition-smooth);
}

.champion-list a:hover img {
  transform: translateY(-4px);
}

.champion-list span {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group h2 {
  margin-bottom: 1rem;
  color: var(--clr-text-primary);
  font-size: 1.4rem;
}

.records {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (min-width: 1200px) {
  .records {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .stage.shared {
    grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  }

  .champion-list {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .records {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 600px) {
  .champions {
    padding: 1.25rem;
  }

  .champion-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .champion-list a {
    font-size: 0.95rem;
  }

  .champion-list img {
    width: 76px;
    height: 76px;
  }

  .legend-player img {
    width: 170px;
    height: 170px;
  }
}
</style>

<template>
  <section class="season-banner">
    <img class="backdrop" :src="artwork" alt="" />
    <div class="season-head">
      <div class="season-text">
        <h2>Season {{ getRomanTimeString(season) }}</h2>
        <p>
          Endet am {{ endLabel }}. Dein Rang an diesem Tag bestimmt deine
          Belohnung.
          <router-link to="/wiki?tab=saison"
            >So funktionieren Seasons</router-link
          >
        </p>
      </div>
      <dl class="countdown" aria-label="Verbleibende Zeit">
        <div v-for="part in parts" :key="part.label">
          <dd>{{ part.value }}</dd>
          <dt>{{ part.label }}</dt>
        </div>
      </dl>
    </div>
    <TopTen v-if="players.length" :players="players" show-division />
    <p v-else-if="loaded" class="vacant">
      Noch ist kein Platz vergeben. Sei der Erste!
    </p>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { RankedPlayer } from './PlayerRow.vue';
import TopTen from './TopTen.vue';
import {
  SEASONS,
  getCurrentSeason,
  getSeasonEnd,
} from '../../services/cosmetics';
import { getRomanTimeString } from '../../services/romanTimeString';

const now = ref(new Date());
const season = computed(() => getCurrentSeason(now.value));
const end = computed(() => getSeasonEnd(now.value));
const endLabel = computed(() =>
  end.value.toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
);
const artwork = computed(
  () =>
    (SEASONS.find((entry) => entry.season === season.value) ?? SEASONS[0])
      .banner
);

const parts = computed(() => {
  const seconds = Math.max(
    0,
    Math.floor((end.value.getTime() - now.value.getTime()) / 1000)
  );
  return [
    { label: 'Tage', value: Math.floor(seconds / 86400) },
    { label: 'Stunden', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minuten', value: Math.floor(seconds / 60) % 60 },
    { label: 'Sekunden', value: seconds % 60 },
  ];
});

const players = ref<RankedPlayer[]>([]);
const loaded = ref(false);
const fetchTopTen = async () => {
  try {
    const response = await fetch('/api/ranking/season?page=1&limit=10&search=');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    players.value = (await response.json()).players;
    loaded.value = true;
  } catch (error) {
    console.error('Error fetching season top ten:', error);
  }
};

let timer: number | undefined;
onMounted(() => {
  fetchTopTen();
  timer = window.setInterval(() => (now.value = new Date()), 1000);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<style scoped>
.season-banner {
  position: relative;
  isolation: isolate;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.season-head {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.5rem 2.5rem;
  padding: 1.75rem 2rem 0;
}

.vacant {
  max-width: none;
  padding: 5rem 1rem;
  font-size: 1.15rem;
  text-align: center;
}

.backdrop {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 30%;
}

.season-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--clr-surface) 78%, transparent),
      color-mix(in srgb, var(--clr-surface) 58%, transparent) 45%,
      var(--clr-surface) 82%
    );
}

.season-text {
  flex: 1 1 320px;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.9rem;
}

p {
  max-width: 48ch;
  margin-top: 0.4rem;
  color: #d0d0d0;
  line-height: 1.55;
}

p a {
  color: var(--clr-primary-light);
  white-space: nowrap;
}

.countdown {
  display: flex;
  gap: 1.75rem;
}

.countdown div {
  min-width: 3.6rem;
  text-align: center;
}

.countdown dd {
  color: var(--clr-primary-light);
  font-size: 2.3rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.countdown dt {
  color: #d0d0d0;
  font-size: 0.87rem;
}

@media (max-width: 600px) {
  .season-head {
    padding: 1.25rem 1.25rem 0;
  }

  .countdown {
    justify-content: space-between;
    gap: 0.5rem;
    width: 100%;
  }

  .countdown dd {
    font-size: 1.7rem;
  }
}
</style>

<template>
  <header class="player-header" :style="{ '--rank-color': bestRank?.color ?? 'transparent' }">
    <div class="badge"><img :src="getLevelImage(player.level)" alt="" /></div>
    <div class="text">
      <h1>{{ player.name }}</h1>
      <p class="rank">
        {{ formatLevel(player.level) }}
        <template v-if="rank"><img :src="rank.image" alt="" />{{ rank.name }}</template>
      </p>
      <p v-if="player.created_at" class="since">
        Mitglied seit {{ memberSince }}, {{ daysSince }} Tage dabei
      </p>
    </div>
    <p v-if="player.rank <= TOP_TEN" class="percentile place" :class="`place-${player.rank}`">
      <strong><font-awesome-icon :icon="['fas', player.rank === 1 ? 'crown' : 'trophy']" /> Platz {{ player.rank }}</strong>
      aller Zeiten
    </p>
    <p v-else class="percentile"><strong>Top {{ percentile }} %</strong> aller Spieler</p>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Player } from '../../types/player';
import { getRank } from '../../services/cosmetics';
import { formatLevel, getLevelImage } from '../../services/format';

const TOP_TEN = 10;

const props = defineProps<{ player: Player }>();

const rank = computed(() => getRank(Number(props.player.division)));
const bestRank = computed(() => getRank(props.player.best_division_achieved));
const percentile = computed(() =>
  props.player.rank_percentage.toLocaleString('de-DE', { maximumFractionDigits: 1 })
);
const memberSince = computed(() =>
  new Date(props.player.created_at ?? 0).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
);
const daysSince = computed(() =>
  Math.floor((Date.now() - new Date(props.player.created_at ?? 0).getTime()) / 86400000)
);
</script>

<style scoped>
.player-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem 1.5rem;
  margin-bottom: 1.25rem;
  padding: 1.5rem;
  background: linear-gradient(
    100deg,
    color-mix(in srgb, var(--rank-color) 16%, var(--clr-surface)),
    var(--clr-surface) 55%
  );
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.badge {
  display: grid;
  place-items: center;
  width: 112px;
  height: 112px;
  border: 1px solid color-mix(in srgb, var(--rank-color) 60%, transparent);
  border-radius: 20px;
  background: var(--clr-surface-2);
  box-shadow: 0 0 28px -6px var(--rank-color);
}

.badge img {
  width: 92px;
  height: 92px;
  object-fit: contain;
}

.text {
  flex: 1 1 240px;
  min-width: 0;
}

h1 {
  color: var(--clr-text-primary);
  font-size: 1.9rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.rank {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.3rem;
  color: var(--clr-text-primary);
}

.rank img {
  width: 28px;
  height: 28px;
  margin-left: 0.6rem;
  object-fit: contain;
}

.since,
.percentile {
  color: var(--clr-muted);
  font-size: 0.93rem;
}

.since {
  margin-top: 0.3rem;
}

.percentile strong {
  display: block;
  color: var(--clr-primary-light);
  font-size: 1.7rem;
  font-variant-numeric: tabular-nums;
}

.percentile.place {
  --metal: var(--clr-primary-light);

  font-size: 1.05rem;
}

.place strong {
  color: var(--metal);
  font-size: 2.4rem;
}

.percentile.place-1 {
  --metal: var(--clr-place-1);
}

.percentile.place-2 {
  --metal: var(--clr-place-2);
}

.percentile.place-3 {
  --metal: var(--clr-place-3);
}

@media (max-width: 600px) {
  .player-header {
    padding: 1.1rem;
  }

  .badge {
    width: 84px;
    height: 84px;
  }

  .badge img {
    width: 68px;
    height: 68px;
  }

  .text {
    flex-basis: 160px;
  }

  h1 {
    font-size: 1.5rem;
  }
}
</style>

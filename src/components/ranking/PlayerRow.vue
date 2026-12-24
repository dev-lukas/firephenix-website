<template>
  <router-link :to="`/ranking/player-${player.id}`" class="player-row">
    <span class="rank" :class="[`place-${rank}`, { top: rank <= 10 }]">{{ rank }}</span>
    <img
      loading="lazy"
      :src="showDivision ? division.image : getLevelImage(player.level)"
      alt=""
    />
    <span class="who">
      <span class="name">{{ player.name }}</span>
      <span class="sub">
        {{ showDivision ? division.name : formatLevel(player.level) }}
      </span>
    </span>
    <span v-if="player.last_online" class="last" :class="{ online: isOnline }">
      {{ player.last_online }}
    </span>
    <span class="time">{{ formatTime(player.minutes) }}</span>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RANKS, getRank } from '../../services/cosmetics';
import { formatLevel, formatTime, getLevelImage } from '../../services/format';

export interface RankedPlayer {
  id: number | string;
  name: string;
  level: number;
  minutes: number;
  rank?: number;
  division?: number;
  last_online?: string;
}

const props = defineProps<{
  player: RankedPlayer;
  rank: number;
  showDivision?: boolean;
}>();

const division = computed(() => getRank(props.player.division ?? 1) ?? RANKS[0]);
const isOnline = computed(() => props.player.last_online === 'Online');
</script>

<style scoped>
.player-row {
  display: grid;
  grid-template-columns: 2.5rem 44px minmax(0, 1fr) 10rem 9rem;
  align-items: center;
  gap: 1rem;
  min-height: 68px;
  padding: 0.6rem 1.25rem;
  color: var(--clr-text-primary);
  transition: background 0.2s ease;
}

.player-row + .player-row {
  border-top: 1px solid var(--clr-line);
}

.player-row:hover {
  background: var(--clr-transparent-light);
  color: var(--clr-text-primary);
}

.player-row:focus-visible {
  outline-offset: -2px;
}

.rank {
  color: var(--clr-muted);
  font-size: 1.05rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.rank.top {
  color: var(--clr-primary-light);
  font-weight: 800;
}

.rank.place-1 {
  color: var(--clr-place-1);
}

.rank.place-2 {
  color: var(--clr-place-2);
}

.rank.place-3 {
  color: var(--clr-place-3);
}

img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.who {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.name {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub,
.last {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.last.online::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 0.45rem;
  border-radius: 50%;
  background: var(--clr-success);
}

.time {
  grid-column: -2;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

@media (max-width: 760px) {
  .player-row {
    grid-template-columns: 1.75rem 40px minmax(0, 1fr) auto;
    gap: 0 0.75rem;
    padding: 0.6rem 0.9rem;
  }

  img {
    width: 40px;
    height: 40px;
  }

  .rank,
  img,
  .who {
    grid-row: 1 / 3;
  }

  .time {
    grid-row: 1;
    align-self: end;
    font-size: 0.92rem;
  }

  .time:last-child:nth-child(4) {
    grid-row: 1 / 3;
    align-self: center;
  }

  .last {
    grid-column: -2;
    grid-row: 2;
    align-self: start;
    font-size: 0.8rem;
    text-align: right;
  }
}
</style>

<template>
  <div v-if="players.length" class="top-ten">
    <div class="podium">
      <div class="spotlight" aria-hidden="true"></div>
      <div class="haze" aria-hidden="true"></div>
      <router-link
        v-for="spot in podium"
        :key="spot.player.id"
        :to="`/ranking/player-${spot.player.id}`"
        class="podium-spot"
        :class="spot.place"
      >
        <span class="emblem">
          <svg v-if="spot.rank === 1" class="crown" viewBox="0 0 48 30" aria-hidden="true">
            <defs>
              <linearGradient id="crown-metal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fbf0d6" />
                <stop offset="0.5" stop-color="#d9b373" />
                <stop offset="1" stop-color="#80602f" />
              </linearGradient>
            </defs>
            <path
              fill="url(#crown-metal)"
              d="M5 24 2 8l11 7L24 1l11 14 11-7-3 16zM5.4 26h37.2v2.6H5.4z"
            />
          </svg>
          <img :src="imageOf(spot.player)" alt="" />
        </span>
        <span class="player-name">{{ spot.player.name }}</span>
        <span class="player-tier">{{ tierOf(spot.player) }}</span>
        <span class="podium-block">
          <span class="podium-rank">{{ spot.rank }}</span>
          <span class="player-time">{{ formatTime(spot.player.minutes) }}</span>
        </span>
      </router-link>
    </div>

    <div v-if="contenders.length" class="contenders" :style="{ '--count': contenders.length }">
      <router-link
        v-for="(player, index) in contenders"
        :key="player.id"
        :to="`/ranking/player-${player.id}`"
        class="contender"
      >
        <span class="rank">{{ index + 4 }}</span>
        <img :src="imageOf(player)" alt="" />
        <span class="who">
          <span class="name">{{ player.name }}</span>
          <span class="tier">{{ tierOf(player) }}</span>
        </span>
        <span class="time">{{ formatTime(player.minutes) }}</span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { RankedPlayer } from './PlayerRow.vue';
import { RANKS, getRank } from '../../services/cosmetics';
import { formatLevel, formatTime, getLevelImage } from '../../services/format';

const props = defineProps<{ players: RankedPlayer[]; showDivision?: boolean }>();

// Left to right: second, first, third
const PLACES = [
  { rank: 2, place: 'second' },
  { rank: 1, place: 'first' },
  { rank: 3, place: 'third' },
];

const podium = computed(() =>
  PLACES.filter(({ rank }) => props.players[rank - 1]).map((spot) => ({
    ...spot,
    player: props.players[spot.rank - 1],
  }))
);
const contenders = computed(() => props.players.slice(3, 10));

const divisionOf = (player: RankedPlayer) => getRank(player.division ?? 1) ?? RANKS[0];
const imageOf = (player: RankedPlayer) =>
  props.showDivision ? divisionOf(player).image : getLevelImage(player.level);
const tierOf = (player: RankedPlayer) =>
  props.showDivision ? divisionOf(player).name : formatLevel(player.level);
</script>

<style scoped>
.podium {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 400px) minmax(0, 340px);
  align-items: end;
  justify-content: center;
  padding: 3.5rem 1.5rem 0;
}

/* One soft light from above, wide enough to catch the places beside it */
.spotlight {
  position: absolute;
  top: -9rem;
  bottom: 0;
  left: 50%;
  width: min(900px, 100%);
  transform: translateX(-50%);
  background: conic-gradient(
    from 180deg at 50% 0%,
    rgba(255, 226, 178, 0.32),
    rgba(255, 214, 158, 0.11) 13deg,
    transparent 27deg 333deg,
    rgba(255, 214, 158, 0.11) 347deg,
    rgba(255, 226, 178, 0.32)
  );
  -webkit-mask: linear-gradient(180deg, transparent, #000 22%, #000 45%, transparent 96%);
  mask: linear-gradient(180deg, transparent, #000 22%, #000 45%, transparent 96%);
  filter: blur(16px);
  animation: breathe 9s ease-in-out infinite alternate;
  pointer-events: none;
}

.haze {
  position: absolute;
  inset: 45% 0 0;
  background:
    radial-gradient(ellipse 30% 46% at 50% 62%, rgba(255, 205, 140, 0.17), transparent),
    radial-gradient(ellipse 34% 34% at 27% 78%, rgba(190, 205, 225, 0.09), transparent),
    radial-gradient(ellipse 34% 30% at 74% 82%, rgba(205, 140, 100, 0.09), transparent);
  filter: blur(14px);
  animation: drift 16s ease-in-out infinite alternate;
  pointer-events: none;
}

.podium-spot {
  --metal: var(--clr-place-3);
  --metal-light: #e8c3a8;
  --metal-dark: #6d4631;
  --emblem: 150px;
  --delay: 0.05s;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--clr-text-primary);
  text-align: center;
}

.podium-spot.first {
  --metal: var(--clr-place-1);
  --metal-light: #fbf0d6;
  --metal-dark: #8a6a38;
  --emblem: 210px;
  --delay: 0.3s;
}

.podium-spot.second {
  --metal: var(--clr-place-2);
  --metal-light: #f3f6f9;
  --metal-dark: #68717b;
  --emblem: 165px;
  --delay: 0.17s;
}

.podium-spot:hover {
  color: var(--clr-text-primary);
}

.emblem {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--emblem);
  height: var(--emblem);
  animation: emblem-in 0.9s var(--transition-smooth) var(--delay) backwards;
}

.emblem img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  /* Slightly graded so bright emblems sit in the same light as the scene */
  filter: saturate(0.8) brightness(0.95) drop-shadow(0 14px 18px rgba(0, 0, 0, 0.45));
  transition: transform 0.5s var(--transition-smooth);
}

.podium-spot:hover .emblem img {
  transform: translateY(-6px);
}

.crown {
  position: absolute;
  top: -30px;
  width: 46px;
  filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.6));
}

/* Polished metal: light from above, darker towards the lower edge */
.player-name,
.podium-rank {
  background: linear-gradient(
    180deg,
    var(--metal-light) 12%,
    var(--metal) 52%,
    var(--metal-dark) 105%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.player-name {
  max-width: 100%;
  margin-top: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.first .player-name {
  font-size: 2.1rem;
}

.player-tier {
  margin-bottom: 1rem;
  color: #b9b9b9;
  font-size: 0.97rem;
}

/* One connected podium in the orange of the site */
.podium-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 112px;
  border-radius: 12px 12px 0 0;
  background: linear-gradient(180deg, rgba(249, 133, 0, 0.2), rgba(249, 133, 0, 0.05));
  animation: block-in 0.9s var(--transition-smooth) var(--delay) backwards;
}

.first .podium-block {
  height: 176px;
  background: linear-gradient(180deg, rgba(249, 133, 0, 0.36), rgba(249, 133, 0, 0.09));
}

.second .podium-block {
  height: 140px;
  border-top-right-radius: 0;
}

.third .podium-block {
  border-top-left-radius: 0;
}

.podium-rank {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1.1;
}

.first .podium-rank {
  font-size: 4.5rem;
}

.player-time {
  margin-top: 0.35rem;
  color: var(--clr-text-primary);
  font-variant-numeric: tabular-nums;
}

.first .player-time {
  font-size: 1.1rem;
}

.contenders {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--count), minmax(0, 1fr));
  background: var(--clr-surface);
  border-top: 1px solid var(--clr-line);
}

.contender {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.1rem 0.75rem 1.25rem;
  color: var(--clr-text-primary);
  text-align: center;
  transition: background 0.2s ease;
}

.contender + .contender {
  border-left: 1px solid var(--clr-line);
}

.contender:hover {
  background: var(--clr-primary-transparent);
  color: var(--clr-text-primary);
}

.contender:focus-visible {
  outline-offset: -3px;
}

.contender .rank {
  position: absolute;
  top: 0.8rem;
  left: 1rem;
  color: var(--clr-primary-light);
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;
}

.contender img {
  width: 76px;
  height: 76px;
  object-fit: contain;
}

.who {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 0.4rem;
}

.name {
  font-size: 1.05rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tier {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.contender .time {
  margin-top: 0.4rem;
  font-size: 0.95rem;
  font-variant-numeric: tabular-nums;
}

@keyframes breathe {
  from {
    opacity: 0.75;
  }
}

@keyframes drift {
  from {
    transform: translateX(-1.5%);
  }

  to {
    transform: translateX(1.5%);
  }
}

@keyframes emblem-in {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.85);
  }
}

@keyframes block-in {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
}

@media (max-width: 1100px) {
  .contenders {
    grid-template-columns: minmax(0, 1fr);
  }

  .contender {
    flex-direction: row;
    gap: 0.85rem;
    padding: 0.55rem 1.25rem;
    text-align: left;
  }

  .contender + .contender {
    border-top: 1px solid var(--clr-line);
    border-left: 0;
  }

  .contender .rank {
    position: static;
    width: 1.75rem;
    font-size: 1.2rem;
    text-align: center;
  }

  .contender img {
    width: 46px;
    height: 46px;
  }

  .who {
    flex: 1;
    min-width: 0;
    margin: 0;
  }

  .contender .time {
    margin: 0;
  }
}

@media (max-width: 760px) {
  .podium {
    padding-inline: 0.5rem;
  }

  .podium-spot {
    --emblem: 74px;
  }

  .podium-spot.first {
    --emblem: 104px;
  }

  .podium-spot.second {
    --emblem: 80px;
  }

  .crown {
    top: -20px;
    width: 30px;
  }

  .player-name,
  .first .player-name {
    font-size: 1.1rem;
  }

  .player-tier {
    margin-bottom: 0.6rem;
    font-size: 0.85rem;
  }

  .podium-rank,
  .first .podium-rank {
    font-size: 2.2rem;
  }

  .podium-block {
    height: 84px;
  }

  .second .podium-block {
    height: 100px;
  }

  .first .podium-block {
    height: 124px;
  }

  .player-time,
  .first .player-time {
    margin-top: 0.3rem;
    font-size: 0.8rem;
  }

  .contender {
    padding-inline: 0.9rem;
  }
}
</style>

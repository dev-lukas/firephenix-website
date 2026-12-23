<template>
  <div class="shop">
    <div class="shop-bar">
      <SegmentedTabs v-model="activeTab" :tabs="tabs" label="Kollektionen" />
      <p class="collected">
        <strong>{{ ownedCount }}</strong> von {{ totalCount }} Rüstungen gesammelt
      </p>
    </div>

    <Transition name="swap" mode="out-in">
      <!-- Armour collection -->
      <div v-if="collection && selected" :key="collection.season">
        <section
          class="stage"
          :class="[selectedState, { celebrating }]"
          :style="{ '--item-color': selected.rank.color }"
        >
          <img class="stage-backdrop" :src="collection.banner" alt="" />
          <div class="stage-shade"></div>

          <div class="stage-figure">
            <div class="stage-glow"></div>
            <Transition name="figure" mode="out-in">
              <img :key="selected.key" :src="selected.image" :alt="`${selected.name}, ${collection.title}`" />
            </Transition>
          </div>

          <div class="stage-info">
            <p class="stage-season">{{ collection.title }} · TTT Skin</p>
            <h3>{{ selected.name }}</h3>
            <p class="stage-rank">
              <img :src="selected.rank.image" alt="" />
              Belohnung für {{ selected.rank.name }}
            </p>

            <div class="stage-status">
              <template v-if="selectedState === 'owned'">
                <p class="status-line success">
                  <font-awesome-icon :icon="faCheckCircle" /> In deiner Sammlung
                </p>
                <p class="status-help">Du findest sie auf dem TTT Server in deinem Inventar.</p>
              </template>

              <template v-else-if="selectedState === 'claimable'">
                <p class="status-help">
                  Für die Übergabe musst du <strong>gerade auf dem TTT Server online</strong> sein.
                  <router-link to="/gameserver#ttt">Zum Server</router-link>
                </p>
                <button type="button" class="claim-button" :disabled="claiming" @click="claim">
                  <span v-if="claiming" class="spinner"></span>
                  {{ claiming ? 'Wird übergeben' : 'Freischalten' }}
                </button>
                <p v-if="claimError" class="status-line error" role="alert">
                  <font-awesome-icon :icon="faExclamationCircle" /> {{ claimError }}
                </p>
              </template>

              <template v-else-if="selectedState === 'secured'">
                <p class="status-line secured">
                  <font-awesome-icon :icon="faClock" /> Auf Kurs
                </p>
                <p class="status-help">
                  Halte {{ selected.rank.name }} bis zum Ende der Season am {{ seasonEndLabel }},
                  dann kannst du sie hier abholen.
                </p>
              </template>

              <template v-else-if="selectedState === 'locked'">
                <p class="status-line">
                  <font-awesome-icon :icon="faLock" /> Erreiche {{ selected.rank.name }}
                </p>
                <template v-if="isNextRank">
                  <div class="rank-bar"><span :style="{ width: `${rankProgress}%` }"></span></div>
                  <p class="status-help">
                    Noch {{ formatTime(user?.time_to_next_division ?? 0) }} Onlinezeit bis
                    {{ selected.rank.name }}. Die Season endet am {{ seasonEndLabel }}.
                  </p>
                </template>
                <p v-else class="status-help">
                  {{ currentRank ? `Du bist gerade ${currentRank.name}.` : 'Du hast noch keinen Rang.' }}
                  Die Season endet am {{ seasonEndLabel }}.
                </p>
              </template>

              <template v-else>
                <p class="status-line">
                  <font-awesome-icon :icon="faLock" /> Nicht erreicht
                </p>
                <p class="status-help">
                  {{ collection.title }} ist vorbei. Diese Rüstung ging an alle, die
                  {{ selected.rank.name }} erreicht haben.
                </p>
              </template>
            </div>
          </div>
        </section>

        <div class="items">
          <button
            v-for="skin in collection.skins"
            :key="skin.key"
            type="button"
            class="item"
            :class="[stateOf(skin), { selected: skin.key === selected.key }]"
            :style="{ '--item-color': skin.rank.color }"
            :aria-pressed="skin.key === selected.key"
            @click="select(skin)"
          >
            <span class="item-art">
              <img :src="skin.image" alt="" />
              <img class="item-rank" :src="skin.rank.image" alt="" />
            </span>
            <span class="item-name">{{ skin.rank.name }}</span>
            <span class="item-state">
              <font-awesome-icon :icon="STATES[stateOf(skin)].icon" />
              {{ STATES[stateOf(skin)].label }}
            </span>
          </button>
        </div>
      </div>

      <!-- Rank emblems -->
      <section v-else key="emblems" class="emblems">
        <p class="emblems-intro">
          Dein höchster abgeschlossener Season-Rang lässt dein Profil in seiner Farbe leuchten.
          Embleme schaltest du automatisch frei.
        </p>
        <ul class="emblem-grid">
          <li
            v-for="rank in RANKS"
            :key="rank.id"
            class="emblem"
            :class="{ reached: rank.id <= bestDivision, current: rank.id === bestDivision }"
            :style="{ '--item-color': rank.color }"
          >
            <img :src="rank.image" alt="" />
            <span class="emblem-name">{{ rank.name }}</span>
            <span class="emblem-state">
              {{ rank.id === bestDivision ? 'Aktiv' : rank.id < bestDivision ? 'Erreicht' : 'Noch offen' }}
            </span>
          </li>
        </ul>
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  faCheck,
  faCheckCircle,
  faClock,
  faExclamationCircle,
  faGift,
  faLock,
} from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import {
  RANKS,
  SEASONS,
  getBestDivision,
  getRank,
  getSeasonEnd,
  getSkinState,
  type SeasonCollection,
  type Skin,
  type SkinState,
} from '../../services/cosmetics';
import { sendProfileRequest } from '../../services/profileApi';
import SegmentedTabs from '../base/SegmentedTabs.vue';
import { useToast } from '../../composables/useToast';

const props = defineProps<{ user: UserProfile | null }>();
const emit = defineEmits<{ (e: 'reload-data'): void }>();
const { showToast } = useToast();

const STATES = {
  owned: { label: 'Gesammelt', icon: faCheck },
  claimable: { label: 'Abholbar', icon: faGift },
  secured: { label: 'Auf Kurs', icon: faClock },
  locked: { label: 'Gesperrt', icon: faLock },
  missed: { label: 'Verpasst', icon: faLock },
};

// Claims show up at once, without waiting for the profile to reload
const claimedKeys = ref<string[]>([]);
const stateOf = (skin: Skin): SkinState =>
  claimedKeys.value.includes(skin.key) ? 'owned' : getSkinState(skin, props.user);

const allSkins = SEASONS.flatMap((season) => season.skins);
const totalCount = allSkins.length;
const ownedCount = computed(
  () => allSkins.filter((skin) => stateOf(skin) === 'owned').length
);

const hasClaimable = (season: SeasonCollection) =>
  season.skins.some((skin) => stateOf(skin) === 'claimable');

const tabs = computed(() => [
  ...SEASONS.map((season) => ({
    id: String(season.season),
    label: season.title,
    dot: hasClaimable(season),
  })),
  { id: 'emblems', label: 'Rang-Embleme' },
]);

// Open where there is something to collect
const activeTab = ref(String((SEASONS.find(hasClaimable) ?? SEASONS[0]).season));
const collection = computed(() =>
  SEASONS.find((season) => String(season.season) === activeTab.value)
);

const pickDefault = (season: SeasonCollection): Skin =>
  season.skins.find((skin) => stateOf(skin) === 'claimable') ??
  season.skins.find((skin) => stateOf(skin) === 'locked') ??
  [...season.skins].reverse().find((skin) => stateOf(skin) !== 'missed') ??
  season.skins[season.skins.length - 1];

const selectedKeys = ref<Record<string, string>>({});
const selected = computed<Skin | undefined>(() => {
  const season = collection.value;
  if (!season) return undefined;
  return (
    season.skins.find((skin) => skin.key === selectedKeys.value[season.season]) ??
    pickDefault(season)
  );
});
const selectedState = computed<SkinState>(() =>
  selected.value ? stateOf(selected.value) : 'locked'
);

const select = (skin: Skin) => {
  selectedKeys.value = { ...selectedKeys.value, [skin.season]: skin.key };
};

const bestDivision = computed(() => getBestDivision(props.user));
const currentRank = computed(() => getRank(props.user?.division ?? 0));
const isNextRank = computed(
  () => selected.value?.tier === (props.user?.division ?? 0) + 1
);
const rankProgress = computed(() => {
  const done = props.user?.season_time ?? 0;
  const left = props.user?.time_to_next_division ?? 0;
  return done + left > 0 ? Math.floor((done / (done + left)) * 100) : 0;
});

const seasonEndLabel = getSeasonEnd().toLocaleDateString('de-DE', {
  day: 'numeric',
  month: 'long',
});

const formatTime = (minutes: number) =>
  minutes >= 60 ? `${Math.ceil(minutes / 60)} Stunden` : `${minutes} Minuten`;

const claiming = ref(false);
const claimError = ref('');
const celebrating = ref(false);

watch(() => selected.value?.key, () => {
  claimError.value = '';
  celebrating.value = false;
});

const claim = async () => {
  const skin = selected.value;
  if (!skin || claiming.value) return;
  // Pin the selection so the stage stays on this skin once it is owned
  select(skin);
  claiming.value = true;
  claimError.value = '';

  const result = await sendProfileRequest(
    'skins',
    { platform: 'garrysmod', season: skin.season, tier: skin.tier },
    'Freischalten fehlgeschlagen. Bitte versuche es später erneut.'
  );
  claiming.value = false;

  if (!result.ok) {
    if (selected.value?.key === skin.key) claimError.value = result.message;
    else showToast(result.message, 'error');
    return;
  }

  claimedKeys.value.push(skin.key);
  celebrating.value = selected.value?.key === skin.key;
  showToast(`${skin.name} gehört jetzt dir.`);
  emit('reload-data');
};
</script>

<style scoped>
.shop-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin-bottom: 1rem;
}

.collected {
  color: var(--clr-muted);
  font-size: 0.92rem;
}

.collected strong {
  color: var(--clr-text-primary);
}

/* Stage */
.stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  min-height: clamp(392px, 100vh - 508px, 600px);
  background: #0b0b0b;
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
  isolation: isolate;
}

.stage-backdrop {
  position: absolute;
  inset: 0;
  z-index: -3;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(6px) brightness(0.45);
  transform: scale(1.05);
}

.stage-shade {
  position: absolute;
  inset: 0;
  z-index: -2;
  background: linear-gradient(90deg, rgba(11, 11, 11, 0.25), rgba(11, 11, 11, 0.88) 60%);
}

.stage-figure {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 0;
}

.stage-glow {
  position: absolute;
  z-index: 1;
  inset: 0;
  background: radial-gradient(
    ellipse 50% 55% at 50% 55%,
    color-mix(in srgb, var(--item-color) 20%, transparent),
    transparent
  );
  mix-blend-mode: screen;
  pointer-events: none;
  transition: background 0.4s ease;
}

.stage-figure img {
  position: absolute;
  height: 106%;
  width: auto;
  max-width: none;
  /* The artwork has a dark square background: fade it into the stage */
  mask-image: radial-gradient(ellipse 44% 56% at 50% 50%, #000 45%, transparent 100%);
}

.stage.locked .stage-figure img,
.stage.missed .stage-figure img {
  filter: grayscale(0.85) brightness(0.55);
}

.stage-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2rem 2.25rem 2rem 0;
}

.stage-season {
  color: var(--clr-muted);
  font-size: 0.9rem;
}

.stage-info h3 {
  margin: 0.25rem 0 0.75rem;
  color: var(--clr-text-primary);
  font-size: 2rem;
  line-height: 1.15;
}

.stage-rank {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--clr-text-primary);
  font-size: 0.97rem;
}

.stage-rank img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.stage-status {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--clr-transparent-middle);
  min-height: 150px;
}

.status-line {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--clr-text-primary);
  font-weight: 600;
}

.status-line.success svg {
  color: var(--clr-success);
}

.status-line.secured svg {
  color: var(--clr-primary-light);
}

.status-line.error {
  margin-top: 0.9rem;
  color: var(--clr-danger);
  font-size: 0.92rem;
  font-weight: 500;
}

.status-help {
  margin-top: 0.5rem;
  color: #b5b5b5;
  font-size: 0.94rem;
  line-height: 1.5;
}

.stage-status > .status-help:first-child {
  margin-top: 0;
}

.status-help strong {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.claim-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-width: 220px;
  min-height: 48px;
  margin-top: 1.1rem;
  padding: 0.75rem 1.5rem;
  border: 0;
  border-radius: 10px;
  background: var(--clr-primary-light);
  color: #1a1208;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.15s ease;
}

.claim-button:hover:not(:disabled) {
  background: #ffbe75;
}

.claim-button:active:not(:disabled) {
  transform: scale(0.98);
}

.claim-button:disabled {
  opacity: 0.8;
  cursor: progress;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(26, 18, 8, 0.3);
  border-top-color: #1a1208;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.rank-bar {
  height: 8px;
  margin-top: 0.9rem;
  border-radius: 4px;
  background: var(--clr-transparent-middle);
  overflow: hidden;
}

.rank-bar span {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--clr-red), var(--clr-primary));
}

/* Unlock moment */
.stage.celebrating .stage-glow {
  animation: unlock-glow 1.4s var(--transition-smooth);
}

.stage.celebrating .stage-figure img {
  animation: unlock-figure 0.9s var(--transition-bounce);
}

@keyframes unlock-glow {
  25% {
    transform: scale(1.7);
    filter: brightness(2.4);
  }
}

@keyframes unlock-figure {
  0% {
    filter: brightness(2.2);
    transform: scale(0.94);
  }
}

/* Item row */
.items {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.item {
  display: flex;
  flex-direction: column;
  padding: 0 0 0.75rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 14px;
  overflow: hidden;
  color: var(--clr-text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    transform 0.2s var(--transition-smooth);
}

.item:hover {
  background: var(--clr-surface-2);
  transform: translateY(-2px);
}

.item.selected {
  border-color: var(--item-color);
  box-shadow: 0 0 0 1px var(--item-color);
}

.item-art {
  position: relative;
  display: block;
  height: clamp(116px, 8vw, 168px);
  margin-bottom: 0.65rem;
  background: #101010;
  overflow: hidden;
}

.item-art > img:first-child {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 14%;
  transition: transform 0.35s var(--transition-smooth);
}

.item:hover .item-art > img:first-child {
  transform: scale(1.05);
}

.item.locked .item-art > img,
.item.missed .item-art > img {
  filter: grayscale(1) brightness(0.5);
}

.item-rank {
  position: absolute;
  right: 8px;
  bottom: 8px;
  width: 32px;
  height: 32px;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.7));
}

.item-name,
.item-state {
  padding: 0 0.8rem;
}

.item-name {
  font-size: 0.97rem;
  font-weight: 600;
}

.item-state {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.15rem;
  color: var(--clr-muted);
  font-size: 0.83rem;
}

.item.owned .item-state svg {
  color: var(--clr-success);
}

.item.claimable .item-state,
.item.secured .item-state svg {
  color: var(--clr-primary-light);
}

.item.claimable .item-state {
  font-weight: 600;
}

/* Emblems */
.emblems {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.emblems-intro {
  max-width: 62ch;
  color: var(--clr-muted);
  line-height: 1.5;
}

.emblem-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1.5rem;
  list-style: none;
}

.emblem {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem 1rem 1.25rem;
  background: var(--clr-surface-2);
  border: 1px solid transparent;
  border-radius: 14px;
}

.emblem img {
  width: 104px;
  height: 104px;
  margin-bottom: 0.75rem;
  object-fit: contain;
  filter: grayscale(1) brightness(0.55);
}

.emblem.reached img {
  filter: none;
}

.emblem.current {
  border-color: var(--item-color);
  box-shadow: 0 0 26px -8px var(--item-color);
}

.emblem-name {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.emblem-state {
  margin-top: 0.15rem;
  color: var(--clr-muted);
  font-size: 0.85rem;
}

.emblem.current .emblem-state {
  color: var(--clr-primary-light);
  font-weight: 600;
}

/* Transitions */
.swap-enter-active,
.swap-leave-active,
.figure-enter-active,
.figure-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.22s var(--transition-smooth);
}

.swap-enter-from,
.swap-leave-to {
  opacity: 0;
}

.figure-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.figure-leave-to {
  opacity: 0;
  transform: translateX(-18px);
}

@media (max-width: 760px) {
  .stage {
    grid-template-columns: 1fr;
    grid-template-rows: 300px auto;
  }

  .stage-shade {
    background: linear-gradient(180deg, rgba(11, 11, 11, 0.2), rgba(11, 11, 11, 0.92) 55%);
  }

  .stage-info {
    padding: 1rem 1.25rem 1.5rem;
  }

  .stage-info h3 {
    font-size: 1.6rem;
  }

  .claim-button {
    width: 100%;
  }

  .items {
    grid-auto-flow: column;
    grid-auto-columns: 132px;
    grid-template-columns: none;
    overflow-x: auto;
    padding-bottom: 0.5rem;
    scroll-snap-type: x proximity;
  }

  .item {
    scroll-snap-align: start;
  }

  .item:hover {
    transform: none;
  }

  .emblem-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

<template>
  <SideNav
    :groups="groups"
    :active="active"
    label="Profilbereiche"
    :action="{ label: 'Abmelden', icon: faRightFromBracket }"
    @navigate="$emit('navigate', $event)"
    @action="$emit('logout')"
  >
    <div class="identity">
      <div class="identity-badge" :style="{ '--rank-color': bestRank?.color ?? 'transparent' }">
        <img v-if="user && user.level > 0" :src="levelImage" alt="" />
        <font-awesome-icon v-else :icon="faUser" />
      </div>
      <div class="identity-text">
        <p class="identity-name">{{ user?.name || 'Willkommen' }}</p>
        <p class="identity-rank">
          <template v-if="user && user.level > 0">
            {{ levelLabel }}<template v-if="rank"> · {{ rank.name }}</template>
          </template>
          <template v-else>Noch kein Account verbunden</template>
        </p>
      </div>
      <div v-if="user && user.level > 0" class="identity-progress">
        <div class="identity-bar"><span :style="{ width: `${progress}%` }"></span></div>
        <p>{{ progressLabel }}</p>
      </div>
    </div>
  </SideNav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { faRightFromBracket, faUser } from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import { formatLevel, getLevelImage } from '../../services/format';
import { getBestDivision, getRank } from '../../services/cosmetics';
import SideNav, { type SideNavGroup } from '../base/SideNav.vue';

const props = defineProps<{
  user: UserProfile | null;
  groups: SideNavGroup[];
  active: string;
}>();

defineEmits<{
  (e: 'navigate', section: string): void;
  (e: 'logout'): void;
}>();

const MAX_LEVEL = 25;

const level = computed(() => props.user?.level ?? 0);
const rank = computed(() => getRank(props.user?.division ?? 0));
const bestRank = computed(() => getRank(getBestDivision(props.user)));
const levelImage = computed(() => getLevelImage(level.value));

const levelLabel = computed(() => formatLevel(level.value));

const progress = computed(() => {
  if (!props.user || level.value >= MAX_LEVEL) return 100;
  const { total_time: done, time_to_next_level: left } = props.user;
  return done + left > 0 ? Math.floor((done / (done + left)) * 100) : 0;
});

const progressLabel = computed(() => {
  if (level.value >= MAX_LEVEL) return 'Höchstes Level erreicht';
  const left = props.user?.time_to_next_level ?? 0;
  const time = left >= 60 ? `${Math.ceil(left / 60)} Std` : `${left} Min`;
  return `Noch ${time} bis ${formatLevel(level.value + 1)}`;
});
</script>

<style scoped>
.identity {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 1rem 0.9rem;
  padding: 1.25rem;
  border-bottom: 1px solid var(--clr-line);
}

.identity-badge {
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: var(--clr-surface-2);
  border: 1px solid color-mix(in srgb, var(--rank-color) 60%, transparent);
  box-shadow: 0 0 18px -4px var(--rank-color);
  color: var(--clr-muted);
  font-size: 1.4rem;
}

.identity-badge img {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.identity-text {
  min-width: 0;
}

.identity-name {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity-rank,
.identity-progress p {
  color: var(--clr-muted);
  font-size: 0.85rem;
}

.identity-rank {
  margin-top: 0.15rem;
}

.identity-progress {
  grid-column: 1 / -1;
}

.identity-bar {
  height: 6px;
  margin-bottom: 0.45rem;
  border-radius: 3px;
  background: var(--clr-surface-3);
  overflow: hidden;
}

.identity-bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, var(--clr-primary), var(--clr-primary-light));
  transition: width 0.8s var(--transition-smooth);
}

@media (max-width: 960px) {
  .identity {
    grid-template-columns: auto minmax(0, 1fr) minmax(0, 1.2fr);
  }

  .identity-progress {
    grid-column: auto;
  }
}

@media (max-width: 600px) {
  .identity {
    grid-template-columns: auto 1fr;
  }

  .identity-progress {
    grid-column: 1 / -1;
  }
}
</style>

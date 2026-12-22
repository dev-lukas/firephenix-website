<template>
  <div class="overview">
    <div v-if="!user.level" class="callout">
      <div class="callout-icon"><font-awesome-icon :icon="faLink" /></div>
      <div class="callout-text">
        <h3>Verbinde deinen ersten Account</h3>
        <p>
          Sobald Discord oder TeamSpeak verbunden ist, sammelst du Zeit, Level
          und Belohnungen.
        </p>
      </div>
      <BaseButton variant="primary" @click="$emit('navigate', 'settings')">
        Account verbinden
      </BaseButton>
    </div>

    <template v-else>
      <div v-if="claimable > 0" class="callout reward">
        <div class="callout-skins">
          <span v-for="skin in claimableSkins" :key="skin.key">
            <img :src="skin.image" alt="" />
          </span>
        </div>
        <div class="callout-text">
          <h3>
            {{ claimable === 1 ? 'Eine Rüstung wartet' : `${claimable} Rüstungen warten` }}
            auf dich
          </h3>
          <p>Hol dir deine Season-Belohnung für den TTT Server ab.</p>
        </div>
        <BaseButton variant="primary" @click="$emit('navigate', 'cosmetics')">
          Ansehen
        </BaseButton>
      </div>

      <PlayerDashboard :user="user" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import { SEASONS, getSkinState } from '../../services/cosmetics';
import BaseButton from '../base/BaseButton.vue';
import PlayerDashboard from '../ranking/PlayerDashboard.vue';

const props = defineProps<{ user: UserProfile }>();
defineEmits<{ (e: 'navigate', section: string): void }>();

const claimableAll = computed(() =>
  SEASONS.flatMap((season) => season.skins).filter(
    (skin) => getSkinState(skin, props.user) === 'claimable'
  )
);
const claimable = computed(() => claimableAll.value.length);
const claimableSkins = computed(() => claimableAll.value.slice(0, 3));
</script>

<style scoped>
.callout {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
  padding: 1.1rem 1.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border-strong);
  border-radius: 16px;
}

.reward {
  background: linear-gradient(
    100deg,
    rgba(249, 133, 0, 0.18),
    var(--clr-surface) 55%
  );
}

.callout-icon {
  flex: 0 0 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--clr-primary-transparent);
  color: var(--clr-primary-light);
  font-size: 1.2rem;
}

.callout-skins {
  display: flex;
}

.callout-skins span {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  border: 2px solid var(--clr-surface);
  overflow: hidden;
}

.callout-skins span + span {
  margin-left: -14px;
}

/* Zoom in on helmet and shoulders */
.callout-skins img {
  display: block;
  width: 100%;
  transform: scale(2.5);
  transform-origin: 50% 9%;
}

.callout-text {
  flex: 1;
}

.callout h3 {
  color: var(--clr-text-primary);
  font-size: 1.05rem;
}

.callout p {
  margin-top: 0.2rem;
  color: var(--clr-muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

@media (max-width: 600px) {
  .callout {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

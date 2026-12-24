<template>
  <PageLayout>
    <router-link to="/ranking#all-time" class="back">Zur Rangliste</router-link>

    <LoadingSpinner v-if="loading && !player" class="loading" message="Profil wird geladen" />
    <ErrorDisplay v-else-if="error" :error="error" @retry="fetchPlayer" />

    <div v-else-if="player" :key="player.id" class="player">
      <PlayerHeader :player="player" />
      <PlayerDashboard :player="player" />
    </div>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { Player } from '../types/player';
import { useErrorHandling } from '../composables/useErrorHandling';
import ErrorDisplay from '../components/base/ErrorDisplay.vue';
import LoadingSpinner from '../components/base/LoadingSpinner.vue';
import PageLayout from '../components/base/PageLayout.vue';
import PlayerDashboard from '../components/ranking/PlayerDashboard.vue';
import PlayerHeader from '../components/ranking/PlayerHeader.vue';

const route = useRoute();
const player = ref<Player | null>(null);
const { error, loading, handleError } = useErrorHandling();
const playerId = computed(() => String(route.params.id ?? ''));

const fetchPlayer = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await fetch(`/api/ranking/profile?id=${playerId.value}`);
    if (!response.ok) throw new Error('Dieses Profil konnte nicht geladen werden.');
    player.value = await response.json();
  } catch (err) {
    handleError(err instanceof Error ? err : 'Dieses Profil konnte nicht geladen werden.');
  } finally {
    loading.value = false;
  }
};

watch(
  playerId,
  (id) => {
    if (!id) return;
    player.value = null;
    fetchPlayer();
  },
  { immediate: true }
);
</script>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.back::before {
  content: '‹';
  margin-right: 0.5rem;
}

.loading {
  padding-top: 20vh;
}
</style>

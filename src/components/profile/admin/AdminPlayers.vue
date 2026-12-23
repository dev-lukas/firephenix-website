<template>
  <div class="players" :class="{ 'has-player': playerId }">
    <aside class="card list">
      <AdminPlayerSearch
        ref="searchRef"
        filterable
        :selected="playerId"
        @select="playerId = $event.id"
      />
    </aside>

    <div class="player">
      <button type="button" class="back" @click="playerId = null">
        <font-awesome-icon :icon="faArrowLeft" /> Alle Spieler
      </button>
      <p v-if="error" class="card empty" role="alert">{{ error }}</p>
      <AdminPlayerDetails
        v-else-if="player"
        :key="player.id"
        :player="player"
        :revision="revision"
        :class="{ loading }"
        @action="action = $event"
      />
      <p v-else-if="!playerId" class="card empty">
        Wähle links einen Spieler aus.
      </p>
    </div>

    <AdminActionDialog
      v-if="player && action"
      :player="player"
      :action="action"
      @close="action = null"
      @done="onDone"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useToast } from '../../../composables/useToast';
import { adminFetch } from '../../../services/admin';
import type { PlayerAction, PlayerDetail } from '../../../types/admin';
import AdminActionDialog from './AdminActionDialog.vue';
import AdminPlayerDetails from './AdminPlayerDetails.vue';
import AdminPlayerSearch from './AdminPlayerSearch.vue';

const playerId = defineModel<number | null>({ required: true });

const { showToast } = useToast();
const searchRef = ref<InstanceType<typeof AdminPlayerSearch> | null>(null);
const player = ref<PlayerDetail | null>(null);
const action = ref<PlayerAction | null>(null);
const loading = ref(false);
const error = ref('');
// Tells the player's history to load again after a change
const revision = ref(0);

const load = async () => {
  const id = playerId.value;
  error.value = '';
  if (!id) {
    player.value = null;
    return;
  }
  loading.value = true;
  try {
    const data = await adminFetch<PlayerDetail>(`/api/admin/players/${id}`);
    if (id === playerId.value) player.value = data;
  } catch (reason) {
    if (id === playerId.value) error.value = (reason as Error).message;
  } finally {
    if (id === playerId.value) loading.value = false;
  }
};

watch(playerId, load, { immediate: true });

const onDone = async (message: string) => {
  showToast(message);
  revision.value++;
  searchRef.value?.reload();
  await load();
};
</script>

<style scoped>
.players {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  align-items: start;
  gap: 1.25rem;
}

.card {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.list {
  position: sticky;
  top: 84px;
  max-height: calc(100vh - 100px);
  padding: 0.9rem;
  overflow-y: auto;
  scrollbar-width: thin;
}

.empty {
  padding: 4rem 1.5rem;
  color: var(--clr-muted);
  text-align: center;
}

.loading {
  opacity: 0.55;
}

.back {
  display: none;
  min-height: 44px;
  margin-bottom: 0.5rem;
  border: 0;
  background: none;
  color: var(--clr-primary-light);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

/* Not enough room for both: show the list or the player */
@media (max-width: 1250px) {
  .players {
    grid-template-columns: minmax(0, 1fr);
  }

  .list {
    position: static;
    max-height: none;
  }

  .has-player .list,
  .players:not(.has-player) .player {
    display: none;
  }

  .back {
    display: block;
  }
}
</style>

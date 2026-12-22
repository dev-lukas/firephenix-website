<template>
  <section class="player-table">
    <div class="table-bar">
      <h2>{{ title }}</h2>
      <label class="search">
        <font-awesome-icon :icon="['fas', 'search']" />
        <input
          v-model="search"
          type="search"
          placeholder="Spieler suchen"
          aria-label="Spieler suchen"
          maxlength="255"
        />
      </label>
    </div>

    <div
      class="table-body"
      :class="{ refreshing: loading && players.length }"
      :aria-busy="loading"
    >
      <div v-if="error" class="table-message">
        <p>Die Rangliste konnte nicht geladen werden.</p>
        <BaseButton variant="primary" size="small" @click="fetchPage(page)">
          Erneut versuchen
        </BaseButton>
      </div>
      <div v-else-if="players.length" class="player-rows">
        <PlayerRow
          v-for="player in players"
          :key="player.id"
          :player="player"
          :rank="player.rank ?? 0"
          :show-division="showDivision"
        />
      </div>
      <p v-else class="table-message">
        {{ loading ? 'Rangliste wird geladen' : emptyMessage }}
      </p>
    </div>

    <div v-if="pages > 1 && !error" class="pagination">
      <button
        type="button"
        class="page-button previous"
        :disabled="page <= 1 || loading"
        @click="fetchPage(page - 1)"
      >
        Zurück
      </button>
      <label>
        Seite
        <select
          :value="page"
          @change="fetchPage(Number(($event.target as HTMLSelectElement).value))"
        >
          <option v-for="number in pages" :key="number" :value="number">{{ number }}</option>
        </select>
        von {{ pages }}
      </label>
      <button
        type="button"
        class="page-button next"
        :disabled="page >= pages || loading"
        @click="fetchPage(page + 1)"
      >
        Weiter
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import BaseButton from '../base/BaseButton.vue';
import PlayerRow, { type RankedPlayer } from './PlayerRow.vue';

const PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;

const props = defineProps<{
  title: string;
  endpoint: string;
  showDivision?: boolean;
}>();

const players = ref<RankedPlayer[]>([]);
const page = ref(1);
const pages = ref(1);
const search = ref('');
const loading = ref(false);
const error = ref(false);

const emptyMessage = computed(() =>
  search.value ? 'Kein Spieler mit diesem Namen gefunden.' : 'Noch keine Spieler in dieser Rangliste.'
);

let latestRequest = 0;

const fetchPage = async (target: number) => {
  const request = ++latestRequest;
  loading.value = true;
  error.value = false;
  try {
    const query = new URLSearchParams({
      page: String(target),
      limit: String(PAGE_SIZE),
      search: search.value.trim(),
    });
    const response = await fetch(`${props.endpoint}?${query}`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    // A slow older answer must not replace a newer one
    if (request !== latestRequest) return;
    players.value = data.players;
    pages.value = data.pages;
    page.value = data.page ?? target;
  } catch (err) {
    if (request !== latestRequest) return;
    console.error('Failed to load ranking:', err);
    error.value = true;
  } finally {
    if (request === latestRequest) loading.value = false;
  }
};

let searchTimer: number | undefined;
watch(search, () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => fetchPage(1), SEARCH_DELAY_MS);
});

onMounted(() => fetchPage(1));
onBeforeUnmount(() => window.clearTimeout(searchTimer));
</script>

<style scoped>
.player-table {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.table-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--clr-line);
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.search {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex: 0 1 300px;
  padding: 0 0.9rem;
  background: var(--clr-surface-2);
  border: 1px solid var(--clr-border);
  border-radius: 10px;
  color: var(--clr-muted);
}

.search:focus-within {
  border-color: var(--clr-primary-light);
}

.search input {
  flex: 1;
  min-width: 0;
  min-height: 42px;
  border: 0;
  outline: none;
  background: none;
  color: var(--clr-text-primary);
  font-size: 0.95rem;
}

.search input::placeholder {
  color: var(--clr-muted);
}

.table-body {
  container-type: inline-size;
  min-height: 200px;
  transition: opacity 0.2s ease;
}

/* Two halves of the page of players, so name and time stay close together */
@container (min-width: 1300px) {
  .player-rows {
    display: grid;
    grid-auto-flow: column;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(10, auto);
    column-gap: 1px;
    background: linear-gradient(var(--clr-line), var(--clr-line)) center / 1px 100% no-repeat;
  }

  .player-rows > :deep(:nth-child(11)) {
    border-top: 0;
  }
}

.refreshing {
  opacity: 0.5;
}

.table-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  min-height: 200px;
  padding: 2rem;
  color: var(--clr-muted);
  text-align: center;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  border-top: 1px solid var(--clr-line);
  color: var(--clr-muted);
  font-size: 0.93rem;
  white-space: nowrap;
}

.pagination select {
  min-height: 40px;
  margin: 0 0.3rem;
  padding: 0 0.5rem;
  border: 1px solid var(--clr-border);
  border-radius: 8px;
}

.page-button {
  min-height: 40px;
  padding: 0 1.1rem;
  border: 1px solid var(--clr-border);
  border-radius: 8px;
  background: var(--clr-surface-2);
  color: var(--clr-text-primary);
  font-size: 0.93rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.page-button:hover:not(:disabled) {
  background: var(--clr-primary-transparent);
}

.page-button:disabled {
  opacity: 0.4;
  cursor: default;
}

@media (max-width: 600px) {
  .search {
    flex: 1 1 100%;
  }
}
</style>

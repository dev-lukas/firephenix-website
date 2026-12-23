<template>
  <div class="search">
    <label class="search-field">
      <font-awesome-icon :icon="['fas', 'search']" />
      <input
        v-model="query"
        type="search"
        placeholder="Name oder ID"
        aria-label="Spieler suchen"
        autocomplete="off"
        @keydown.enter.prevent
      />
    </label>
    <SegmentedTabs
      v-if="filterable"
      v-model="filter"
      :tabs="FILTERS"
      label="Spieler filtern"
    />
    <p v-if="error" class="note error" role="alert">{{ error }}</p>
    <p v-else-if="loaded && !visible.length" class="note">
      {{ query.trim() ? 'Kein Spieler gefunden.' : 'Hier ist niemand.' }}
    </p>
    <ul v-else :class="{ loading }">
      <li v-for="player in visible" :key="player.id">
        <button
          type="button"
          :class="{ active: player.id === selected }"
          :aria-current="player.id === selected || undefined"
          @click="$emit('select', player)"
        >
          <img :src="getLevelImage(player.level)" alt="" />
          <span class="who">
            <strong>{{ player.name }}</strong>
            <small>
              {{ formatLevel(player.level) }} ·
              <span v-if="player.ranking_disabled" class="tag"
                >ausgeschlossen</span
              >
              <template v-else>{{ formatLastSeen(player.last_seen) }}</template>
            </small>
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { adminFetch, formatLastSeen } from '../../../services/admin';
import { formatLevel, getLevelImage } from '../../../services/format';
import type { PlayerSummary } from '../../../types/admin';
import SegmentedTabs from '../../base/SegmentedTabs.vue';

const props = defineProps<{
  selected?: number | null;
  exclude?: number;
  filterable?: boolean;
}>();

defineEmits<{ (e: 'select', player: PlayerSummary): void }>();

const FILTERS = [
  { id: 'all', label: 'Alle' },
  { id: 'excluded', label: 'Ausgeschlossen' },
];

const query = ref('');
const filter = ref('all');
const players = ref<PlayerSummary[]>([]);
const visible = computed(() =>
  players.value.filter((player) => player.id !== props.exclude)
);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

let request = 0;
const load = async () => {
  const current = ++request;
  loading.value = true;
  try {
    const params = new URLSearchParams({ q: query.value.trim() });
    if (filter.value !== 'all') params.set('filter', filter.value);
    const data = await adminFetch<{ players: PlayerSummary[] }>(
      `/api/admin/players/search?${params}`
    );
    // A slow answer must not replace the result of a newer search
    if (current !== request) return;
    players.value = data.players;
    error.value = '';
  } catch (reason) {
    if (current === request) error.value = (reason as Error).message;
  } finally {
    if (current === request) {
      loading.value = false;
      loaded.value = true;
    }
  }
};

let timer: number | undefined;
watch(query, () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(load, 300);
});
watch(filter, load);
onMounted(load);
onBeforeUnmount(() => window.clearTimeout(timer));

defineExpose({ reload: load });
</script>

<style scoped>
.search {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.search-field {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0 0.9rem;
  border: 1px solid var(--clr-transparent-middle);
  border-radius: 10px;
  background: var(--clr-background);
  color: var(--clr-muted);
}

.search-field:focus-within {
  border-color: var(--clr-primary-light);
}

input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  border: 0;
  outline: 0 !important;
  background: none;
  color: var(--clr-text-primary);
  font: inherit;
}

.search :deep(.segmented) {
  width: 100%;
}

.search :deep(.segmented button) {
  flex: 1;
}

ul {
  list-style: none;
  transition: opacity 0.15s ease;
}

ul.loading {
  opacity: 0.55;
}

li button {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  min-height: 58px;
  padding: 0.4rem 0.7rem;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--clr-text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

li button:hover {
  background: var(--clr-transparent-light);
}

li button.active {
  background: var(--clr-primary-transparent);
}

li img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.who {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.who strong {
  display: block;
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.who small {
  color: var(--clr-muted);
  font-size: 0.85rem;
}

.tag {
  color: var(--clr-danger);
}

.note {
  padding: 1rem 0.7rem;
  color: var(--clr-muted);
}

.error {
  color: var(--clr-danger);
}
</style>

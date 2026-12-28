<template>
  <div class="log">
    <p v-if="error" class="note error" role="alert">{{ error }}</p>
    <p v-else-if="loaded && !entries.length" class="note">
      Noch keine Einträge.
    </p>
    <ol v-else>
      <li v-for="{ entry, text } in rows" :key="entry.id">
        <time :datetime="entry.created_at ?? undefined">{{
          formatDate(entry.created_at, true)
        }}</time>
        <div class="what">
          <p>
            <strong>{{ text.title }}</strong>
            <span v-if="text.error" class="failed">fehlgeschlagen</span>
          </p>
          <p v-if="text.change">{{ text.change }}</p>
          <p v-if="text.error" class="error">{{ text.error }}</p>
          <p v-if="text.reason" class="reason">Grund: {{ text.reason }}</p>
        </div>
        <p v-if="!playerId" class="player">
          <button
            v-if="entryPlayerId(entry)"
            type="button"
            @click="$emit('open-player', entryPlayerId(entry)!)"
          >
            {{ entry.player_name ?? `Spieler #${entryPlayerId(entry)}` }}
          </button>
          <template v-else>{{
            entry.player_name ?? entry.target_identifiers.steam_id64
          }}</template>
        </p>
        <p class="admin">
          {{
            entry.admin_steam_id === 'server'
              ? 'vom Server gemeldet'
              : `von ${entry.admin_name ?? entry.admin_steam_id}`
          }}
        </p>
      </li>
    </ol>
    <button
      v-if="hasMore"
      type="button"
      class="more"
      :disabled="loading"
      @click="load(true)"
    >
      Ältere anzeigen
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { adminFetch, describeEntry, formatDate } from '../../../services/admin';
import type { AuditEntry } from '../../../types/admin';

const props = defineProps<{ playerId?: number; revision?: number }>();
defineEmits<{ (e: 'open-player', id: number): void }>();

const entries = ref<AuditEntry[]>([]);
const rows = computed(() =>
  entries.value.map((entry) => ({ entry, text: describeEntry(entry) }))
);
const hasMore = ref(false);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

const entryPlayerId = ({ player_id, target_identifiers: target }: AuditEntry) =>
  player_id ?? (Number(target.user_id ?? target.source_user_id) || null);

const load = async (older = false) => {
  loading.value = true;
  try {
    const params = new URLSearchParams({ limit: props.playerId ? '5' : '25' });
    if (props.playerId) params.set('user_id', String(props.playerId));
    if (older) params.set('before', String(entries.value.at(-1)?.id));
    const data = await adminFetch<{
      entries: AuditEntry[];
      has_more: boolean;
    }>(`/api/admin/audit-log?${params}`);
    entries.value = older ? [...entries.value, ...data.entries] : data.entries;
    hasMore.value = data.has_more;
    error.value = '';
  } catch (reason) {
    error.value = (reason as Error).message;
  } finally {
    loading.value = false;
    loaded.value = true;
  }
};

onMounted(() => load());
watch(
  () => props.revision,
  () => load()
);
</script>

<style scoped>
.log {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

ol {
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr) minmax(0, 220px) minmax(0, 200px);
  gap: 0.25rem 1.5rem;
  padding: 0.9rem 1.5rem;
  line-height: 1.5;
}

/* Without the player column */
li:not(:has(.player)) {
  grid-template-columns: 170px minmax(0, 1fr) minmax(0, 200px);
}

li + li {
  border-top: 1px solid var(--clr-line);
}

time,
.admin,
.reason {
  color: var(--clr-muted);
}

.what {
  color: var(--clr-text-primary);
  overflow-wrap: anywhere;
}

.failed {
  margin-left: 0.6rem;
}

.failed,
.error {
  color: var(--clr-danger);
}

.player {
  color: var(--clr-text-primary);
}

.player,
.admin {
  overflow-wrap: anywhere;
}

.player button,
.more {
  border: 0;
  background: none;
  color: var(--clr-primary-light);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.player button:hover {
  text-decoration: underline;
}

.more {
  width: 100%;
  display: block;
  min-height: 48px;
  border-top: 1px solid var(--clr-line);
  text-align: center;
}

.more:hover {
  background: var(--clr-transparent-light);
}

.note {
  padding: 1.25rem 1.5rem;
  color: var(--clr-muted);
}

.note.error {
  color: var(--clr-danger);
}

@media (max-width: 1100px) {
  li,
  li:not(:has(.player)) {
    grid-template-columns: minmax(0, 1fr) auto;
    padding-inline: 1.1rem;
  }

  .what {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  time {
    text-align: right;
  }

  li:has(.player) .admin {
    grid-column: 1;
  }

  li:has(.player) time {
    grid-row: 3;
    grid-column: 2;
  }

  .player {
    grid-column: 1 / -1;
  }
}
</style>

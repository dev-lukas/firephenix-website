<template>
  <div class="server">
    <section class="card status">
      <p class="state" :class="state">
        <span aria-hidden="true"></span>{{ STATE_LABELS[state] }}
      </p>
      <dl>
        <div>
          <dt>Spieler</dt>
          <dd>
            {{
              state === 'online'
                ? `${playerCount} von ${status?.players?.max ?? '?'}`
                : '–'
            }}
          </dd>
        </div>
        <div>
          <dt>Map</dt>
          <dd>{{ (state === 'online' && status?.current_map) || '–' }}</dd>
        </div>
        <div>
          <dt>Stand</dt>
          <dd>{{ checkedAt || '–' }}</dd>
        </div>
      </dl>
      <p v-if="waitingFor" class="waiting" role="status">
        Befehl gesendet. Der Server braucht einen Moment, die Anzeige
        aktualisiert sich von selbst.
      </p>
      <p v-else-if="error" class="error" role="alert">{{ error }}</p>
    </section>

    <section class="card">
      <button
        v-for="item in commands"
        :key="item.id"
        type="button"
        class="command"
        :disabled="!!waitingFor || !item.states.includes(state)"
        @click="command = item"
      >
        <font-awesome-icon :icon="item.icon" fixed-width />
        <span>
          <strong>{{ item.label }}</strong>
          <small>{{ item.info }}</small>
        </span>
      </button>
    </section>

    <AdminDialog
      v-if="command"
      :title="`TTT Server ${command.verb}?`"
      :confirm-label="command.label"
      :danger="command.id !== 'start'"
      :submit="run"
      @close="command = null"
    >
      <p class="question">
        {{ command.info }}.
        <strong v-if="command.id !== 'start' && playerCount">
          Gerade
          {{
            playerCount === 1
              ? 'spielt 1 Person'
              : `spielen ${playerCount} Leute`
          }}, sie fliegen vom Server.
        </strong>
      </p>
    </AdminDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  faPlay,
  faRotateRight,
  faStop,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { useToast } from '../../../composables/useToast';
import { adminFetch } from '../../../services/admin';
import { useAuthStore } from '../../../services/auth';
import type { TttStatus } from '../../../types/admin';
import AdminDialog from './AdminDialog.vue';

type State = 'online' | 'offline' | 'unknown' | 'loading';

const STATE_LABELS: Record<State, string> = {
  online: 'Online',
  offline: 'Offline',
  unknown: 'Zustand unbekannt',
  loading: 'Wird geprüft …',
};

interface Command {
  id: 'start' | 'restart' | 'stop';
  label: string;
  verb: string;
  info: string;
  icon: IconDefinition;
  states: State[];
}

const COMMANDS: Command[] = [
  {
    id: 'start',
    label: 'Starten',
    verb: 'starten',
    info: 'Fährt den Server hoch',
    icon: faPlay,
    states: ['offline', 'unknown'],
  },
  {
    id: 'restart',
    label: 'Neu starten',
    verb: 'neu starten',
    info: 'Hilft, wenn er hängt oder nach Updates',
    icon: faRotateRight,
    // Also when offline: a hanging server does not answer anymore
    states: ['online', 'offline', 'unknown'],
  },
  {
    id: 'stop',
    label: 'Stoppen',
    verb: 'stoppen',
    info: 'Bleibt aus, bis ihn jemand wieder startet',
    icon: faStop,
    states: ['online', 'unknown'],
  },
];

const POLL_MS = 30_000;
const WAITING_POLL_MS = 5_000;
const WAITING_MAX_MS = 180_000;

const { showToast } = useToast();
const authStore = useAuthStore();
const commands = computed(() =>
  COMMANDS.filter(({ id }) => authStore.isAdmin || id === 'restart')
);
const status = ref<TttStatus | null>(null);
const checkedAt = ref('');
const error = ref('');
const command = ref<Command | null>(null);
const waitingFor = ref<{ state: State; since: number; left: boolean } | null>(
  null
);

const state = computed<State>(() => {
  if (!status.value) return error.value ? 'unknown' : 'loading';
  const value = status.value.status;
  return value === 'online' || value === 'offline' ? value : 'unknown';
});
const playerCount = computed(() => status.value?.players?.current ?? 0);

let timer: number | undefined;
let active = true;

const refresh = async () => {
  window.clearTimeout(timer);
  try {
    status.value = await adminFetch<TttStatus>('/api/gameservers/ttt/status');
    checkedAt.value = new Date().toLocaleTimeString('de-DE');
    error.value = '';
  } catch (reason) {
    error.value = (reason as Error).message;
  }
  const waiting = waitingFor.value;
  if (waiting) {
    if (state.value !== 'online') waiting.left = true;
    const expired = Date.now() - waiting.since > WAITING_MAX_MS;
    if ((state.value === waiting.state && waiting.left) || expired) {
      waitingFor.value = null;
    }
  }
  if (active) {
    timer = window.setTimeout(
      refresh,
      waitingFor.value ? WAITING_POLL_MS : POLL_MS
    );
  }
};

const run = async () => {
  const { id } = command.value!;
  await adminFetch(`/api/gameservers/ttt/${id}`, {});
  showToast('Befehl an den TTT Server gesendet.');
  // The restart has worked once the server was away and is back
  waitingFor.value = {
    state: id === 'stop' ? 'offline' : 'online',
    since: Date.now(),
    left: id === 'start',
  };
  refresh();
};

onMounted(refresh);
onBeforeUnmount(() => {
  active = false;
  window.clearTimeout(timer);
});
</script>

<style scoped>
.server {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 1.25rem;
  max-width: 1400px;
}

.card {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.status {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.5rem;
  padding: 1.75rem;
}

.state {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  color: var(--clr-text-primary);
  font-size: 1.6rem;
  font-weight: 700;
}

.state span {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--clr-muted);
}

.state.online span {
  background: var(--clr-success);
}

.state.offline span {
  background: var(--clr-danger);
}

dl {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 3rem;
}

dt {
  color: var(--clr-muted);
  font-size: 0.9rem;
}

dd {
  color: var(--clr-text-primary);
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.waiting {
  color: var(--clr-primary-light);
  line-height: 1.5;
}

.error {
  color: var(--clr-danger);
}

.command {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  min-height: 76px;
  padding: 0.75rem 1.5rem;
  border: 0;
  background: none;
  color: var(--clr-primary-light);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.command + .command {
  border-top: 1px solid var(--clr-line);
}

.command:hover:not(:disabled) {
  background: var(--clr-transparent-light);
}

.command:focus-visible {
  outline-offset: -3px !important;
}

.command strong {
  display: block;
  color: var(--clr-text-primary);
  font-weight: 600;
}

.command small {
  color: var(--clr-muted);
  font-size: 0.9rem;
}

.command:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.question {
  color: var(--clr-muted);
  line-height: 1.6;
}

.question strong {
  color: var(--clr-text-primary);
}

@media (max-width: 900px) {
  .server {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

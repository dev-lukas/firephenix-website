<template>
  <p v-if="!data" class="muted" role="status">
    {{ error || 'Wird geladen …' }}
  </p>
  <AdminGameSettings
    v-else-if="settingsFor"
    :game="settingsFor.id"
    :name="settingsFor.name"
    @close="closeSettings"
  />
  <div v-else class="admin-community">
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="grid">
      <section class="card">
        <h2>Spiel</h2>
        <p class="muted">
          {{ STATUS[data.server.status] }}, Spieler: {{ data.server.players }}.
          Letzte Meldung:
          {{
            data.reported_at ? formatDate(data.reported_at, true) : 'noch keine'
          }}
          <template v-if="data.server.sleeps_from">
            <br />{{ formatSleepsFrom(data.server.sleeps_from) }}
          </template>
        </p>
        <div v-if="authStore.isAdmin || !asleep" class="actions">
          <button
            v-if="!asleep"
            type="button"
            :disabled="!lastGame || lastGame.restart === 'running'"
            @click="
              dialog = {
                title: `${lastGame?.name} neu starten?`,
                text: `Das Spiel wird gespeichert, gesichert und startet neu. Das dauert ein paar Minuten.${playing}`,
                label: 'Neu starten',
                danger: data.server.players > 0,
                path: 'restart',
                body: {},
              }
            "
          >
            {{
              lastGame?.restart === 'running' ? 'Startet neu …' : 'Neu starten'
            }}
          </button>
          <button
            v-if="authStore.isAdmin && asleep"
            type="button"
            :disabled="!lastGame"
            @click="
              dialog = {
                title: 'Server einschalten?',
                text: `Er startet ohne Abstimmung mit ${lastGame?.name} und schaltet sich ab, wenn ihn niemand nutzt.`,
                label: 'Einschalten',
                path: 'power',
                body: { on: true },
              }
            "
          >
            Einschalten
          </button>
          <button
            v-else-if="authStore.isAdmin"
            type="button"
            class="danger"
            @click="
              dialog = {
                title: 'Server ausschalten?',
                text: `Das Spiel wird gespeichert und der Server bleibt aus, bis ein Spiel gewählt wird.${playing}`,
                label: 'Ausschalten',
                danger: true,
                path: 'power',
                body: { on: false },
              }
            "
          >
            Ausschalten
          </button>
        </div>
        <ul>
          <li v-for="game in data.games" :key="game.id">
            <span>
              <strong>{{ game.name }}</strong>
              <small v-if="game.id === data.server.game?.id">Läuft</small>
              <small v-else-if="!asleep && game.id === data.desired_game">
                Wird gestartet
              </small>
              <small v-if="game.restart === 'failed'" class="error">
                Neustart hat nicht geklappt
              </small>
              <small
                v-else-if="game.settings_status === 'failed'"
                class="error"
              >
                Startet nicht mit den neuen Einstellungen
              </small>
              <small v-else-if="game.changed_settings" class="changed">
                {{ game.changed_settings }}
                {{ game.changed_settings === 1 ? 'Wert' : 'Werte' }} geändert
              </small>
            </span>
            <span class="actions">
              <button
                v-if="game.has_settings"
                type="button"
                @click="settingsFor = game"
              >
                Einstellungen
              </button>
              <button
                v-if="authStore.isAdmin && game.has_world"
                type="button"
                @click="
                  dialog = {
                    title: `${game.name} mit neuer Welt starten?`,
                    text: `Alle fangen bei null an. Die alte Welt wird vorher gesichert und kann zurückgeholt werden.${asleep ? '' : playing}`,
                    label: 'Neue Welt anfangen',
                    danger: true,
                    path: 'game',
                    body: { game: game.id, new_world: true },
                  }
                "
              >
                Neue Welt
              </button>
              <button
                v-if="authStore.isAdmin && asleep"
                type="button"
                @click="
                  dialog = {
                    title: `${game.name} starten?`,
                    text: 'Der Server geht ohne Abstimmung mit diesem Spiel an.',
                    label: 'Starten',
                    path: 'game',
                    body: { game: game.id },
                  }
                "
              >
                Starten
              </button>
              <button
                v-else-if="authStore.isAdmin"
                type="button"
                :disabled="game.id === data.desired_game"
                @click="
                  dialog = {
                    title: `Zu ${game.name} wechseln?`,
                    text: `Das laufende Spiel wird gespeichert und beendet.${playing}`,
                    label: 'Wechseln',
                    danger: data.server.players > 0,
                    path: 'game',
                    body: { game: game.id },
                  }
                "
              >
                Wechseln
              </button>
            </span>
          </li>
        </ul>
      </section>

      <section class="card">
        <h2>Abstimmung</h2>
        <template v-if="data.vote">
          <p class="muted">
            {{ data.vote.group?.name ?? 'Nächstes Spiel' }}:
            {{ formatRemaining(data.vote.ends_at) }}, Teilnehmer:
            {{ data.vote.voters }}
          </p>
          <ul>
            <li v-for="option in data.vote.options" :key="option.id">
              <strong>{{ option.name }}</strong>
              <span class="muted">{{ option.votes }}</span>
            </li>
            <template v-if="data.vote.world">
              <li>
                <strong>Alte Welt</strong>
                <span class="muted">{{ data.vote.world.keep }}</span>
              </li>
              <li>
                <strong>Neue Welt</strong>
                <span class="muted">{{ data.vote.world.new }}</span>
              </li>
            </template>
          </ul>
          <div v-if="authStore.isAdmin" class="actions">
            <button
              type="button"
              @click="
                dialog = {
                  title: 'Abstimmung jetzt auszählen?',
                  text: 'Das Ergebnis gilt sofort, danach kann niemand mehr abstimmen.',
                  label: 'Auszählen',
                  path: 'vote',
                  body: { action: 'finish' },
                }
              "
            >
              Jetzt auszählen
            </button>
            <button
              type="button"
              class="danger"
              @click="
                dialog = {
                  title: 'Abstimmung abbrechen?',
                  text: 'Alle Stimmen gehen verloren und nichts ändert sich.',
                  label: 'Abbrechen und verwerfen',
                  danger: true,
                  path: 'vote',
                  body: { action: 'cancel' },
                }
              "
            >
              Abbrechen
            </button>
          </div>
        </template>
        <template v-else>
          <p class="muted">
            Gerade läuft keine. {{ data.requests.count }} von
            {{ data.requests.needed }} wollen eine.
          </p>
          <div v-if="authStore.isAdmin" class="actions">
            <button
              type="button"
              :disabled="data.options.length < 2"
              @click="
                dialog = {
                  title: 'Abstimmung starten?',
                  text: `Sie läuft ${asleep ? 'zwei' : 'drei'} Tage und das Gewinnerspiel startet danach von selbst.`,
                  label: 'Starten',
                  path: 'vote',
                  body: { action: 'start' },
                }
              "
            >
              Abstimmung starten
            </button>
          </div>
        </template>
      </section>
    </div>

    <section class="card">
      <h2>Minecraft Whitelist</h2>
      <p v-if="!data.minecraft_accounts.length" class="muted">
        Noch niemand hat einen Namen eingetragen.
      </p>
      <ul v-else>
        <li v-for="account in data.minecraft_accounts" :key="account.steam_id">
          <span>
            <strong>{{ account.name }}</strong>
            <small v-if="account.blocked" class="error">Gesperrt</small>
            <small v-else-if="!account.confirmed">Noch nicht bestätigt</small>
            <button
              v-if="account.user_id"
              type="button"
              class="link"
              @click="$emit('open-player', account.user_id)"
            >
              {{ account.user_name ?? `#${account.user_id}` }}
            </button>
          </span>
          <small v-if="account.protected">Team</small>
          <span v-else class="actions">
            <button type="button" @click="askAccount(account)">
              {{ account.blocked ? 'Entsperren' : 'Sperren' }}
            </button>
            <button
              type="button"
              class="danger"
              @click="
                dialog = {
                  title: `${account.name} entfernen?`,
                  text: 'Der Account fliegt von der Whitelist, kann aber neu eingetragen werden.',
                  label: 'Entfernen',
                  danger: true,
                  path: 'minecraft',
                  body: { action: 'remove', steam_id: account.steam_id },
                }
              "
            >
              Entfernen
            </button>
          </span>
        </li>
      </ul>
    </section>

    <AdminDialog
      v-if="dialog"
      :title="dialog.title"
      :confirm-label="dialog.label"
      :danger="dialog.danger"
      :submit="run"
      @close="dialog = null"
    >
      <p class="muted">{{ dialog.text }}</p>
    </AdminDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useToast } from '../../../composables/useToast';
import { adminFetch, formatDate } from '../../../services/admin';
import { useAuthStore } from '../../../services/auth';
import {
  formatRemaining,
  formatSleepsFrom,
} from '../../../services/communityServer';
import type { AdminCommunityServer } from '../../../types/communityServer';
import AdminDialog from './AdminDialog.vue';
import AdminGameSettings from './AdminGameSettings.vue';

defineEmits<{ (e: 'open-player', id: number): void }>();

interface Dialog {
  title: string;
  text: string;
  label: string;
  danger?: boolean;
  path: 'game' | 'power' | 'restart' | 'vote' | 'minecraft';
  body: Record<string, unknown>;
}

const URL = '/api/admin/community-server';
const REFRESH_MS = 15_000;
const STATUS = {
  online: 'Online',
  starting: 'Startet gerade',
  offline: 'Offline',
  sleeping: 'Ausgeschaltet',
};

const { showToast } = useToast();
const authStore = useAuthStore();
const data = ref<AdminCommunityServer | null>(null);
const error = ref('');
const dialog = ref<Dialog | null>(null);
const settingsFor = ref<AdminCommunityServer['games'][number] | null>(null);

const asleep = computed(() => data.value?.server.status === 'sleeping');
const lastGame = computed(() =>
  data.value?.games.find((game) => game.id === data.value?.desired_game)
);

const playing = computed(() => {
  const count = data.value?.server.players ?? 0;
  if (!count) return '';
  return count === 1
    ? ' Gerade spielt 1 Person, sie fliegt vom Server.'
    : ` Gerade spielen ${count} Leute, sie fliegen vom Server.`;
});

const askAccount = (
  account: AdminCommunityServer['minecraft_accounts'][number]
) => {
  dialog.value = {
    title: `${account.name} ${account.blocked ? 'entsperren' : 'sperren'}?`,
    text: account.blocked
      ? 'Der Account kommt wieder auf die Whitelist.'
      : 'Der Account fliegt von der Whitelist, und das Profil kann keinen anderen eintragen.',
    label: account.blocked ? 'Entsperren' : 'Sperren',
    danger: !account.blocked,
    path: 'minecraft',
    body: {
      action: account.blocked ? 'unblock' : 'block',
      steam_id: account.steam_id,
    },
  };
};

let latest = 0;
const refresh = async () => {
  const id = ++latest;
  try {
    const answer = await adminFetch<AdminCommunityServer>(URL);
    if (id !== latest) return;
    data.value = answer;
    error.value = '';
  } catch (reason) {
    if (id === latest) error.value = (reason as Error).message;
  }
};

const closeSettings = () => {
  settingsFor.value = null;
  refresh();
};

const run = async () => {
  const { path, body } = dialog.value!;
  const answer = await adminFetch<AdminCommunityServer>(`${URL}/${path}`, body);
  latest++;
  data.value = answer;
  showToast('Erledigt.');
};

let timer: number | undefined;
onMounted(() => {
  refresh();
  timer = window.setInterval(refresh, REFRESH_MS);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<style scoped>
.admin-community {
  display: grid;
  gap: 1.25rem;
  max-width: 1400px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.card {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.muted {
  margin-top: 0.3rem;
  color: var(--clr-muted);
  line-height: 1.5;
}

.error {
  color: var(--clr-danger);
}

ul {
  margin-top: 0.75rem;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  min-height: 56px;
  padding: 0.4rem 0;
}

li + li {
  border-top: 1px solid var(--clr-line);
}

li strong {
  color: var(--clr-text-primary);
  font-weight: 600;
}

small {
  margin-left: 0.6rem;
  color: var(--clr-primary-light);
  font-size: 0.88rem;
}

small.error {
  color: var(--clr-danger);
}

small.changed {
  color: var(--clr-muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.card > .actions {
  margin-top: 1rem;
}

button {
  min-height: 40px;
  padding: 0 1rem;
  border: 1px solid var(--clr-border-strong);
  border-radius: 8px;
  background: var(--clr-surface-2);
  color: var(--clr-text-primary);
  font: inherit;
  font-size: 0.92rem;
  cursor: pointer;
}

button:hover:not(:disabled) {
  border-color: var(--clr-primary);
}

button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

button.danger {
  color: var(--clr-danger);
}

button.link {
  border: 0;
  background: none;
  color: var(--clr-muted);
  text-decoration: underline;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

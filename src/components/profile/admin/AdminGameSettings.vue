<template>
  <section class="settings">
    <header>
      <button type="button" class="back" @click="leave">
        <font-awesome-icon :icon="faArrowLeft" />
        Zurück
      </button>
      <h2>{{ name }}: Einstellungen</h2>
      <p v-if="data" class="status" :class="data.status" role="status">
        {{ statusText }}
      </p>
    </header>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="!data && !error" class="muted" role="status">Wird geladen …</p>

    <form v-if="data" id="game-settings" novalidate @submit.prevent="save">
      <div class="groups">
        <fieldset v-for="group in data.groups" :key="group.title" class="card">
          <legend>{{ group.title }}</legend>
          <div
            v-for="field in group.fields"
            :key="field.name"
            class="field"
            :class="{ changed: draft[field.name] !== field.default }"
          >
            <div class="text">
              <label :for="`setting-${field.name}`">{{ field.label }}</label>
              <span v-if="field.new_world" class="tag">Nur neue Welt</span>
              <span v-if="field.locked" class="tag">Nur Admins</span>
              <p v-if="field.hint" :id="`hint-${field.name}`" class="hint">
                {{ field.hint }}
              </p>
              <p v-if="problems[field.name]" class="problem" role="alert">
                {{ problems[field.name] }}
              </p>
              <p
                v-else-if="draft[field.name] !== field.default"
                class="default"
              >
                Standard: {{ formatValue(field, field.default) }}
                <button
                  v-if="!field.locked"
                  type="button"
                  class="link"
                  :aria-label="`${field.label} zurücksetzen`"
                  @click="draft[field.name] = field.default"
                >
                  Zurücksetzen
                </button>
              </p>
            </div>
            <div class="control">
              <input
                v-if="field.type === 'switch'"
                :id="`setting-${field.name}`"
                :disabled="field.locked"
                v-model="draft[field.name]"
                class="switch"
                type="checkbox"
                role="switch"
                :aria-describedby="
                  field.hint ? `hint-${field.name}` : undefined
                "
              />
              <select
                v-else-if="field.type === 'choice'"
                :id="`setting-${field.name}`"
                :disabled="field.locked"
                v-model="draft[field.name]"
                :aria-describedby="
                  field.hint ? `hint-${field.name}` : undefined
                "
              >
                <option
                  v-for="choice in field.choices"
                  :key="String(choice.value)"
                  :value="choice.value"
                >
                  {{ choice.label }}
                </option>
              </select>
              <template v-else-if="field.type === 'number'">
                <input
                  :id="`setting-${field.name}`"
                  :disabled="field.locked"
                  type="number"
                  inputmode="decimal"
                  :value="draft[field.name]"
                  :min="field.min"
                  :max="field.max"
                  :step="field.step"
                  :aria-invalid="!!problems[field.name]"
                  :aria-describedby="
                    field.hint ? `hint-${field.name}` : undefined
                  "
                  @input="
                    draft[field.name] = (
                      $event.target as HTMLInputElement
                    ).valueAsNumber
                  "
                />
                <span class="unit">{{ field.unit }}</span>
              </template>
              <input
                v-else
                :id="`setting-${field.name}`"
                :disabled="field.locked"
                v-model="draft[field.name]"
                class="wide"
                type="text"
                autocomplete="off"
                :maxlength="field.max_length"
                :aria-invalid="!!problems[field.name]"
                :aria-describedby="
                  field.hint ? `hint-${field.name}` : undefined
                "
              />
            </div>
          </div>
        </fieldset>
      </div>

      <footer>
        <p>{{ summary }}</p>
        <button
          v-if="hasOverrides"
          type="button"
          class="quiet"
          @click="resetAll"
        >
          Alles auf Standard
        </button>
        <button
          v-if="changeCount"
          type="button"
          class="quiet"
          @click="startOver"
        >
          Verwerfen
        </button>
        <button type="submit" :disabled="!changeCount || invalid || busy">
          Speichern
        </button>
        <button
          v-if="data.running"
          type="button"
          class="primary"
          :disabled="!canRestart"
          @click="dialog = 'restart'"
        >
          {{ changeCount ? 'Speichern und neu starten' : 'Jetzt neu starten' }}
        </button>
      </footer>
    </form>

    <AdminDialog
      v-if="dialog === 'restart'"
      :title="`${name} neu starten?`"
      confirm-label="Neu starten"
      :danger="!!data?.players"
      :submit="restart"
      @close="dialog = null"
    >
      <p class="muted">
        Das Spiel wird gespeichert, gesichert und startet
        {{ changeCount || pending ? 'mit den neuen Einstellungen' : 'neu' }}.
        Das dauert ein paar Minuten.{{ playing }}
      </p>
      <p v-if="onlyNewWorld.length" class="muted">
        Erst in einer neuen Welt gilt: {{ onlyNewWorld.join(', ') }}.
      </p>
    </AdminDialog>
    <AdminDialog
      v-if="dialog === 'leave'"
      title="Änderungen verwerfen?"
      confirm-label="Verwerfen"
      danger
      :submit="async () => $emit('close')"
      @close="dialog = null"
    >
      <p class="muted">Du hast Änderungen noch nicht gespeichert.</p>
    </AdminDialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useToast } from '../../../composables/useToast';
import { adminFetch } from '../../../services/admin';
import {
  changedValues,
  formatValue,
  problemWith,
  type Draft,
} from '../../../services/gameSettings';
import type { GameSettings } from '../../../types/communityServer';
import AdminDialog from './AdminDialog.vue';

const props = defineProps<{ game: string; name: string }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const REFRESH_MS = 10_000;
const url = `/api/admin/community-server/settings/${props.game}`;

const { showToast } = useToast();
const data = ref<GameSettings | null>(null);
const draft = ref<Draft>({});
const error = ref('');
const busy = ref(false);
const dialog = ref<'restart' | 'leave' | null>(null);

const fields = computed(
  () => data.value?.groups.flatMap((group) => group.fields) ?? []
);
const changes = computed(() => changedValues(fields.value, draft.value));
const changeCount = computed(() => Object.keys(changes.value).length);
const problems = computed(() =>
  Object.fromEntries(
    fields.value.map((field) => [
      field.name,
      problemWith(field, draft.value[field.name]),
    ])
  )
);
const invalid = computed(() => Object.values(problems.value).some(Boolean));
const hasOverrides = computed(() =>
  fields.value.some(
    (field) => !field.locked && draft.value[field.name] !== field.default
  )
);
const pending = computed(() => data.value?.status === 'waiting');
const starting = computed(() => pending.value && !!data.value?.restarting);
const canRestart = computed(
  () =>
    !busy.value && !invalid.value && (changeCount.value > 0 || !starting.value)
);
const onlyNewWorld = computed(() =>
  fields.value
    .filter((field) => field.new_world && field.name in changes.value)
    .map((field) => field.label)
);

const statusText = computed(() => {
  switch (data.value!.status) {
    case 'failed':
      return 'Mit diesen Werten ist das Spiel nicht gestartet. Es läuft deshalb mit den vorherigen Einstellungen. Ändere die Werte und starte neu.';
    case 'waiting':
      return starting.value && data.value!.running
        ? 'Das Spiel startet gerade neu.'
        : 'Gespeichert, gilt ab dem nächsten Start.';
    case 'active':
      return 'Das Spiel nutzt diese Einstellungen.';
    default:
      return 'Alles steht auf Standard.';
  }
});

const summary = computed(() => {
  if (invalid.value) return 'Ein Wert passt noch nicht.';
  if (!changeCount.value) return 'Keine offenen Änderungen';
  return changeCount.value === 1
    ? '1 Änderung noch nicht gespeichert'
    : `${changeCount.value} Änderungen noch nicht gespeichert`;
});

const playing = computed(() => {
  const count = data.value?.players ?? 0;
  if (!count) return '';
  return count === 1
    ? ' Gerade spielt 1 Person, sie fliegt vom Server.'
    : ` Gerade spielen ${count} Leute, sie fliegen vom Server.`;
});

const startOver = () => {
  draft.value = Object.fromEntries(
    fields.value.map((field) => [field.name, field.value])
  );
};

const resetAll = () => {
  draft.value = Object.fromEntries(
    fields.value.map((field) => [
      field.name,
      field.locked ? field.value : field.default,
    ])
  );
};

const leave = () => {
  if (changeCount.value) dialog.value = 'leave';
  else emit('close');
};

let latest = 0;
const refresh = async () => {
  const id = ++latest;
  try {
    const answer = await adminFetch<GameSettings>(url);
    if (id !== latest) return;
    // What somebody is typing right now stays, everything else follows the server
    const open = Object.fromEntries(
      Object.keys(changes.value).map((name) => [name, draft.value[name]])
    );
    data.value = answer;
    startOver();
    for (const name of Object.keys(open)) {
      if (name in draft.value) draft.value[name] = open[name];
    }
    error.value = '';
  } catch (reason) {
    if (id === latest) error.value = (reason as Error).message;
  }
};

const send = async (restartToo: boolean) => {
  latest++;
  const answer = await adminFetch<GameSettings>(url, {
    values: changes.value,
    restart: restartToo,
  });
  latest++;
  data.value = answer;
  startOver();
  error.value = '';
};

const save = async () => {
  if (!changeCount.value || invalid.value || busy.value) return;
  busy.value = true;
  try {
    await send(false);
    showToast('Gespeichert.');
  } catch (reason) {
    error.value = (reason as Error).message;
  } finally {
    busy.value = false;
  }
};

const restart = async () => {
  await send(true);
  showToast('Das Spiel startet neu.');
};

let timer: number | undefined;
onMounted(() => {
  refresh();
  timer = window.setInterval(() => {
    if (!busy.value && !dialog.value) refresh();
  }, REFRESH_MS);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<style scoped>
.settings {
  display: grid;
  gap: 1.25rem;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.25rem;
}

.status {
  color: var(--clr-muted);
}

.status.active {
  color: var(--clr-success, #6fcf97);
}

.status.waiting {
  color: var(--clr-primary-light);
}

.status.failed,
.error,
.problem {
  color: var(--clr-danger);
}

.muted {
  color: var(--clr-muted);
  line-height: 1.5;
}

/* Columns instead of a grid, because the groups differ a lot in length */
.groups {
  columns: 440px;
  column-gap: 1.25rem;
}

.card {
  min-width: 0;
  margin: 0 0 1.25rem;
  padding: 1.25rem 1.5rem 0.75rem;
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  background: var(--clr-surface);
  break-inside: avoid;
}

legend {
  float: left;
  width: 100%;
  margin-bottom: 0.4rem;
  padding: 0;
  color: var(--clr-text-primary);
  font-size: 1.1rem;
  font-weight: 700;
}

.field {
  clear: both;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 58px;
  padding: 0.55rem 0;
}

.field + .field {
  border-top: 1px solid var(--clr-line);
}

.changed label {
  color: var(--clr-primary-light);
}

.text {
  min-width: 0;
}

label {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.tag {
  margin-left: 0.6rem;
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--clr-border-strong);
  border-radius: 99px;
  color: var(--clr-muted);
  font-size: 0.78rem;
  white-space: nowrap;
}

.control :disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.hint,
.default,
.problem {
  margin-top: 0.15rem;
  font-size: 0.88rem;
  line-height: 1.4;
}

.hint,
.default {
  color: var(--clr-muted);
}

.default {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.6rem;
}

.control {
  flex: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.unit {
  min-width: 3.6rem;
  color: var(--clr-muted);
  font-size: 0.88rem;
}

.unit:empty {
  display: none;
}

input:not(.switch),
select {
  width: 6.5rem;
  min-height: 40px;
  padding: 0 0.7rem;
  border: 1px solid var(--clr-border-strong);
  border-radius: 8px;
  background: var(--clr-surface-2);
  color: var(--clr-text-primary);
  color-scheme: dark;
  font: inherit;
  font-size: 0.95rem;
}

select,
input.wide {
  width: 12rem;
}

input[aria-invalid='true'] {
  border-color: var(--clr-danger);
}

.switch {
  position: relative;
  width: 46px;
  height: 26px;
  border-radius: 99px;
  background: var(--clr-surface-3);
  appearance: none;
  cursor: pointer;
  transition: background 0.2s;
}

.switch::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--clr-text-secondary);
  transition: transform 0.2s;
}

.switch:checked {
  background: var(--clr-primary);
}

.switch:checked::before {
  background: #fff;
  transform: translateX(20px);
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

button.primary {
  border-color: transparent;
  background: var(--clr-primary);
  color: #1a1000;
  font-weight: 600;
}

button.quiet {
  background: none;
}

button.link {
  min-height: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-size: inherit;
  text-decoration: underline;
}

:is(button, input, select):focus-visible {
  outline: 2px solid var(--clr-primary-light);
  outline-offset: 2px;
}

footer {
  position: sticky;
  z-index: 1;
  bottom: 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1.25rem;
  padding: 0.9rem 1.25rem;
  border: 1px solid var(--clr-border-strong);
  border-radius: 14px;
  background: var(--clr-surface);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}

footer p {
  flex: 1 1 200px;
  color: var(--clr-muted);
}

@media (max-width: 560px) {
  .field {
    flex-wrap: wrap;
  }

  .groups {
    columns: auto;
  }

  /* It would cover a third of the screen */
  footer {
    position: static;
  }
}
</style>

<template>
  <SettingsRow
    title="Minecraft"
    :description="description"
    :expanded="open || pending"
    :dimmed="!member && !account"
  >
    <template #icon>
      <MinecraftHead v-if="account" :skin="account.skin" />
      <font-awesome-icon v-else :icon="faCube" />
    </template>

    <template v-if="account">
      <span v-if="account.blocked" class="blocked">Gesperrt</span>
      <template v-else>
        <span v-if="account.confirmed" class="connected">
          <font-awesome-icon :icon="faCheck" /> {{ account.name }}
        </span>
        <span v-else class="pending">Noch nicht bestätigt</span>
        <BaseButton
          v-if="account.confirmed"
          size="small"
          variant="secondary"
          @click="toggle"
        >
          {{ open ? 'Abbrechen' : 'Trennen' }}
        </BaseButton>
      </template>
    </template>
    <BaseButton
      v-else-if="loaded && member"
      size="small"
      :variant="open ? 'secondary' : 'primary'"
      @click="toggle"
    >
      {{ open ? 'Abbrechen' : 'Verbinden' }}
    </BaseButton>

    <template #details>
      <form v-if="pending" class="step" @submit.prevent="confirm">
        <label for="minecraft-code">
          <template v-if="!server?.ready">
            Gerade läuft kein Minecraft. Sobald es wieder läuft, bekommst du
            deinen Code im Spiel.
          </template>
          <template v-else-if="account?.code_sent">
            Dein Code steht im Chat von Minecraft, nur du siehst ihn. Nicht
            gefunden? Tritt dem Server noch einmal bei.
          </template>
          <template v-else>
            Tritt jetzt als <strong>{{ account?.name }}</strong> dem Server
            <strong>{{ server.address }}</strong> bei. Dein Code erscheint dort
            im Chat, nur du siehst ihn.
          </template>
        </label>
        <div class="controls">
          <input
            id="minecraft-code"
            v-model.trim="code"
            class="code"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="6"
            placeholder="Code"
          />
          <BaseButton
            size="small"
            variant="primary"
            :disabled="code.length < 6 || busy"
          >
            {{ busy ? 'Einen Moment' : 'Bestätigen' }}
          </BaseButton>
          <button
            type="button"
            class="text-button"
            :disabled="busy"
            @click="unlink"
          >
            Anderer Name
          </button>
        </div>
      </form>

      <div v-else-if="account" class="step">
        <p>
          Du kommst dann nicht mehr auf den Minecraft Server. Deine Sachen in
          der Welt bleiben erhalten.
        </p>
        <BaseButton size="small" :disabled="busy" @click="unlink">
          {{ busy ? 'Wird getrennt' : `${account.name} trennen` }}
        </BaseButton>
      </div>

      <div v-else-if="found" class="step found">
        <MinecraftHead :skin="found.skin" :size="56" />
        <div>
          <p>
            Ist <strong>{{ found.name }}</strong> dein Account?
          </p>
          <div class="controls">
            <BaseButton
              size="small"
              variant="primary"
              :disabled="busy"
              @click="reserve"
            >
              {{ busy ? 'Einen Moment' : 'Ja, weiter' }}
            </BaseButton>
            <button type="button" class="text-button" @click="found = null">
              Anderer Name
            </button>
          </div>
        </div>
      </div>

      <form v-else class="step" @submit.prevent="lookup">
        <label for="minecraft-name">
          Wie heißt du in Minecraft (Java Edition)?
        </label>
        <div class="controls">
          <input
            id="minecraft-name"
            v-model.trim="name"
            maxlength="16"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Minecraft Name"
          />
          <BaseButton
            size="small"
            variant="primary"
            :disabled="name.length < 3 || busy"
          >
            {{ busy ? 'Wird gesucht' : 'Suchen' }}
          </BaseButton>
        </div>
      </form>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </template>
  </SettingsRow>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { faCheck, faCube } from '@fortawesome/free-solid-svg-icons';
import BaseButton from '../base/BaseButton.vue';
import MinecraftHead from '../base/MinecraftHead.vue';
import SettingsRow from './SettingsRow.vue';
import { requestJson } from '../../services/communityServer';
import { useToast } from '../../composables/useToast';
import type { MinecraftAccount } from '../../types/communityServer';

const props = defineProps<{ member: boolean }>();
const { showToast } = useToast();

const URL = '/api/user/profile/minecraft';
interface Answer {
  account: MinecraftAccount | null;
  server: { address: string; ready: boolean };
}
// Shows by itself when the code was sent, or the name confirmed elsewhere
const PENDING_POLL_MS = 5_000;

const account = ref<MinecraftAccount | null>(null);
const found = ref<MinecraftAccount | null>(null);
const loaded = ref(false);
const open = ref(false);
const busy = ref(false);
const name = ref('');
const code = ref('');
const server = ref<Answer['server'] | null>(null);
const pending = computed(
  () => !!account.value && !account.value.confirmed && !account.value.blocked
);
const error = ref('');

const description = computed(() => {
  if (account.value?.blocked) {
    return 'Dein Zugang zum Minecraft Server ist gesperrt. Melde dich bei einem Admin.';
  }
  if (pending.value) {
    return `${account.value!.name} steht auf der Whitelist. Bestätige innerhalb von 7 Tagen, dass du es bist.`;
  }
  if (account.value) return 'Du stehst auf der Whitelist.';
  return props.member
    ? 'Verbinde dich, um auf unserem Minecraft Server mitzuspielen.'
    : 'Verbinde zuerst Discord oder TeamSpeak.';
});

const toggle = () => {
  open.value = !open.value;
  found.value = null;
  error.value = '';
};

let changes = 0;
const run = async (action: () => Promise<void>) => {
  if (busy.value) return;
  busy.value = true;
  changes++;
  error.value = '';
  try {
    await action();
  } catch (reason) {
    error.value = (reason as Error).message;
  } finally {
    busy.value = false;
  }
};

const lookup = () =>
  run(async () => {
    const query = encodeURIComponent(name.value);
    const answer = await requestJson<Answer>(`${URL}/lookup?name=${query}`);
    found.value = answer.account;
  });

const show = (answer: Answer) => {
  account.value = answer.account;
  server.value = answer.server;
};

const reserve = () =>
  run(async () => {
    show(await requestJson<Answer>(URL, 'PUT', { name: found.value!.name }));
    open.value = false;
    found.value = null;
    name.value = '';
    code.value = '';
  });

const confirm = () =>
  run(async () => {
    show(
      await requestJson<Answer>(`${URL}/confirm`, 'POST', { code: code.value })
    );
    code.value = '';
    showToast(`${account.value!.name} ist jetzt mit deinem Profil verbunden.`);
  });

const unlink = () =>
  run(async () => {
    const wasPending = pending.value;
    show(await requestJson<Answer>(URL, 'DELETE'));
    // With another name in mind, go straight back to the name
    open.value = wasPending;
    if (!wasPending) showToast('Dein Minecraft Account ist getrennt.');
  });

const refresh = async () => {
  if (busy.value) return;
  const before = changes;
  const answer = await requestJson<Answer>(URL);
  // An answer from before a click would undo what the click changed
  if (!busy.value && before === changes) show(answer);
};

let timer: number | undefined;
onMounted(async () => {
  try {
    await refresh();
    loaded.value = true;
  } catch (reason) {
    console.error('Failed to load the Minecraft account:', reason);
  }
  timer = window.setInterval(() => {
    if (pending.value) refresh().catch(() => undefined);
  }, PENDING_POLL_MS);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<style scoped>
.connected {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--clr-text-primary);
  font-size: 0.93rem;
}

.connected svg {
  color: var(--clr-success);
}

.pending {
  color: var(--clr-primary-light);
  font-size: 0.93rem;
}

.blocked,
.error {
  color: var(--clr-danger);
  font-size: 0.92rem;
}

.error {
  margin-top: 0.7rem;
}

.step p,
.step label {
  display: block;
  margin-bottom: 0.7rem;
  color: var(--clr-muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

.step strong {
  color: var(--clr-text-primary);
}

.found {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

input {
  flex: 0 1 240px;
  min-width: 0;
  min-height: 40px;
  padding: 0.5rem 0.8rem;
  background: var(--clr-surface-2);
  border: 1px solid var(--clr-border-strong);
  border-radius: 8px;
  color: var(--clr-text-primary);
  font-size: 0.95rem;
}

input.code {
  flex-basis: 140px;
  font-variant-numeric: tabular-nums;
}

.text-button {
  min-height: 40px;
  padding: 0 0.5rem;
  border: 0;
  background: none;
  color: var(--clr-primary-light);
  font-size: 0.92rem;
  cursor: pointer;
}
</style>

<template>
  <div class="settings-card">
    <SettingsRow title="Steam" description="Damit meldest du dich hier an." :image="steamImg">
      <span class="connected"><font-awesome-icon :icon="faCheck" /> Verbunden</span>
    </SettingsRow>

    <SettingsRow
      v-for="platform in platforms"
      :key="platform.id"
      :title="platform.name"
      :image="platform.image"
      :description="platform.linked ? 'Deine Onlinezeit zählt.' : 'Verbinde dich, damit deine Onlinezeit zählt.'"
      :expanded="open === platform.id"
    >
      <span v-if="platform.linked" class="connected">
        <font-awesome-icon :icon="faCheck" /> Verbunden
      </span>
      <BaseButton
        v-else
        :variant="open === platform.id ? 'secondary' : 'primary'"
        size="small"
        @click="open === platform.id ? close() : start(platform.id)"
      >
        {{ open === platform.id ? 'Abbrechen' : 'Verbinden' }}
      </BaseButton>

      <template #details>
        <form v-if="step === 'select'" class="step" @submit.prevent="sendCode">
          <label :for="`${platform.id}-user`">
            Wer bist du? Du musst gerade auf {{ platform.name }} online sein.
          </label>
          <div class="step-controls">
            <select :id="`${platform.id}-user`" v-model="selectedUser" :disabled="loadingUsers">
              <option value="" disabled>{{ selectPlaceholder }}</option>
              <option v-for="user in users" :key="user.id" :value="user.id">
                {{ user.name }}
              </option>
            </select>
            <button
              type="button"
              class="icon-button"
              title="Liste aktualisieren"
              aria-label="Liste aktualisieren"
              @click="loadUsers"
            >
              <font-awesome-icon :icon="faSync" :spin="loadingUsers" />
            </button>
            <BaseButton variant="primary" size="small" :disabled="!selectedUser || busy">
              {{ busy ? 'Wird gesendet' : 'Code senden' }}
            </BaseButton>
          </div>
        </form>

        <form v-else class="step" @submit.prevent="verify">
          <label :for="`${platform.id}-code`">
            Wir haben dir auf {{ platform.name }} einen Code geschickt. Das kann bis zu einer Minute dauern.
          </label>
          <div class="step-controls">
            <input
              :id="`${platform.id}-code`"
              v-model.trim="code"
              class="code-input"
              autocomplete="one-time-code"
              maxlength="6"
              placeholder="Code"
            />
            <BaseButton variant="primary" size="small" :disabled="code.length < 6 || busy">
              {{ busy ? 'Wird geprüft' : 'Bestätigen' }}
            </BaseButton>
            <button type="button" class="text-button" @click="backToSelect">Neuer Code</button>
          </div>
        </form>
        <p v-if="error && open === platform.id" class="step-error" role="alert">{{ error }}</p>
      </template>
    </SettingsRow>

    <MinecraftConnection :member="platforms.some((entry) => entry.linked)" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { faCheck, faSync } from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import BaseButton from '../base/BaseButton.vue';
import MinecraftConnection from './MinecraftConnection.vue';
import SettingsRow from './SettingsRow.vue';
import { sendProfileRequest } from '../../services/profileApi';
import { useToast } from '../../composables/useToast';
import steamImg from '../../assets/images/other/steam-blue.webp';
import discordImg from '../../assets/images/other/discord.webp';
import teamspeakImg from '../../assets/images/other/teamspeak.webp';

type Platform = 'discord' | 'teamspeak';

const props = defineProps<{ userData: UserProfile | null }>();
const emit = defineEmits<{ (e: 'verification-success'): void }>();
const { showToast } = useToast();

const isLinked = (id?: string | null) => !!id && id !== 'None';

const platforms = computed(() => [
  {
    id: 'discord' as Platform,
    name: 'Discord',
    image: discordImg,
    linked: isLinked(props.userData?.discord_id),
  },
  {
    id: 'teamspeak' as Platform,
    name: 'TeamSpeak',
    image: teamspeakImg,
    linked: isLinked(props.userData?.teamspeak_id),
  },
]);

const open = ref<Platform | null>(null);
const step = ref<'select' | 'code'>('select');
const users = ref<{ id: string; name: string }[]>([]);
const loadingUsers = ref(false);
const selectedUser = ref('');
const code = ref('');
const busy = ref(false);
const error = ref('');

const selectPlaceholder = computed(() => {
  if (loadingUsers.value) return 'Lade Liste';
  return users.value.length ? 'Namen auswählen' : 'Niemand online';
});

const loadUsers = async () => {
  const platform = open.value;
  if (!platform) return;
  loadingUsers.value = true;
  selectedUser.value = '';
  error.value = '';
  try {
    const response = await fetch(`/api/user/online?platform=${platform}`);
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (open.value === platform) users.value = data.users ?? [];
  } catch {
    if (open.value === platform) {
      users.value = [];
      error.value = 'Die Liste konnte nicht geladen werden.';
    }
  } finally {
    if (open.value === platform) loadingUsers.value = false;
  }
};

const start = (platform: Platform) => {
  open.value = platform;
  step.value = 'select';
  users.value = [];
  code.value = '';
  loadUsers();
};

const close = () => {
  open.value = null;
  error.value = '';
};

const backToSelect = () => {
  step.value = 'select';
  code.value = '';
  error.value = '';
};

const sendCode = async () => {
  if (!open.value || !selectedUser.value || busy.value) return;
  busy.value = true;
  error.value = '';
  const result = await sendProfileRequest(
    'verification/initiate',
    { platform: open.value, platform_id: selectedUser.value },
    'Der Code konnte nicht gesendet werden. Bitte versuche es erneut.'
  );
  busy.value = false;
  if (result.ok) step.value = 'code';
  else error.value = result.message;
};

const verify = async () => {
  const platform = platforms.value.find((entry) => entry.id === open.value);
  if (!platform || busy.value) return;
  busy.value = true;
  error.value = '';
  const result = await sendProfileRequest(
    'verification/verify',
    { platform: platform.id, code: code.value },
    'Der Code konnte nicht geprüft werden. Bitte versuche es erneut.'
  );
  busy.value = false;
  if (!result.ok) {
    error.value = result.message;
    return;
  }
  close();
  showToast(`${platform.name} ist jetzt verbunden.`);
  emit('verification-success');
};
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

.step label {
  display: block;
  margin-bottom: 0.7rem;
  color: var(--clr-muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

.step-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.step-controls select,
.code-input {
  min-height: 40px;
  padding: 0.5rem 0.8rem;
  background: var(--clr-surface-2);
  border: 1px solid var(--clr-border-strong);
  border-radius: 8px;
  color: var(--clr-text-primary);
  font-size: 0.95rem;
}

.step-controls select {
  flex: 1 1 200px;
  max-width: 300px;
}

.code-input {
  width: 140px;
  font-variant-numeric: tabular-nums;
}

.icon-button {
  width: 40px;
  height: 40px;
  border: 1px solid var(--clr-border-strong);
  border-radius: 8px;
  background: var(--clr-surface-2);
  color: var(--clr-muted);
  cursor: pointer;
}

.icon-button:hover {
  color: var(--clr-text-primary);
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

.step-error {
  margin-top: 0.7rem;
  color: var(--clr-danger);
  font-size: 0.92rem;
}
</style>

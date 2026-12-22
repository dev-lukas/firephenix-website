<template>
  <div class="settings-card">
    <SettingsRow
      v-if="level < REQUIRED_LEVEL"
      title="Ab Prestige I verfügbar"
      :description="`Du bist Level ${level} von 20. Danach kommt Prestige I.`"
      dimmed
    >
      <template #icon><font-awesome-icon :icon="faLock" /></template>
      <div class="level-bar" aria-hidden="true">
        <span :style="{ width: `${(level / REQUIRED_LEVEL) * 100}%` }"></span>
      </div>
    </SettingsRow>

    <template v-else>
      <SettingsRow
        v-for="platform in platforms"
        :key="platform.id"
        :title="platform.name"
        :image="platform.image"
        :description="describe(platform)"
        :expanded="confirming === platform.id"
        :dimmed="!platform.linked"
      >
        <span v-if="platform.upgraded" class="apex">
          <font-awesome-icon :icon="faCrown" /> Apex
        </span>
        <BaseButton
          v-else-if="platform.linked && (!platform.created || canUpgrade)"
          :variant="confirming === platform.id ? 'secondary' : 'primary'"
          size="small"
          :disabled="busy"
          @click="toggleConfirm(platform.id)"
        >
          <template v-if="confirming === platform.id">Abbrechen</template>
          <template v-else>{{ platform.created ? 'Apex Upgrade' : 'Erstellen' }}</template>
        </BaseButton>

        <template #details>
          <div class="confirm">
            <p>
              {{
                platform.created
                  ? 'Dein Channel bekommt die beste Position auf dem Server.'
                  : `Du bekommst einen permanenten Channel, der mit deinem ${platform.name} Account verknüpft ist.`
              }}
            </p>
            <BaseButton variant="primary" size="small" :disabled="busy" @click="submit(platform)">
              <template v-if="busy">Einen Moment</template>
              <template v-else>{{ platform.created ? 'Jetzt upgraden' : 'Channel erstellen' }}</template>
            </BaseButton>
          </div>
          <p v-if="error" class="confirm-error" role="alert">{{ error }}</p>
        </template>
      </SettingsRow>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { faCrown, faLock } from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import BaseButton from '../base/BaseButton.vue';
import SettingsRow from './SettingsRow.vue';
import { sendProfileRequest } from '../../services/profileApi';
import { useToast } from '../../composables/useToast';
import discordImg from '../../assets/images/other/discord.webp';
import teamspeakImg from '../../assets/images/other/teamspeak.webp';

const REQUIRED_LEVEL = 21;

interface PlatformRow {
  id: 'discord' | 'teamspeak';
  name: string;
  image: string;
  linked: boolean;
  created: boolean;
  upgraded: boolean;
}

const props = defineProps<{ userData: UserProfile | null }>();
const emit = defineEmits<{ (e: 'channel-created'): void }>();
const { showToast } = useToast();

const level = computed(() => props.userData?.level ?? 0);
const canUpgrade = computed(
  () => !!(props.userData?.apex_rank || props.userData?.apex_division)
);

const platforms = computed<PlatformRow[]>(() => [
  {
    id: 'discord',
    name: 'Discord',
    image: discordImg,
    linked: !!props.userData?.discord_id,
    created: !!props.userData?.discord_channel,
    upgraded: !!props.userData?.discord_upgraded,
  },
  {
    id: 'teamspeak',
    name: 'TeamSpeak',
    image: teamspeakImg,
    linked: !!props.userData?.teamspeak_id,
    created: !!props.userData?.teamspeak_channel,
    upgraded: !!props.userData?.teamspeak_upgraded,
  },
]);

const describe = (platform: PlatformRow) => {
  if (!platform.linked) return `Verbinde zuerst deinen ${platform.name} Account.`;
  if (platform.upgraded) return 'Dein Channel steht ganz oben auf dem Server.';
  if (!platform.created) return 'Noch kein eigener Channel.';
  return canUpgrade.value
    ? 'Dein Channel ist bereit für das Apex Upgrade.'
    : 'Dein Channel ist erstellt. Apex gibt es ab Prestige V oder als Platz 1 einer Season.';
};

const confirming = ref<PlatformRow['id'] | null>(null);
const busy = ref(false);
const error = ref('');

const toggleConfirm = (id: PlatformRow['id']) => {
  confirming.value = confirming.value === id ? null : id;
  error.value = '';
};

const submit = async (platform: PlatformRow) => {
  if (busy.value) return;
  const upgrading = platform.created;
  busy.value = true;
  error.value = '';
  const result = await sendProfileRequest(
    upgrading ? 'channel/apex' : 'channel',
    { platform: platform.id },
    upgrading
      ? 'Das Upgrade hat nicht geklappt. Bitte versuche es später erneut.'
      : 'Der Channel konnte nicht erstellt werden. Bitte versuche es später erneut.'
  );
  busy.value = false;
  if (!result.ok) {
    error.value = result.message;
    return;
  }
  confirming.value = null;
  showToast(
    upgrading
      ? `Dein ${platform.name} Channel ist jetzt Apex.`
      : `Dein ${platform.name} Channel ist da.`
  );
  emit('channel-created');
};
</script>

<style scoped>
.level-bar {
  width: 140px;
  height: 6px;
  border-radius: 3px;
  background: var(--clr-surface-3);
  overflow: hidden;
}

.level-bar span {
  display: block;
  height: 100%;
  background: var(--clr-primary);
}

@media (max-width: 600px) {
  .level-bar {
    display: none;
  }
}

.apex {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--clr-primary-light);
  font-weight: 600;
}

.confirm {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.9rem;
}

.confirm p {
  max-width: 52ch;
  color: var(--clr-muted);
  font-size: 0.93rem;
  line-height: 1.5;
}

.confirm-error {
  margin-top: 0.7rem;
  color: var(--clr-danger);
  font-size: 0.92rem;
}
</style>

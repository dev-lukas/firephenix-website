<template>
  <div class="settings-card">
    <SettingsRow
      v-if="(userData?.level ?? 0) < 2"
      title="Ab Level 2 verfügbar"
      description="Sammle noch etwas Onlinezeit, dann kannst du dein Move Shield einschalten."
      dimmed
    >
      <template #icon><font-awesome-icon :icon="faLock" /></template>
    </SettingsRow>
    <template v-else>
      <SettingsRow
        v-for="platform in platforms"
        :key="platform.id"
        :title="platform.name"
        :image="platform.image"
        :tag="platform.tag"
        :description="describe(platform)"
        :dimmed="!platform.linked"
      >
        <span v-if="pending === platform.id" class="pending" aria-hidden="true"></span>
        <BaseSwitch
          :model-value="shields[platform.id]"
          :disabled="!platform.linked || pending !== null"
          @update:model-value="toggle(platform.id, platform.name, $event)"
        />
      </SettingsRow>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { faLock } from '@fortawesome/free-solid-svg-icons';
import type { UserProfile } from '../../types/user';
import BaseSwitch from '../base/BaseSwitch.vue';
import SettingsRow from './SettingsRow.vue';
import { sendProfileRequest } from '../../services/profileApi';
import { useToast } from '../../composables/useToast';
import discordImg from '../../assets/images/other/discord.webp';
import teamspeakImg from '../../assets/images/other/teamspeak.webp';

type Platform = 'discord' | 'teamspeak';
interface PlatformRow {
  id: Platform;
  name: string;
  image: string;
  linked: boolean;
  tag?: string;
}

const props = defineProps<{ userData: UserProfile | null }>();
const emit = defineEmits<{ (e: 'reload-data'): void }>();
const { showToast } = useToast();

const platforms = computed<PlatformRow[]>(() => [
  {
    id: 'discord',
    name: 'Discord',
    image: discordImg,
    linked: !!props.userData?.discord_id,
    tag: 'Experimentell',
  },
  {
    id: 'teamspeak',
    name: 'TeamSpeak',
    image: teamspeakImg,
    linked: !!props.userData?.teamspeak_id,
  },
]);

const shields = reactive<Record<Platform, boolean>>({ discord: false, teamspeak: false });
watch(
  () => props.userData,
  (user) => {
    shields.discord = !!user?.discord_id && !user.discord_moveable;
    shields.teamspeak = !!user?.teamspeak_id && !user.teamspeak_moveable;
  },
  { immediate: true }
);

const describe = (platform: PlatformRow) => {
  if (!platform.linked) return `Verbinde zuerst deinen ${platform.name} Account.`;
  return shields[platform.id]
    ? 'Aktiv. Andere Mitglieder können dich nicht verschieben.'
    : 'Aus. Andere Mitglieder können dich verschieben.';
};

const pending = ref<Platform | null>(null);

const toggle = async (platform: Platform, name: string, active: boolean) => {
  pending.value = platform;
  shields[platform] = active;
  const result = await sendProfileRequest(
    'moveshield',
    { platform },
    'Das Move Shield konnte nicht geändert werden.',
    active ? 'POST' : 'DELETE'
  );
  pending.value = null;
  if (!result.ok) {
    shields[platform] = !active;
    showToast(result.message, 'error');
    return;
  }
  showToast(`${name} Move Shield ist ${active ? 'aktiv' : 'aus'}.`);
  emit('reload-data');
};
</script>

<style scoped>
.pending {
  width: 16px;
  height: 16px;
  border: 2px solid var(--clr-surface-4);
  border-top-color: var(--clr-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

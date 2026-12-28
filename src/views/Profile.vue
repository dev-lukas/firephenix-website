<template>
  <div class="profile-page">
    <PageLayout v-if="status === 'checking'" aria-busy="true">
      <template #sidebar
        ><div class="skeleton skeleton-sidebar"></div
      ></template>
      <div class="skeleton skeleton-content"></div>
    </PageLayout>

    <Login v-else-if="!authStore.isAuthenticated" />

    <PageLayout v-else>
      <template #sidebar>
        <ProfileSidebar
          :user="userData"
          :groups="navGroups"
          :active="activeSection"
          @navigate="navigate"
          @logout="handleLogout"
        />
      </template>

      <div v-if="status === 'error'" class="load-error">
        <h2>Dein Profil konnte nicht geladen werden</h2>
        <p>Bitte versuche es gleich noch einmal.</p>
        <BaseButton variant="primary" @click="loadUserData"
          >Erneut laden</BaseButton
        >
      </div>

      <Transition v-else-if="userData" name="page" mode="out-in">
        <section :key="activeSection">
          <PageHeader :title="section.title" :intro="section.intro" />

          <ProfileOverview
            v-if="activeSection === 'stats'"
            :user="userData"
            @navigate="navigate"
          />
          <CosmeticsShop
            v-else-if="activeSection === 'cosmetics'"
            :user="userData"
            @reload-data="refreshUserData"
          />
          <PlatformVerification
            v-else-if="activeSection === 'settings'"
            :user-data="userData"
            @verification-success="refreshUserData"
          />
          <div v-else-if="activeSection === 'voice'" class="voice">
            <section>
              <h2 class="group-title">Move Shield</h2>
              <p class="group-intro">
                Schützt dich davor, in andere Channel verschoben zu werden.
              </p>
              <MoveShield
                :user-data="userData"
                @reload-data="refreshUserData"
              />
            </section>
            <section>
              <h2 class="group-title">Eigener Channel</h2>
              <p class="group-intro">
                Ein permanenter Voice Channel, der dir gehört.
              </p>
              <ChannelCreation
                :user-data="userData"
                @channel-created="refreshUserData"
              />
            </section>
          </div>
          <AdminPlayers
            v-else-if="activeSection === 'admin'"
            v-model="adminPlayerId"
          />
          <AdminServer v-else-if="activeSection === 'admin-server'" />
          <AdminCommunityServer
            v-else-if="activeSection === 'admin-community'"
            @open-player="openPlayer"
          />
          <AdminLog
            v-else-if="activeSection === 'admin-log'"
            @open-player="openPlayer"
          />
        </section>
      </Transition>
    </PageLayout>

    <ProfileToasts />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  faChartSimple,
  faClockRotateLeft,
  faGamepad,
  faHeadset,
  faLink,
  faPalette,
  faServer,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '../services/auth';
import { countClaimable } from '../services/cosmetics';
import { useToast } from '../composables/useToast';
import type { UserProfile } from '../types/user';
import BaseButton from '../components/base/BaseButton.vue';
import AdminCommunityServer from '../components/profile/admin/AdminCommunityServer.vue';
import AdminLog from '../components/profile/admin/AdminLog.vue';
import AdminPlayers from '../components/profile/admin/AdminPlayers.vue';
import AdminServer from '../components/profile/admin/AdminServer.vue';
import ChannelCreation from '../components/profile/ChannelCreation.vue';
import CosmeticsShop from '../components/profile/CosmeticsShop.vue';
import Login from '../components/profile/Login.vue';
import MoveShield from '../components/profile/MoveShield.vue';
import PlatformVerification from '../components/profile/PlatformVerification.vue';
import ProfileOverview from '../components/profile/ProfileOverview.vue';
import ProfileSidebar from '../components/profile/ProfileSidebar.vue';
import PageHeader from '../components/base/PageHeader.vue';
import PageLayout from '../components/base/PageLayout.vue';
import type { SideNavGroup } from '../components/base/SideNav.vue';
import ProfileToasts from '../components/profile/ProfileToasts.vue';

// The ids are the URL hashes, so old links like /profile#cosmetics keep working
const SECTIONS: Record<string, { title: string; intro?: string }> = {
  stats: { title: 'Übersicht' },
  cosmetics: {
    title: 'Kosmetik',
    intro:
      'Dein Rang am Ende jeder Season bringt dir Rüstungen für den TTT Server.',
  },
  settings: {
    title: 'Verbindungen',
    intro:
      'Verbinde deine Accounts, damit deine Zeit überall zählt und Belohnungen bei dir ankommen.',
  },
  voice: { title: 'Voice' },
  admin: { title: 'Spieler' },
  'admin-server': { title: 'TTT Server' },
  'admin-community': { title: 'Community Server' },
  'admin-log': {
    title: 'Verlauf',
    intro: 'Alles, was das Team geändert hat, das Neueste zuerst.',
  },
};

const authStore = useAuthStore();
const { showToast } = useToast();
const userData = ref<UserProfile | null>(null);
const status = ref<'checking' | 'ready' | 'error'>('checking');
const activeSection = ref('stats');
const section = computed(() => SECTIONS[activeSection.value]);

const navGroups = computed<SideNavGroup[]>(() => {
  const groups: SideNavGroup[] = [
    {
      label: 'Profil',
      items: [
        { id: 'stats', label: 'Übersicht', icon: faChartSimple },
        {
          id: 'cosmetics',
          label: 'Kosmetik',
          icon: faPalette,
          badge: countClaimable(userData.value),
        },
      ],
    },
    {
      label: 'Einstellungen',
      items: [
        { id: 'settings', label: 'Verbindungen', icon: faLink },
        { id: 'voice', label: 'Voice', icon: faHeadset },
      ],
    },
  ];
  if (authStore.isTeam) {
    groups.push({
      label: authStore.isAdmin ? 'Admin' : 'Moderation',
      items: [
        { id: 'admin', label: 'Spieler', icon: faUsers },
        { id: 'admin-server', label: 'TTT Server', icon: faServer },
        {
          id: 'admin-community',
          label: 'Community Server',
          icon: faGamepad,
        },
        { id: 'admin-log', label: 'Verlauf', icon: faClockRotateLeft },
      ],
    });
  }
  return groups;
});

const isAvailable = (id: string) =>
  Object.hasOwn(SECTIONS, id) && (!id.startsWith('admin') || authStore.isTeam);

const navigate = (id: string) => {
  if (!isAvailable(id) || id === activeSection.value) return;
  activeSection.value = id;
  window.location.hash = id;
  window.scrollTo({ top: 0, behavior: 'instant' });
};

// Kept here so the chosen player survives a look at the server or the history
const adminPlayerId = ref<number | null>(null);
const openPlayer = (id: number) => {
  adminPlayerId.value = id;
  navigate('admin');
};

const handleHashChange = () => {
  const id = window.location.hash.substring(1);
  if (isAvailable(id)) activeSection.value = id;
};

const fetchUserData = async () => {
  const response = await fetch('/api/user');
  if (!response.ok) throw new Error(`Status ${response.status}`);
  userData.value = await response.json();
};

const loadUserData = async () => {
  try {
    await fetchUserData();
    status.value = 'ready';
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    status.value = 'error';
  }
};

const refreshUserData = async () => {
  try {
    await fetchUserData();
  } catch (error) {
    console.error('Failed to refresh user data:', error);
  }
};

onMounted(async () => {
  window.addEventListener('hashchange', handleHashChange);
  try {
    await authStore.checkAuth();
  } catch (error) {
    console.error('Failed to check login:', error);
  }
  if (!authStore.isAuthenticated) {
    status.value = 'ready';
    return;
  }
  await loadUserData();

  const hash = window.location.hash.substring(1);
  if (isAvailable(hash)) {
    activeSection.value = hash;
  } else if (
    userData.value &&
    userData.value.discord_id == null &&
    userData.value.teamspeak_id == null
  ) {
    activeSection.value = 'settings';
  }
});

onBeforeUnmount(() =>
  window.removeEventListener('hashchange', handleHashChange)
);

const handleLogout = async () => {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authStore.csrfHeaders(),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    await authStore.checkAuth();
  } catch (error) {
    console.error('Logout failed:', error);
    showToast(
      'Abmelden hat nicht geklappt. Bitte versuche es erneut.',
      'error'
    );
  }
};
</script>

<style scoped>
.group-title {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.group-intro {
  max-width: 65ch;
  margin: 0.2rem 0 0.9rem;
  color: var(--clr-muted);
  line-height: 1.5;
  font-size: 0.94rem;
}

:deep(.settings-card) {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.voice {
  display: grid;
  align-items: start;
  gap: 2.25rem 1.5rem;
}

@media (min-width: 1500px) {
  .voice {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.load-error {
  padding: 2.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.load-error h2 {
  color: var(--clr-text-primary);
  font-size: 1.3rem;
}

.load-error p {
  margin: 0.4rem 0 1.25rem;
  color: var(--clr-muted);
}

.skeleton {
  background: var(--clr-surface);
  border-radius: 16px;
  animation: skeleton-pulse 1.4s ease-in-out infinite alternate;
}

.skeleton-sidebar {
  height: 420px;
}

.skeleton-content {
  height: 560px;
}

@keyframes skeleton-pulse {
  to {
    opacity: 0.5;
  }
}

@media (max-width: 960px) {
  .skeleton-sidebar {
    height: 150px;
  }
}
</style>

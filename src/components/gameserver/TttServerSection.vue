<template>
  <div class="ttt-server-section">
    <section
      class="hero"
      :style="{ '--hero-image': `url(${heroImage})` }"
      aria-label="FirePhenix TTT Server"
    >
      <div class="hero-copy">
        <h2>Trouble in Terrorist Town</h2>
        <p>
          Düstere Karten, scharfe Verdächtigungen und schnelle Runden mit klassischem
          TTT-Gefühl. Rein in den Server, Rolle ziehen, niemandem trauen.
        </p>
        <a :href="connectUrl" class="join-server-link">
          <font-awesome-icon :icon="['fas', 'play']" />
          Spiele Jetzt
        </a>
      </div>

      <section class="status-panel" aria-label="TTT Server Status">
        <div class="status-header">
          <h3>{{ statusTitle }}</h3>
          <span class="status-pill" :class="statusClass">{{ statusLabel }}</span>
        </div>

        <p v-if="errorMessage" class="status-error">{{ errorMessage }}</p>

        <dl>
          <div class="highlight-metric">
            <dt>Spieler</dt>
            <dd><strong>{{ playerCount }}</strong></dd>
          </div>
          <div>
            <dt>Karte</dt>
            <dd>{{ statusData?.current_map || statusData?.map || 'Unbekannt' }}</dd>
          </div>
          <div>
            <dt>Latenz</dt>
            <dd>{{ latencyLabel }}</dd>
          </div>
          <div>
            <dt>Adresse</dt>
            <dd>{{ serverAddress }}</dd>
          </div>
          <div>
            <dt>Zugang</dt>
            <dd>{{ visibilityLabel }}</dd>
          </div>
        </dl>

        <button type="button" class="password-display" @click="togglePassword">
          <span>Passwort</span>
          <span class="password-text">{{ passwordDisplay }}</span>
          <span class="password-hint">
            {{ passwordCopied ? 'Kopiert' : showPassword ? 'Verbergen' : 'Anzeigen und kopieren' }}
          </span>
        </button>

        <div class="status-footer">
          <span>{{ lastUpdatedLabel }}</span>
          <button
            type="button"
            class="refresh-button"
            aria-label="Status aktualisieren"
            :disabled="loading"
            @click="fetchStatus"
          >
            <font-awesome-icon :icon="['fas', 'sync']" :class="{ spinning: loading }" />
          </button>
        </div>
      </section>
    </section>

    <div class="feature-grid">
      <article v-for="feature in features" :key="feature.title">
        <img
          loading="lazy"
          :src="feature.image"
          alt=""
          :class="{ contain: feature.imageFit === 'contain' }"
        />
        <h3>{{ feature.title }}</h3>
        <p>{{ feature.description }}</p>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import heroImage from '../../assets/images/games/ttt_rooftop.webp';

interface TttStatus {
  ok?: boolean;
  status?: 'online' | 'offline' | 'unknown' | string;
  name?: string;
  map?: string;
  current_map?: string;
  players?: {
    current?: number;
    max?: number;
    bots?: number;
  };
  current_players?: number;
  max_players?: number;
  bots?: number;
  visibility?: string;
  latency_ms?: number;
  error?: string;
}

const STATUS_REFRESH_MS = 30000;
const serverAddress = 'firephenix.de';
const connectUrl = 'steam://connect/firephenix.de:27015/ember';

const features = [
  {
    title: 'Handverlesene Karten',
    description: 'Eine kuratierte Auswahl an TTT-Karten mit Nostalgie, Übersicht und gutem Spielfluss.',
    image: new URL('../../assets/images/games/ttt_tokyo.webp', import.meta.url).href,
  },
  {
    title: 'Angepasste Addons',
    description: 'Gameplay-Verbesserungen, die TTT moderner machen, ohne den klassischen Kern zu verlieren.',
    image: new URL('../../assets/images/games/detective.webp', import.meta.url).href,
    imageFit: 'contain',
  },
  {
    title: 'Skin Shop',
    description: 'Sammle Punkte durch Spielzeit, Runden und Siege und löse sie für TTT Skins ein.',
    image: new URL('../../assets/images/games/ttt_rewards/season-1/banner.webp', import.meta.url).href,
  },
  {
    title: 'Waffen Balancing',
    description: 'Abgestimmte Waffen, bessere Hitboxen und faire Runden für regelmäßige Spieler.',
    image: new URL('../../assets/images/games/phoenix-agent.webp', import.meta.url).href,
    imageFit: 'contain',
  },
];

const statusData = ref<TttStatus | null>(null);
const loading = ref(false);
const errorMessage = ref('');
const lastUpdated = ref<Date | null>(null);
const showPassword = ref(false);
const passwordCopied = ref(false);
let refreshTimer: number | undefined;

const statusClass = computed(() => {
  if (loading.value && !statusData.value) return 'loading';
  return statusData.value?.status || 'unknown';
});

const statusLabel = computed(() => {
  if (loading.value && !statusData.value) return 'Lädt';
  if (statusData.value?.status === 'online') return 'Online';
  if (statusData.value?.status === 'offline') return 'Offline';
  return 'Unbekannt';
});

const statusTitle = computed(() => {
  return statusData.value?.name || serverAddress;
});

const playerCount = computed(() => {
  const current = statusData.value?.players?.current ?? statusData.value?.current_players;
  const max = statusData.value?.players?.max ?? statusData.value?.max_players;
  if (current === undefined || max === undefined) return 'Keine Daten';
  return `${current}/${max}`;
});

const latencyLabel = computed(() => {
  if (statusData.value?.latency_ms === undefined) return 'Keine Daten';
  return `${statusData.value.latency_ms} ms`;
});

const visibilityLabel = computed(() => {
  if (statusData.value?.visibility === 'private') return 'Passwort';
  if (statusData.value?.visibility === 'public') return 'Öffentlich';
  return 'Passwort';
});

const passwordDisplay = computed(() => {
  return showPassword.value ? 'ember' : '*****';
});

const lastUpdatedLabel = computed(() => {
  if (!lastUpdated.value) return 'Noch nicht aktualisiert';
  return `Zuletzt aktualisiert: ${lastUpdated.value.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })}`;
});

const fetchStatus = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const response = await fetch('/api/gameservers/ttt/status');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json() as TttStatus;
    statusData.value = data;
    if (data.status === 'offline') {
      errorMessage.value = 'Der Server antwortet aktuell nicht auf die direkte Statusabfrage.';
    } else if (data.status === 'unknown') {
      errorMessage.value = 'Der Status konnte nicht eindeutig gelesen werden.';
    }
    lastUpdated.value = new Date();
  } catch {
    statusData.value = {
      status: 'unknown',
    };
    errorMessage.value = 'Status konnte nicht geladen werden.';
  } finally {
    loading.value = false;
  }
};

const togglePassword = async () => {
  showPassword.value = !showPassword.value;

  if (showPassword.value) {
    try {
      await navigator.clipboard.writeText('ember');
      passwordCopied.value = true;
      window.setTimeout(() => {
        passwordCopied.value = false;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy password to clipboard:', err);
    }
  }
};

onMounted(() => {
  fetchStatus();
  refreshTimer = window.setInterval(fetchStatus, STATUS_REFRESH_MS);
});

onUnmounted(() => {
  if (refreshTimer) {
    window.clearInterval(refreshTimer);
  }
});
</script>

<style scoped>
.hero {
  /* Shade and picture are layers of one background, so both end at the same edge */
  --shade: linear-gradient(0deg, rgba(11, 11, 11, 0.92), rgba(11, 11, 11, 0.25) 75%);

  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(380px, 27%, 480px);
  align-items: end;
  gap: 2rem;
  min-height: clamp(520px, 100vh - 440px, 760px);
  padding: 2rem;
  border-radius: 16px;
  background:
    var(--shade),
    var(--hero-image) center / cover no-repeat;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 2.2rem;
  line-height: 1.15;
}

.hero-copy p {
  max-width: 48ch;
  margin: 0.75rem 0 1.5rem;
  color: #dcdcdc;
  line-height: 1.6;
}

.join-server-link {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 50px;
  padding: 0 1.75rem;
  border-radius: 12px;
  background: var(--clr-primary);
  color: #1a1000;
  font-size: 1.05rem;
  font-weight: 700;
  transition: background 0.2s ease;
}

.join-server-link:hover {
  background: var(--clr-primary-light);
  color: #1a1000;
}

.status-panel {
  padding: 1.25rem;
  background: rgba(20, 20, 20, 0.92);
  border: 1px solid var(--clr-border);
  border-radius: 14px;
}

.status-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.status-header h3 {
  min-width: 0;
  color: var(--clr-text-primary);
  font-size: 1.1rem;
  overflow-wrap: anywhere;
}

.status-pill {
  color: var(--clr-muted);
  font-size: 0.93rem;
  white-space: nowrap;
}

.status-pill::before {
  content: '';
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 0.5rem;
  border-radius: 50%;
  background: var(--clr-muted);
}

.status-pill.online::before {
  background: var(--clr-success);
}

.status-pill.offline::before {
  background: var(--clr-danger);
}

.status-error {
  margin-top: 0.75rem;
  color: var(--clr-danger);
  font-size: 0.93rem;
  line-height: 1.45;
}

dl {
  margin: 0.75rem 0;
}

dl div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 0;
}

dl div + div {
  border-top: 1px solid var(--clr-line);
}

dt {
  color: var(--clr-muted);
  font-size: 0.93rem;
}

dd {
  min-width: 0;
  color: var(--clr-text-primary);
  overflow-wrap: anywhere;
  text-align: right;
}

.highlight-metric strong {
  color: var(--clr-primary-light);
  font-size: 1.5rem;
}

.password-display {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  width: 100%;
  min-height: 46px;
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--clr-border);
  border-radius: 10px;
  background: var(--clr-surface-2);
  color: var(--clr-muted);
  font-size: 0.93rem;
  cursor: pointer;
}

.password-display:hover {
  border-color: var(--clr-border-strong);
}

.password-text {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.password-hint {
  margin-left: auto;
  color: var(--clr-primary-light);
  font-size: 0.87rem;
}

.status-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.75rem;
  color: var(--clr-muted);
  font-size: 0.85rem;
}

.refresh-button {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--clr-muted);
  cursor: pointer;
}

.refresh-button:hover:not(:disabled) {
  background: var(--clr-surface-2);
  color: var(--clr-text-primary);
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
  margin-top: 1.25rem;
}

article {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

article img {
  display: block;
  width: 100%;
  height: 170px;
  background: #0d0d0d;
  object-fit: cover;
}

article img.contain {
  padding-top: 0.75rem;
  object-fit: contain;
}

article h3 {
  margin: 1.1rem 1.25rem 0.4rem;
  color: var(--clr-text-primary);
  font-size: 1.05rem;
}

article p {
  margin: 0 1.25rem 1.25rem;
  color: var(--clr-muted);
  font-size: 0.95rem;
  line-height: 1.5;
}

@media (min-width: 1600px) {
  .hero {
    padding: 2.5rem;
  }

  h2 {
    font-size: 2.8rem;
  }

  .hero-copy p {
    font-size: 1.1rem;
  }

  article img {
    height: 200px;
  }
}

@media (max-width: 1050px) {
  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .hero {
    --shade: linear-gradient(180deg, transparent, rgba(11, 11, 11, 0.86) 11rem);

    grid-template-columns: minmax(0, 1fr);
    padding: 1.25rem;
    padding-top: 9rem;
  }

}

@media (max-width: 560px) {
  .hero {
    padding: 7rem 0.9rem 0.9rem;
  }

  h2 {
    font-size: 1.7rem;
  }

  .join-server-link {
    justify-content: center;
    width: 100%;
  }

  .feature-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

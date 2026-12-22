<template>
  <p v-if="loading" class="hof-loading">Hall of Fame wird geladen</p>
  <div v-else class="hof-grid">
    <section
      v-for="category in categories"
      :key="category.key"
      class="hof-card"
      :style="{ '--accent': category.accent }"
    >
      <h2>
        <font-awesome-icon :icon="['fas', category.icon]" fixed-width />
        {{ category.label }}
      </h2>

      <template v-if="data[category.key]?.length">
        <router-link :to="`/ranking/player-${data[category.key][0].id}`" class="winner">
          <img :src="getLevelImage(data[category.key][0].level)" alt="" />
          <span>
            <span class="winner-name">{{ data[category.key][0].name }}</span>
            <span class="winner-value">{{ category.format(data[category.key][0].value) }}</span>
          </span>
        </router-link>
        <router-link
          v-for="(player, index) in data[category.key].slice(1)"
          :key="player.id"
          :to="`/ranking/player-${player.id}`"
          class="runner"
        >
          <span class="runner-rank">{{ index + 2 }}</span>
          <span class="runner-name">{{ player.name }}</span>
          <span class="runner-value">{{ category.format(player.value) }}</span>
        </router-link>
      </template>
      <p v-else class="no-data">Noch keine Einträge.</p>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getLevelImage } from '../../services/format';

const loading = ref(true);
const data = ref({});

const categories = [
  {
    key: 'longest_streak',
    label: 'Beharrlichster Spieler',
    icon: 'fire',
    accent: '#ff4500',
    format: (v) => `${v} Tage`
  },
  {
    key: 'current_streak',
    label: 'Heißeste Streak',
    icon: 'fire',
    accent: '#ff6b35',
    format: (v) => `${v} Tage aktiv`
  },
  {
    key: 'most_logins',
    label: 'Treuester Spieler',
    icon: 'sign-in-alt',
    accent: '#f98500',
    format: (v) => `${v} Logins`
  },
  {
    key: 'most_achievements',
    label: 'Sammler',
    icon: 'trophy',
    accent: '#ffd700',
    format: (v) => `${v} Achievements`
  },
  {
    key: 'most_active_times',
    label: 'Flexibelster Spieler',
    icon: 'calendar-week',
    accent: '#c77ddb',
    format: (v) => `${v}/28 Zeitslots`
  },
  {
    key: 'oldest_member',
    label: 'Urgestein',
    icon: 'clock',
    accent: '#c0c0c0',
    format: (v) => `${v} Tage dabei`
  }
];

onMounted(async () => {
  try {
    const res = await fetch('/api/ranking/hall-of-fame');
    if (res.ok) {
      data.value = await res.json();
    }
  } catch (e) {
    console.error('Hall of Fame fetch failed:', e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.hof-loading,
.no-data {
  padding: 3rem 1rem;
  color: var(--clr-muted);
  text-align: center;
}

.hof-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 1.25rem;
}

.hof-card {
  padding: 1.25rem 0.75rem 0.75rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0 0.6rem;
  color: var(--clr-text-primary);
  font-size: 1.05rem;
}

h2 svg {
  color: var(--accent);
}

.winner,
.runner {
  display: flex;
  align-items: center;
  border-radius: 10px;
  color: var(--clr-text-primary);
  transition: background 0.2s ease;
}

.winner:hover,
.runner:hover {
  background: var(--clr-transparent-light);
  color: var(--clr-text-primary);
}

.winner {
  gap: 1rem;
  margin: 0.6rem 0;
  padding: 0.75rem 0.6rem;
}

.winner img {
  width: 84px;
  height: 84px;
  padding: 8px;
  border: 1px solid color-mix(in srgb, var(--accent) 60%, transparent);
  border-radius: 14px;
  background: var(--clr-surface-2);
  box-shadow: 0 0 22px -6px var(--accent);
  object-fit: contain;
}

.winner > span {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.winner-name {
  font-size: 1.2rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.winner-value {
  color: var(--accent);
  font-weight: 600;
}

.runner {
  gap: 0.75rem;
  min-height: 44px;
  padding: 0 0.6rem;
  font-size: 0.95rem;
}

.runner-rank,
.runner-value {
  color: var(--clr-muted);
}

.runner-rank {
  width: 1.2rem;
  font-weight: 600;
}

.runner-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.runner-value {
  font-size: 0.88rem;
}

@media (min-width: 1200px) {
  .hof-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1600px) {
  .hof-card {
    padding: 1.5rem 1rem 1rem;
  }

  h2 {
    font-size: 1.2rem;
  }

  .winner {
    gap: 1.5rem;
    margin: 1rem 0;
  }

  .winner img {
    width: 124px;
    height: 124px;
    padding: 12px;
  }

  .winner-name {
    font-size: 1.6rem;
  }

  .winner-value {
    font-size: 1.15rem;
  }

  .runner {
    min-height: 52px;
    font-size: 1.05rem;
  }

  .runner-value {
    font-size: 0.97rem;
  }
}
</style>

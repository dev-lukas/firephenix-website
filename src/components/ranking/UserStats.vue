<!-- components/stats/UserStats.vue -->
<template>
  <div class="user-stats">
    <div class="stat-card">
      <font-awesome-icon :icon="['fas', 'users']" />
      <div class="stat-info">
        <span class="stat-value">{{ animatedStats.total_users.toLocaleString('de-DE') }}</span>
        <span class="stat-label">Nutzer</span>
      </div>
    </div>
    <div class="stat-card">
      <font-awesome-icon :icon="['fas', 'signal']" />
      <div class="stat-info">
        <span class="stat-value">{{ animatedStats.online_users.toLocaleString('de-DE') }}</span>
        <span class="stat-label">Online</span>
      </div>
    </div>
    <div class="stat-card">
      <font-awesome-icon :icon="['fas', 'clock']" />
      <div class="stat-info">
        <span class="stat-value">{{ animatedStats.total_time.toLocaleString('de-DE') }}</span>
        <span class="stat-label">Spielstunden</span>
      </div>
    </div>
    <div class="stat-card">
      <font-awesome-icon :icon="['fas', 'sign-in-alt']" />
      <div class="stat-info">
        <span class="stat-value">{{ animatedStats.total_logins.toLocaleString('de-DE') }}</span>
        <span class="stat-label">Logins</span>
      </div>
    </div>
    <div class="stat-card">
      <font-awesome-icon :icon="['fas', 'calendar-day']" />
      <div class="stat-info">
        <span class="stat-value">{{ formatDay(stats.favorite_day) }}</span>
        <span class="stat-label">Beliebtester Tag</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const stats = ref({
  total_users: 0,
  total_time: 0,
  online_users: 0,
  favorite_day: 0,
  total_logins: 0,
});

const animatedStats = ref({
  total_users: 0,
  total_time: 0,
  online_users: 0,
  total_logins: 0,
});

const animateValue = (key, to, duration = 1000) => {
  const start = animatedStats.value[key];
  const change = to - start;
  const startTime = performance.now();
  const step = (now) => {
    const elapsed = now - startTime;
    if (elapsed < duration) {
      animatedStats.value[key] = Math.round(start + change * (elapsed / duration));
      requestAnimationFrame(step);
    } else {
      animatedStats.value[key] = to;
    }
  };
  requestAnimationFrame(step);
};

const fetchStats = async () => {
  try {
    const response = await fetch('/api/ranking/stats');
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    // Animate each stat
    animateValue('total_users', data.total_users || 0);
    animateValue('online_users', data.online_users || 0);
    animateValue('total_logins', data.total_logins || 0);
    // For total_time, animate Spielstunden (minutes to hours)
    animateValue('total_time', Math.round((data.total_time || 0) / 60));
    stats.value = data;
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
};

const formatDay = (dayIndex) => {
  const days = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 
    'Donnerstag', 'Freitag', 'Samstag'];
  return days[dayIndex] || '-';
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.user-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1px;
  background: var(--clr-line);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.35rem 1.25rem;
  background: var(--clr-surface);
}

.stat-card svg {
  flex: 0 0 26px;
  color: var(--clr-primary);
  font-size: 1.4rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-value {
  color: var(--clr-text-primary);
  font-size: 1.45rem;
  font-weight: 700;
}

.stat-label {
  color: var(--clr-muted);
  font-size: 0.9rem;
}

@media (max-width: 1100px) {
  .user-stats {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .stat-card {
    grid-column: span 2;
  }

  .stat-card:nth-child(n + 4) {
    grid-column: span 3;
  }
}

@media (max-width: 600px) {
  .stat-card,
  .stat-card:nth-child(n + 4) {
    grid-column: span 3;
    padding: 1rem;
  }

  .stat-card:last-child {
    grid-column: 1 / -1;
  }

  .stat-value {
    font-size: 1.2rem;
  }
}
</style>

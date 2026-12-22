<template>
  <section class="numbers">
    <div class="headline">
      <div>
        <p class="lead">Zusammen online verbracht</p>
        <p class="hours">
          {{ formatNumber(shown.hours) }} <span>Stunden</span>
        </p>
        <p v-if="years" class="aside">
          Das sind {{ years }} Jahre ohne eine einzige Pause.
        </p>
      </div>
      <p class="online">
        <span
          class="dot"
          :class="{ on: shown.online_users }"
          aria-hidden="true"
        ></span>
        <strong>{{ formatNumber(shown.online_users) }}</strong> gerade online
      </p>
    </div>

    <dl class="facts">
      <div v-for="fact in facts" :key="fact.label">
        <dd>{{ fact.value }}</dd>
        <dt>{{ fact.label }}</dt>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Community } from '../../types/community';
import { WEEKDAYS, formatNumber } from '../../services/format';

const props = defineProps<{ community: Community | null }>();

const loaded = ref(false);
const favoriteDay = ref(0);
const target = ref({
  hours: 0,
  total_users: 0,
  online_users: 0,
  total_logins: 0,
});
const progress = ref(0);

const shown = computed(() => ({
  hours: Math.round(target.value.hours * progress.value),
  total_users: Math.round(target.value.total_users * progress.value),
  online_users: target.value.online_users,
  total_logins: Math.round(target.value.total_logins * progress.value),
}));
const years = computed(() => Math.floor(target.value.hours / 24 / 365));

const formatDate = (date: string) =>
  new Date(`${date}T12:00`).toLocaleDateString('de-DE', {
    month: 'short',
    year: 'numeric',
  });

const facts = computed(() => {
  const list = [
    { label: 'Spieler', value: formatNumber(shown.value.total_users) },
    { label: 'Logins', value: formatNumber(shown.value.total_logins) },
    {
      label: 'Beliebtester Tag',
      value: loaded.value ? WEEKDAYS[favoriteDay.value] : '-',
    },
  ];
  if (!props.community) return list;
  const { active, peak } = props.community;
  list.splice(
    1,
    0,
    { label: 'Aktiv diesen Monat', value: formatNumber(active.month) },
    { label: 'Aktiv diese Season', value: formatNumber(active.season) }
  );
  if (peak) {
    list.push({
      label: `Rekord gleichzeitig, ${formatDate(peak.date)}`,
      value: formatNumber(peak.users),
    });
  }
  return list;
});

let frame = 0;
const countUp = () => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    progress.value = 1;
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const elapsed = Math.min(1, Math.max(0, (now - start) / 1200));
    progress.value = 1 - (1 - elapsed) ** 3;
    if (elapsed < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
};

onMounted(async () => {
  try {
    const response = await fetch('/api/ranking/stats');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const stats = await response.json();
    target.value = {
      hours: Math.round(Number(stats.total_time) / 60),
      total_users: Number(stats.total_users),
      online_users: Number(stats.online_users),
      total_logins: Number(stats.total_logins),
    };
    favoriteDay.value = stats.favorite_day;
    loaded.value = true;
    countUp();
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
});
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<style scoped>
.numbers {
  background:
    radial-gradient(
        ellipse 55% 130% at 18% 110%,
        rgba(249, 133, 0, 0.2),
        transparent
      )
      border-box,
    radial-gradient(
        ellipse 40% 90% at 70% -20%,
        rgba(255, 214, 158, 0.09),
        transparent
      )
      border-box,
    var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.headline {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.5rem;
  padding: 2.5rem 2rem 2.25rem;
}

.lead,
.aside {
  color: #d0d0d0;
  font-size: 1.05rem;
}

.hours {
  margin: 0.3rem 0 0.5rem;
  color: #f98500;
  font-size: clamp(2.6rem, 5.4vw, 6rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.05;
}

.hours span {
  font-size: 0.45em;
}

.online {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #d0d0d0;
  font-size: 1.1rem;
}

.online strong {
  color: var(--clr-text-primary);
  font-size: 1.8rem;
  line-height: 1;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--clr-surface-4);
}

.dot.on {
  background: var(--clr-success);
  animation: pulse 2.4s ease-out infinite;
}

@keyframes pulse {
  from {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--clr-success) 55%, transparent);
  }

  70%,
  to {
    box-shadow: 0 0 0 12px transparent;
  }
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 1px;
  padding-top: 1px;
  background:
    linear-gradient(var(--clr-line), var(--clr-line)), var(--clr-surface);
}

.facts div {
  flex: 1 1 180px;
  padding: 1.15rem 1.5rem 1.25rem;
  background: var(--clr-surface);
}

.facts dd {
  color: var(--clr-text-primary);
  font-size: 1.6rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.facts dt {
  color: var(--clr-muted);
  font-size: 0.92rem;
}

@media (max-width: 600px) {
  .headline {
    padding: 1.5rem 1.25rem;
  }

  .facts div {
    flex-basis: 40%;
    padding: 0.9rem 1.25rem;
  }

  .facts dd {
    font-size: 1.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dot.on {
    animation: none;
  }
}
</style>

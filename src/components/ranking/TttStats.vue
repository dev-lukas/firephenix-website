<template>
  <section class="ttt">
    <h2>Trouble in Terrorist Town</h2>
    <dl class="totals">
      <div v-for="total in totals" :key="total.label">
        <dd>{{ formatNumber(total.value) }}</dd>
        <dt>{{ total.label }}</dt>
      </div>
    </dl>
    <div v-if="wins" class="wins">
      <h3>Womit unsere Spieler gewinnen</h3>
      <div class="split" aria-hidden="true">
        <span
          v-for="role in roles"
          :key="role.id"
          :class="role.id"
          :style="{ flexGrow: role.count }"
        ></span>
      </div>
      <ul>
        <li v-for="role in roles" :key="role.id">
          <span class="key" :class="role.id" aria-hidden="true"></span>
          {{ role.label }}
          <strong>{{ formatNumber((role.count / wins) * 100) }} %</strong>
          <span class="count">{{ formatNumber(role.count) }} Siege</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Community } from '../../types/community';
import { formatNumber } from '../../services/format';

const props = defineProps<{ ttt: Community['ttt'] }>();

const totals = computed(() => [
  { label: 'Spieler', value: props.ttt.players },
  { label: 'gespielte Runden aller Spieler', value: props.ttt.rounds_played },
  { label: 'Kills', value: props.ttt.kills },
]);
const roles = computed(() =>
  [
    { id: 'innocent', label: 'Unschuldig', count: props.ttt.innocent_wins },
    { id: 'detective', label: 'Detektiv', count: props.ttt.detective_wins },
    { id: 'traitor', label: 'Traitor', count: props.ttt.traitor_wins },
  ].filter((role) => role.count)
);
const wins = computed(() =>
  roles.value.reduce((sum, role) => sum + role.count, 0)
);
</script>

<style scoped>
.ttt {
  padding: 1.25rem 1.5rem 1.5rem;
  background:
    linear-gradient(
        90deg,
        var(--clr-surface) 25%,
        color-mix(in srgb, var(--clr-surface) 72%, transparent)
      )
      border-box,
    url('../../assets/images/games/ttt_rooftop.webp') center / cover no-repeat
      border-box,
    var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

h2,
h3 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

h3 {
  margin-bottom: 0.75rem;
  font-size: 1rem;
}

.totals {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 3rem;
  margin-top: 1.25rem;
}

.totals dd {
  color: var(--clr-text-primary);
  font-size: 2.1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.totals dt,
.count {
  color: #c4c4c4;
  font-size: 0.92rem;
}

.split {
  display: flex;
  gap: 2px;
  height: 22px;
  border-radius: 5px;
  overflow: hidden;
}

.split span {
  flex-basis: 0;
}

.innocent {
  background: #3a9a5b;
}

.detective {
  background: #3f7fd6;
}

.traitor {
  background: #d5493f;
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2.25rem;
  margin-top: 0.9rem;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--clr-text-primary);
}

.key {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.wins {
  margin-top: 1.75rem;
}

@media (min-width: 1200px) {
  .ttt {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    column-gap: 3rem;
    padding-block: 1.5rem 1.75rem;
  }

  h2 {
    grid-column: 1 / -1;
  }

  .wins {
    margin-top: 1rem;
  }
}
</style>

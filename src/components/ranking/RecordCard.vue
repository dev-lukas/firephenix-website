<template>
  <article class="record">
    <h3>{{ record.label }}</h3>
    <p class="about">{{ record.about }}</p>

    <router-link :to="`/ranking/player-${holder.id}`" class="holder">
      <img :src="getLevelImage(holder.level)" alt="" />
      <span class="holder-name">{{ holder.name }}</span>
      <span class="holder-value">{{ record.format(holder.value) }}</span>
    </router-link>

    <router-link
      v-for="entry in entries.slice(1)"
      :key="entry.id"
      :to="`/ranking/player-${entry.id}`"
      class="chaser"
    >
      <span class="place" :class="`place-${entry.place}`">{{
        entry.place
      }}</span>
      <span class="chaser-name">{{ entry.name }}</span>
      <span class="chaser-value">{{ record.format(entry.value) }}</span>
    </router-link>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { RecordDefinition, RecordEntry } from '../../services/records';
import { getLevelImage } from '../../services/format';

const props = defineProps<{
  record: RecordDefinition;
  entries: RecordEntry[];
}>();
const holder = computed(() => props.entries[0]);
</script>

<style scoped>
.record {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.35rem 0.85rem 0.85rem;
  background:
    radial-gradient(
        ellipse 60% 48% at 50% 38%,
        rgba(255, 205, 140, 0.1),
        transparent
      )
      border-box,
    var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  text-align: center;
  transition: border-color 0.25s ease;
}

.record:hover {
  border-color: var(--clr-border-strong);
}

h3 {
  color: var(--clr-text-primary);
  font-size: 1.15rem;
}

.about {
  color: var(--clr-muted);
  font-size: 0.89rem;
}

.holder {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  margin: 0.75rem 0;
  padding: 0.75rem 0.5rem;
  border-radius: 12px;
  color: var(--clr-text-primary);
}

.holder:hover,
.chaser:hover {
  color: var(--clr-text-primary);
}

.holder img {
  width: 128px;
  height: 128px;
  object-fit: contain;
  filter: saturate(0.85) drop-shadow(0 12px 14px rgba(0, 0, 0, 0.45));
  transition: transform 0.4s var(--transition-smooth);
}

.holder:hover img {
  transform: translateY(-4px);
}

.holder-name {
  max-width: 100%;
  margin-top: 0.6rem;
  background: linear-gradient(
    180deg,
    #fbf0d6 12%,
    var(--clr-place-1) 52%,
    #8a6a38 105%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 1.55rem;
  font-weight: 700;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.holder-value {
  font-size: 1.08rem;
  font-variant-numeric: tabular-nums;
}

.chaser {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 44px;
  padding: 0 0.6rem;
  border-top: 1px solid var(--clr-line);
  color: var(--clr-text-primary);
  text-align: left;
}

.chaser:hover {
  background: var(--clr-transparent-light);
}

.place {
  width: 1.1rem;
  font-size: 1.1rem;
  font-weight: 700;
}

.place-1 {
  color: var(--clr-place-1);
}

.place-2 {
  color: var(--clr-place-2);
}

.place-3 {
  color: #cf9878;
}

.chaser-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chaser-value {
  color: var(--clr-muted);
  font-size: 0.93rem;
  font-variant-numeric: tabular-nums;
}

/* Twelve full-size cards would be a very long page on a phone */
@media (max-width: 600px) {
  .record {
    text-align: left;
  }

  h3,
  .about {
    padding-inline: 0.6rem;
  }

  .holder {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    align-items: center;
    column-gap: 1rem;
    margin: 0.4rem 0;
    padding: 0.4rem 0.6rem;
  }

  .holder img {
    grid-row: span 2;
    width: 84px;
    height: 84px;
  }

  .holder-name {
    align-self: end;
    margin: 0;
    font-size: 1.35rem;
  }

  .holder-value {
    align-self: start;
  }
}
</style>

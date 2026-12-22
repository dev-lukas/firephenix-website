<template>
  <div class="settings-row" :class="{ dimmed }">
    <div class="row-main">
      <div class="row-icon">
        <img v-if="image" :src="image" alt="" />
        <slot v-else name="icon"></slot>
      </div>
      <div class="row-text">
        <h3>{{ title }} <span v-if="tag" class="row-tag">{{ tag }}</span></h3>
        <p v-if="description">{{ description }}</p>
      </div>
      <div class="row-control"><slot></slot></div>
    </div>
    <div class="row-details" :class="{ open: expanded }" :inert="!expanded">
      <div class="row-details-inner">
        <div class="row-details-content"><slot name="details"></slot></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
  image?: string;
  tag?: string;
  expanded?: boolean;
  dimmed?: boolean;
}>();
</script>

<style scoped>
.settings-row + .settings-row {
  border-top: 1px solid var(--clr-line);
}

.row-main {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.25rem;
  min-height: 76px;
}

.row-icon {
  flex: 0 0 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--clr-surface-2);
  color: var(--clr-primary);
}

.row-icon img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.row-text {
  flex: 1;
  min-width: 0;
}

.row-text h3 {
  color: var(--clr-text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.row-text p {
  margin-top: 0.2rem;
  color: var(--clr-muted);
  font-size: 0.9rem;
  line-height: 1.45;
}

.row-tag {
  margin-left: 0.4rem;
  padding: 0.1rem 0.5rem;
  border-radius: 6px;
  background: var(--clr-transparent-middle);
  color: var(--clr-muted);
  font-size: 0.72rem;
  font-weight: 500;
  vertical-align: middle;
}

.row-control {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dimmed .row-icon,
.dimmed .row-text {
  opacity: 0.6;
}

.row-details {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s var(--transition-smooth);
}

.row-details.open {
  grid-template-rows: 1fr;
}

.row-details-inner {
  overflow: hidden;
}

.row-details-content {
  padding: 0 1.25rem 1.25rem calc(1.25rem + 40px + 1rem);
}

@media (max-width: 600px) {
  .row-main {
    flex-wrap: wrap;
    padding: 1rem;
  }

  .row-details-content {
    padding: 0 1rem 1rem;
  }
}
</style>

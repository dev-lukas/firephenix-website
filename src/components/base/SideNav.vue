<template>
  <aside class="side-nav">
    <slot></slot>
    <nav ref="navRef" class="nav-list" :aria-label="label">
      <span class="nav-indicator" :style="indicatorStyle"></span>
      <template v-for="(group, index) in groups" :key="index">
        <p v-if="group.label" class="nav-label">{{ group.label }}</p>
        <button
          v-for="item in group.items"
          :key="item.id"
          type="button"
          class="nav-item"
          :class="{ active: item.id === active }"
          :data-section="item.id"
          :aria-current="item.id === active ? 'page' : undefined"
          @click="$emit('navigate', item.id)"
        >
          <font-awesome-icon v-if="item.icon" :icon="item.icon" fixed-width />
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="nav-badge" :aria-label="`${item.badge} abholbar`">
            {{ item.badge }}
          </span>
        </button>
      </template>
      <button v-if="action" type="button" class="nav-item action" @click="$emit('action')">
        <font-awesome-icon :icon="action.icon" fixed-width />
        <span>{{ action.label }}</span>
      </button>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';

export interface SideNavGroup {
  label?: string;
  items: { id: string; label: string; icon?: IconDefinition; badge?: number }[];
}

const props = defineProps<{
  groups: SideNavGroup[];
  active: string;
  label: string;
  action?: { label: string; icon: IconDefinition };
}>();

defineEmits<{
  (e: 'navigate', section: string): void;
  (e: 'action'): void;
}>();

// The highlight glides to the active entry
const navRef = ref<HTMLElement | null>(null);
const indicatorStyle = ref<Record<string, string>>({ opacity: '0' });

const moveIndicator = async () => {
  await nextTick();
  const target = navRef.value?.querySelector<HTMLElement>(
    `[data-section="${props.active}"]`
  );
  if (!target || !navRef.value) {
    indicatorStyle.value = { opacity: '0' };
    return;
  }
  indicatorStyle.value = {
    opacity: '1',
    width: `${target.offsetWidth}px`,
    height: `${target.offsetHeight}px`,
    transform: `translate(${target.offsetLeft}px, ${target.offsetTop}px)`,
  };
  const nav = navRef.value;
  if (nav.scrollWidth > nav.clientWidth) {
    nav.scrollTo({
      left: target.offsetLeft - (nav.clientWidth - target.offsetWidth) / 2,
      behavior: 'smooth',
    });
  }
};

let observer: ResizeObserver | undefined;
onMounted(() => {
  moveIndicator();
  if (navRef.value && 'ResizeObserver' in window) {
    observer = new ResizeObserver(moveIndicator);
    observer.observe(navRef.value);
  }
});
onBeforeUnmount(() => observer?.disconnect());
watch(() => [props.active, props.groups], moveIndicator);
</script>

<style scoped>
.side-nav {
  position: sticky;
  top: 84px;
  display: flex;
  flex-direction: column;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  max-height: calc(100vh - 100px);
  overflow: hidden auto;
  scrollbar-width: thin;
}

.nav-list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.75rem;
}

.nav-indicator {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 10px;
  background: var(--clr-primary-transparent);
  transition:
    transform 0.32s var(--transition-smooth),
    width 0.32s var(--transition-smooth),
    opacity 0.2s ease;
  pointer-events: none;
}

.nav-label {
  padding: 0.6rem 0.75rem 0.3rem;
  color: var(--clr-muted);
  font-size: 0.8rem;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 44px;
  padding: 0.6rem 0.75rem;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--clr-muted);
  font-size: 0.97rem;
  font-weight: 500;
  text-align: left;
  line-height: 1.35;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background 0.2s ease;
}

.nav-item:hover:not(.active) {
  background: var(--clr-transparent-light);
  color: var(--clr-text-primary);
}

.nav-item.active {
  color: var(--clr-primary-light);
}

.nav-badge {
  margin-left: auto;
  min-width: 22px;
  padding: 0.1rem 0.4rem;
  border-radius: 11px;
  background: var(--clr-primary);
  color: var(--clr-background);
  font-size: 0.78rem;
  font-weight: 700;
  text-align: center;
}

.action {
  margin-top: 0.75rem;
}

.action::before {
  content: '';
  position: absolute;
  inset: -0.5rem 0 auto;
  border-top: 1px solid var(--clr-line);
}

@media (max-width: 960px) {
  .side-nav {
    position: static;
    max-height: none;
    overflow: hidden;
  }

  .nav-list {
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 0.5rem;
  }

  .nav-item {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .nav-label,
  .action::before {
    display: none;
  }

  .action {
    margin: 0 0 0 auto;
  }
}
</style>

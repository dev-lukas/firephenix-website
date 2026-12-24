<template>
  <div class="segmented" role="group" :aria-label="label">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      type="button"
      :class="{ active: tab.id === modelValue }"
      :aria-pressed="tab.id === modelValue"
      @click="$emit('update:modelValue', tab.id)"
    >
      <font-awesome-icon v-if="tab.icon" :icon="tab.icon" />
      {{ tab.label }}
      <span v-if="tab.dot" class="dot" aria-hidden="true"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
export interface SegmentedTab {
  id: string;
  label: string;
  icon?: string[];
  dot?: boolean;
}

defineProps<{ tabs: SegmentedTab[]; modelValue: string; label: string }>();
defineEmits<{ (e: 'update:modelValue', id: string): void }>();
</script>

<style scoped>
.segmented {
  display: flex;
  gap: 0.25rem;
  width: fit-content;
  max-width: 100%;
  padding: 0.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 12px;
}

button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 40px;
  padding: 0.5rem 1.1rem;
  border: 0;
  border-radius: 9px;
  background: none;
  color: var(--clr-muted);
  font-size: 0.93rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

button:hover {
  color: var(--clr-text-primary);
}

button.active {
  background: var(--clr-primary-transparent);
  color: var(--clr-primary-light);
}

.dot {
  position: absolute;
  top: 8px;
  right: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--clr-primary-light);
}

@media (max-width: 760px) {
  .segmented {
    width: 100%;
  }

  button {
    flex: 1 1 auto;
    padding: 0.5rem 0.4rem;
    font-size: 0.88rem;
  }

  button svg {
    display: none;
  }
}
</style>

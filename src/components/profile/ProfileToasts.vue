<template>
  <TransitionGroup name="toast" tag="div" class="toasts" role="status">
    <div v-for="toast in toasts" :key="toast.id" class="toast" :class="toast.type">
      <font-awesome-icon
        :icon="toast.type === 'success' ? faCheckCircle : faExclamationCircle"
      />
      <span>{{ toast.message }}</span>
    </div>
  </TransitionGroup>
</template>

<script setup lang="ts">
import {
  faCheckCircle,
  faExclamationCircle,
} from '@fortawesome/free-solid-svg-icons';
import { useToast } from '../../composables/useToast';

const { toasts } = useToast();
</script>

<style scoped>
.toasts {
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1100;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: max-content;
  max-width: calc(100vw - 2rem);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 1.2rem;
  background: var(--clr-surface-2);
  border: 1px solid var(--clr-border-strong);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  color: var(--clr-text-primary);
  font-size: 0.95rem;
}

.success svg {
  color: var(--clr-success);
}

.error svg {
  color: var(--clr-danger);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s var(--transition-smooth);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>

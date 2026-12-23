<template>
  <dialog ref="dialogRef" @close="$emit('close')" @cancel="onCancel">
    <form class="dialog" @submit.prevent="confirm">
      <header>
        <h2>{{ title }}</h2>
        <button
          type="button"
          class="close"
          aria-label="Schließen"
          :disabled="busy"
          @click="dialogRef?.close()"
        >
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </header>
      <fieldset :disabled="busy"><slot></slot></fieldset>
      <footer>
        <p class="error" role="alert">{{ error }}</p>
        <button
          type="button"
          class="button"
          :disabled="busy"
          @click="dialogRef?.close()"
        >
          Abbrechen
        </button>
        <button
          type="submit"
          class="button confirm"
          :class="{ danger }"
          :disabled="disabled || busy"
        >
          {{ busy ? 'Einen Moment …' : confirmLabel }}
        </button>
      </footer>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

const props = defineProps<{
  title: string;
  confirmLabel: string;
  submit: () => Promise<void>;
  disabled?: boolean;
  danger?: boolean;
}>();

defineEmits<{ (e: 'close'): void }>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const busy = ref(false);
const error = ref('');

onMounted(() => dialogRef.value?.showModal());

// Escape must not hide an action that is still running
const onCancel = (event: Event) => {
  if (busy.value) event.preventDefault();
};

const confirm = async () => {
  if (busy.value || props.disabled) return;
  busy.value = true;
  error.value = '';
  try {
    await props.submit();
    dialogRef.value?.close();
  } catch (reason) {
    error.value = (reason as Error).message;
  } finally {
    busy.value = false;
  }
};
</script>

<style scoped>
dialog {
  width: min(620px, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  border: 1px solid var(--clr-border-strong);
  border-radius: 16px;
  background: var(--clr-surface);
  color: var(--clr-text-primary);
}

dialog::backdrop {
  background: rgba(0, 0, 0, 0.65);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem 0;
}

h2 {
  font-size: 1.25rem;
}

.close {
  width: 40px;
  height: 40px;
  margin-right: -0.6rem;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--clr-muted);
  font-size: 1.1rem;
  cursor: pointer;
}

.close:hover {
  background: var(--clr-transparent-light);
  color: var(--clr-text-primary);
}

fieldset {
  display: grid;
  gap: 1.1rem;
  min-width: 0;
  padding: 0.75rem 1.5rem 1.25rem;
  border: 0;
}

footer {
  position: sticky;
  bottom: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--clr-line);
  background: var(--clr-surface);
}

.error {
  flex: 1 1 200px;
  color: var(--clr-danger);
  line-height: 1.4;
}

.button {
  min-height: 42px;
  padding: 0.5rem 1.2rem;
  border: 1px solid var(--clr-transparent-middle);
  border-radius: 10px;
  background: var(--clr-surface-2);
  color: var(--clr-text-primary);
  font-size: 0.97rem;
  font-weight: 600;
  cursor: pointer;
}

.button:hover:not(:disabled) {
  background: var(--clr-surface-3);
}

.confirm {
  border-color: transparent;
  background: var(--clr-primary);
  color: #1a1000;
}

.confirm:hover:not(:disabled) {
  background: var(--clr-primary-light);
}

.confirm.danger {
  background: var(--clr-danger);
}

.button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

:is(button, a):focus-visible,
fieldset :slotted(:focus-visible) {
  outline: 2px solid var(--clr-primary-light);
  outline-offset: 2px;
}
</style>

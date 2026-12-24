<template>
  <button type="button" :aria-label="label" :title="label" @click="copy">
    <font-awesome-icon :icon="copied ? ['fas', 'check'] : ['fas', 'copy']" />
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useToast } from '../../../composables/useToast';

const props = defineProps<{ value: string; label: string }>();
const { showToast } = useToast();
const copied = ref(false);

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.value);
    copied.value = true;
    window.setTimeout(() => (copied.value = false), 1500);
  } catch {
    showToast('Kopieren hat nicht geklappt.', 'error');
  }
};
</script>

<style scoped>
button {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--clr-muted);
  cursor: pointer;
}

button:hover {
  background: var(--clr-transparent-light);
  color: var(--clr-text-primary);
}
</style>

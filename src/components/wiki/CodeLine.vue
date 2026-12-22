<template>
  <div class="code-line">
    <pre><code>{{ code }}</code></pre>
    <button type="button" @click="copy">{{ copied ? 'Kopiert' : 'Kopieren' }}</button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';

const props = defineProps<{ code: string }>();
const copied = ref(false);
let timer: number | undefined;

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.code);
    copied.value = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (copied.value = false), 2000);
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
  }
};

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<style scoped>
.code-line {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin: 0.75rem 0 1.1rem;
  padding: 0.35rem 0.35rem 0.35rem 1rem;
  background: #0d0d0d;
  border: 1px solid var(--clr-line);
  border-radius: 10px;
}

pre {
  flex: 1;
  min-width: 0;
  padding: 0.45rem 0;
  overflow-x: auto;
}

code {
  color: var(--clr-text-primary);
  font-family: Consolas, Monaco, monospace;
  font-size: 0.92rem;
  line-height: 1.5;
}

button {
  min-height: 36px;
  padding: 0 0.8rem;
  border: 0;
  border-radius: 7px;
  background: var(--clr-surface-2);
  color: var(--clr-muted);
  font-size: 0.85rem;
  cursor: pointer;
}

button:hover {
  color: var(--clr-text-primary);
}
</style>

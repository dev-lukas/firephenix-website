<template>
  <header class="page-header">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="intro">{{ intro }}</p>
    </div>
    <slot></slot>
  </header>
</template>

<script setup lang="ts">
defineProps<{ title: string; intro?: string }>();
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  margin-bottom: 1.5rem;
}

h1 {
  color: var(--clr-text-primary);
  font-size: 1.9rem;
  line-height: 1.2;
}

p {
  max-width: 65ch;
  margin-top: 0.4rem;
  color: var(--clr-muted);
  line-height: 1.5;
}
</style>

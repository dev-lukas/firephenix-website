<template>
  <span
    class="head"
    :style="{
      '--size': `${size}px`,
      '--skin': skin ? `url(${skin})` : 'none',
    }"
    aria-hidden="true"
  ></span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ skin?: string | null; size?: number }>(), {
  skin: null,
  size: 40,
});
</script>

<style scoped>
/* A skin is a sheet of 8x8 fields, eight in a row: the face is field (1,1),
   the hat above it field (5,1). */
.head {
  display: block;
  flex: 0 0 var(--size);
  width: var(--size);
  height: var(--size);
  border-radius: 6px;
  background-color: var(--clr-surface-3);
  background-image: var(--skin), var(--skin);
  background-position:
    calc(var(--size) * -5) calc(var(--size) * -1),
    calc(var(--size) * -1) calc(var(--size) * -1);
  background-size: calc(var(--size) * 8) auto;
  /* Dark skins would vanish on the dark page */
  box-shadow: 0 0 0 2px var(--clr-surface-4);
  image-rendering: pixelated;
}
</style>

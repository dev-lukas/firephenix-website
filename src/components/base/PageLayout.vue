<template>
  <main class="page" :class="{ 'with-sidebar': $slots.sidebar }">
    <slot name="sidebar"></slot>
    <div class="page-content"><slot></slot></div>
  </main>
</template>

<style scoped>
.page {
  position: relative;
  z-index: 1;
  width: 100%;
  min-height: 100vh;
  /* Same side padding as the navbar, so a sidebar lines up with the logo */
  padding: 84px 1.5rem 4rem;
}

/* Use the whole screen, but stop before lines and rows get too long to follow */
.page-content {
  width: 100%;
  min-width: 0;
  max-width: 2100px;
  margin: 0 auto;
}

.with-sidebar {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  align-items: start;
  gap: 2rem;
}

.with-sidebar .page-content {
  margin: 0;
}

/* Room for the floating cookie button next to the content */
@media (min-width: 1200px) {
  .page {
    padding-inline: 5.5rem;
  }

  .page.with-sidebar {
    padding-left: 1.5rem;
  }
}

/* One visible focus style for all content pages */
.page :deep(:is(a, button, input, select, summary):focus-visible) {
  outline: 2px solid var(--clr-primary-light);
  outline-offset: 2px;
}

@media (max-width: 960px) {
  .page {
    padding: 76px 1rem 5rem;
  }

  .with-sidebar {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .page :deep(*),
  .page :deep(*)::before,
  .page :deep(*)::after {
    animation-duration: 0.01ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>

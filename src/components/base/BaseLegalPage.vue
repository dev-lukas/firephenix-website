<template>
  <PageLayout>
    <template v-if="sections.length > MIN_SECTIONS_FOR_NAV" #sidebar>
      <SideNav
        :groups="[{ label: 'Inhalt', items: sections }]"
        :active="activeSection"
        label="Inhalt"
        @navigate="scrollToSection"
      />
    </template>
    <article>
      <PageHeader :title="title" :intro="lastUpdated && `Zuletzt aktualisiert: ${lastUpdated}`" />
      <div ref="content" class="legal-content"><slot></slot></div>
    </article>
  </PageLayout>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import PageHeader from './PageHeader.vue';
import PageLayout from './PageLayout.vue';
import SideNav from './SideNav.vue';

const MIN_SECTIONS_FOR_NAV = 3;
const NAVBAR_OFFSET = 120;

defineProps<{
  title: string;
  lastUpdated?: string;
}>();

const content = ref<HTMLElement | null>(null);
const sections = ref<{ id: string; label: string }[]>([]);
const activeSection = ref('');

const headings = () => [...(content.value?.querySelectorAll('h2') ?? [])];

const updateActive = () => {
  const passed = headings().filter(
    (heading) => heading.getBoundingClientRect().top <= NAVBAR_OFFSET + 10
  );
  const atEnd =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  activeSection.value = atEnd
    ? (sections.value.at(-1)?.id ?? '')
    : (passed.at(-1)?.id ?? sections.value[0]?.id ?? '');
};

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

onMounted(() => {
  sections.value = headings().map((heading, index) => {
    heading.id = `abschnitt-${index + 1}`;
    return { id: heading.id, label: heading.textContent?.trim() ?? '' };
  });
  updateActive();
  window.addEventListener('scroll', updateActive, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener('scroll', updateActive));
</script>

<style scoped>
article {
  max-width: 1000px;
}

.legal-content {
  color: #c4c4c4;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.legal-content :deep(h2) {
  margin: 2.5rem 0 0.9rem;
  scroll-margin-top: 110px;
  color: var(--clr-text-primary);
  font-size: 1.35rem;
}

.legal-content :deep(> h2:first-child) {
  margin-top: 0;
}

.legal-content :deep(h3) {
  margin: 1.5rem 0 0.5rem;
  color: var(--clr-text-primary);
  font-size: 1.1rem;
}

.legal-content :deep(h4) {
  margin: 1rem 0 0.4rem;
  color: var(--clr-text-primary);
}

.legal-content :deep(p) {
  margin-bottom: 1rem;
}

.legal-content :deep(ul) {
  margin: 1rem 0;
  padding-left: 1.5rem;
}

.legal-content :deep(li) {
  margin-bottom: 0.4rem;
}

.legal-content :deep(a) {
  color: var(--clr-primary-light);
}
</style>

<template>
  <PageLayout>
    <template #sidebar>
      <SideNav :groups="GROUPS" :active="activeTab" label="Themen" @navigate="navigate" />
    </template>

    <Transition name="page" mode="out-in">
      <article :key="activeTab" class="wiki-article">
        <PageHeader :title="topic.title" />
        <component :is="topic.component" />
      </article>
    </Transition>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  faChartSimple,
  faFileAlt,
  faGamepad,
  faGavel,
  faPersonRifle,
  faQuestionCircle,
  faRankingStar,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import PageHeader from '../components/base/PageHeader.vue';
import PageLayout from '../components/base/PageLayout.vue';
import SideNav from '../components/base/SideNav.vue';
import CommunityServerWiki from '../components/wiki/CommunityServerWiki.vue';
import GarrysModWiki from '../components/wiki/GarrysModWiki.vue';
import PatchnotesWiki from '../components/wiki/PatchnotesWiki.vue';
import RangSystemWiki from '../components/wiki/RangSystemWiki.vue';
import RulesWiki from '../components/wiki/RulesWiki.vue';
import SeasonWiki from '../components/wiki/SeasonWiki.vue';
import SupportWiki from '../components/wiki/SupportWiki.vue';
import TeamWiki from '../components/wiki/TeamWiki.vue';

const DEFAULT_TOPIC = 'rangsystem';

// The ids are used in links like /wiki?tab=saison
const TOPICS: Record<string, { title: string; component: Component }> = {
  rangsystem: { title: 'Unser Rangsystem', component: RangSystemWiki },
  saison: { title: 'Season', component: SeasonWiki },
  community: { title: 'Community Server', component: CommunityServerWiki },
  rules: { title: 'Server Regeln', component: RulesWiki },
  garry: { title: 'Counter-Strike Texturen installieren', component: GarrysModWiki },
  patchnotes: { title: 'Patchnotes', component: PatchnotesWiki },
  team: { title: 'Unser Team', component: TeamWiki },
  faq: { title: 'Support & FAQ', component: SupportWiki },
};

const GROUPS = [
  {
    label: 'Ränge und Belohnungen',
    items: [
      { id: 'rangsystem', label: 'Rangsystem', icon: faRankingStar },
      { id: 'saison', label: 'Season', icon: faChartSimple },
    ],
  },
  {
    label: 'Server',
    items: [
      { id: 'community', label: 'Community Server', icon: faGamepad },
      { id: 'rules', label: 'Server Regeln', icon: faGavel },
      { id: 'garry', label: 'Garrys Mod', icon: faPersonRifle },
      { id: 'patchnotes', label: 'Patchnotes', icon: faFileAlt },
    ],
  },
  {
    label: 'Hilfe',
    items: [
      { id: 'team', label: 'Team', icon: faUsers },
      { id: 'faq', label: 'Support & FAQ', icon: faQuestionCircle },
    ],
  },
];

const route = useRoute();
const router = useRouter();

const activeTab = computed(() => {
  const tab = String(route.query.tab ?? '');
  return Object.keys(TOPICS).includes(tab) ? tab : DEFAULT_TOPIC;
});
const topic = computed(() => TOPICS[activeTab.value]);

const navigate = (tab: string) => {
  router.push({ path: '/wiki', query: { tab } });
  window.scrollTo({ top: 0 });
};
</script>

<style scoped>
.wiki-article {
  color: #c4c4c4;
  line-height: 1.6;
}

/* :where keeps these defaults weaker than the styles of each topic */
:where(.wiki-article) :deep(h2) {
  margin: 2.25rem 0 0.9rem;
  color: var(--clr-text-primary);
  font-size: 1.25rem;
  line-height: 1.3;
}

:where(.wiki-article) :deep(h3) {
  margin: 1.5rem 0 0.5rem;
  color: var(--clr-text-primary);
  font-size: 1.08rem;
}

:where(.wiki-article) :deep(p) {
  max-width: 75ch;
  margin-bottom: 1rem;
}

.wiki-article :deep(p a) {
  color: var(--clr-primary-light);
}
</style>

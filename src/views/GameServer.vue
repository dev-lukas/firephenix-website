<template>
  <PageLayout>
    <PageHeader title="Games">
      <SegmentedTabs
        :model-value="activeTab"
        :tabs="TABS"
        label="Bereiche"
        @update:model-value="navigate"
      />
    </PageHeader>
    <Transition name="page" mode="out-in">
      <TttServerSection v-if="activeTab === 'ttt'" />
      <CommunityGroupsSection v-else />
    </Transition>
  </PageLayout>
</template>

<script setup lang="ts">
import PageHeader from '../components/base/PageHeader.vue';
import PageLayout from '../components/base/PageLayout.vue';
import SegmentedTabs from '../components/base/SegmentedTabs.vue';
import CommunityGroupsSection from '../components/gameserver/CommunityGroupsSection.vue';
import TttServerSection from '../components/gameserver/TttServerSection.vue';
import { useHashTab } from '../composables/useHashTab';

const TABS = [
  { id: 'ttt', label: 'TTT Server', icon: ['fas', 'server'] },
  { id: 'groups', label: 'Community', icon: ['fas', 'users'] },
];

const { activeTab, navigate } = useHashTab(TABS.map((tab) => tab.id));
</script>

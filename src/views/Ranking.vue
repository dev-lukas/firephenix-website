<template>
  <PageLayout>
    <PageHeader title="Rangliste">
      <SegmentedTabs
        :model-value="activeTab"
        :tabs="TABS"
        label="Ranglisten"
        @update:model-value="navigate"
      />
    </PageHeader>

    <Transition name="page" mode="out-in">
      <div :key="activeTab" class="sections" :class="activeTab">
        <template v-if="activeTab === 'server-stats'">
          <UserStats />
          <UsageChart />
          <UserDistribution />
        </template>
        <template v-else-if="activeTab === 'all-time'">
          <RankingList />
          <PlayerTable title="Alle Spieler" endpoint="/api/ranking" />
        </template>
        <template v-else-if="activeTab === 'seasonal'">
          <SeasonStage />
          <PlayerTable title="Alle Spieler dieser Season" endpoint="/api/ranking/season" show-division />
        </template>
        <HallOfFame v-else />
      </div>
    </Transition>
  </PageLayout>
</template>

<script setup lang="ts">
import PageHeader from '../components/base/PageHeader.vue';
import PageLayout from '../components/base/PageLayout.vue';
import SegmentedTabs from '../components/base/SegmentedTabs.vue';
import HallOfFame from '../components/ranking/HallOfFame.vue';
import PlayerTable from '../components/ranking/PlayerTable.vue';
import RankingList from '../components/ranking/RankingList.vue';
import SeasonStage from '../components/ranking/SeasonStage.vue';
import UsageChart from '../components/ranking/UsageChart.vue';
import UserDistribution from '../components/ranking/UserDistribution.vue';
import UserStats from '../components/ranking/UserStats.vue';
import { useHashTab } from '../composables/useHashTab';

const TABS = [
  { id: 'server-stats', label: 'Statistik', icon: ['fas', 'square-poll-vertical'] },
  { id: 'all-time', label: 'Gesamt', icon: ['fas', 'trophy'] },
  { id: 'seasonal', label: 'Season', icon: ['fas', 'star'] },
  { id: 'hall-of-fame', label: 'Hall of Fame', icon: ['fas', 'ranking-star'] },
];

const { activeTab, navigate } = useHashTab(TABS.map((tab) => tab.id));
</script>

<style scoped>
.sections {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

@media (min-width: 1400px) {
  .server-stats {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }

  .server-stats > :first-child {
    grid-column: 1 / -1;
  }
}

</style>

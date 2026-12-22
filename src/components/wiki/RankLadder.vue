<template>
  <div class="ladder" role="table" :aria-label="label">
    <div class="ladder-head" role="row">
      <span role="columnheader">{{ firstColumn }}</span>
      <span role="columnheader">Zeit</span>
      <span role="columnheader">Belohnung</span>
    </div>
    <div v-for="step in steps" :key="step.name" class="ladder-row" role="row">
      <span class="step" role="cell"><img loading="lazy" :src="step.image" alt="" />{{ step.name }}</span>
      <span class="time" role="cell">{{ step.time }}</span>
      <span class="rewards" role="cell">
        <span v-for="reward in step.rewards" :key="reward.text">
          <img
            v-if="reward.platform"
            :src="PLATFORMS[reward.platform].image"
            :alt="PLATFORMS[reward.platform].name"
          />
          {{ reward.text }}
        </span>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import discordImage from '../../assets/images/other/discord.webp';
import teamspeakImage from '../../assets/images/other/teamspeak.webp';

export interface LadderStep {
  name: string;
  image: string;
  time: string;
  rewards: { text: string; platform?: 'discord' | 'teamspeak' }[];
}

const PLATFORMS = {
  discord: { name: 'Discord', image: discordImage },
  teamspeak: { name: 'TeamSpeak', image: teamspeakImage },
};

defineProps<{ steps: LadderStep[]; firstColumn: string; label: string }>();
</script>

<style scoped>
.ladder {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.ladder-head,
.ladder-row {
  display: grid;
  grid-template-columns: 10rem 9rem minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  padding: 0.6rem 1.25rem;
}

.ladder-head {
  color: var(--clr-muted);
  font-size: 0.87rem;
}

.ladder-row {
  min-height: 62px;
  border-top: 1px solid var(--clr-line);
  color: var(--clr-text-primary);
}

.step {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  font-weight: 600;
}

.step img {
  width: 46px;
  height: 46px;
  object-fit: contain;
}

.time {
  color: var(--clr-muted);
  font-variant-numeric: tabular-nums;
}

.rewards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1.25rem;
  line-height: 1.4;
}

.rewards img {
  width: 18px;
  height: 18px;
  margin-right: 0.35rem;
  object-fit: contain;
  vertical-align: -4px;
}

@media (max-width: 700px) {
  .ladder-head {
    display: none;
  }

  .ladder-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.4rem 1rem;
    padding: 0.75rem 1rem;
  }

  .rewards {
    grid-column: 1 / -1;
    padding-left: calc(46px + 0.9rem);
    font-size: 0.94rem;
  }

  .rewards:not(:has(span)) {
    display: none;
  }
}
</style>

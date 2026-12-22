<template>
  <div>
    <div class="intro">
      <p>
        Das FirePhenix Rangsystem ist ein Cross-Plattform Aktivitätstracker, der es dir ermöglicht, deine Fortschritte zu verfolgen
        und Belohnungen zu verdienen, während du auf unserem Server spielst.
      </p>
      <p>
        Je mehr Zeit du investierst, desto höher steigst du im Rang auf.
        Dabei kannst du Perks freischalten, wie eigene Channel, Dateien-Uploads oder Serverrechte um andere Mitspieler zu bewegen.
        Wenn du dich unter <router-link to="/profile">Mein Profil</router-link> anmeldest, kannst du deinen Fortschritt
        zwischen verschiedenen Plattformen synchronisieren.
      </p>
    </div>
    <div class="ladders">
      <RankLadder
        v-for="(part, index) in ladders"
        :key="index"
        :steps="part"
        first-column="Level"
        :label="`${part[0].name} bis ${part[part.length - 1].name}`"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import RankLadder, { type LadderStep } from './RankLadder.vue';
import { formatLevel, getLevelImage } from '../../services/format';

const HOURS = [
  0, 5, 10, 20, 40, 50, 60, 70, 80, 90, 100, 125, 150, 175, 200, 250, 300, 400,
  600, 1200, 2500, 5000, 10000, 20000, 30000,
];

const REWARDS: Record<number, LadderStep['rewards']> = {
  2: [{ text: 'Move Shields' }, { platform: 'teamspeak', text: 'Beschreibung' }],
  3: [{ platform: 'discord', text: 'Externe Sticker & Emojis benutzen' }],
  4: [{ platform: 'teamspeak', text: 'Anstupsen' }],
  5: [{ platform: 'teamspeak', text: '1 MB Avatar' }],
  6: [{ platform: 'teamspeak', text: 'Temporären Channel erstellen' }],
  7: [{ platform: 'discord', text: 'Soundboard benutzen' }],
  8: [{ platform: 'discord', text: 'Server-Einladungen erstellen' }],
  9: [{ platform: 'teamspeak', text: 'VPN-Whitelist' }],
  10: [{ platform: 'discord', text: 'Dateien anhängen' }],
  11: [{ platform: 'teamspeak', text: 'Upload 25 MB pro Monat' }],
  15: [{ platform: 'teamspeak', text: 'Semi-permanenten Channel erstellen' }],
  16: [{ platform: 'teamspeak', text: 'Upload 50 MB pro Monat' }],
  18: [{ platform: 'teamspeak', text: '5 MB Avatar' }],
  20: [{ text: 'Moverechte für Spieler ohne Move Shield' }],
  21: [{ text: 'Eigenen permanenten Channel erstellen' }],
  22: [{ platform: 'teamspeak', text: 'Upload 200 MB pro Monat' }],
  23: [{ platform: 'teamspeak', text: 'Reservierte Slots nutzen' }],
  25: [{ text: 'Upgrade des Channels zu einem Apex-Channel' }],
};

const steps: LadderStep[] = HOURS.map((hours, index) => ({
  name: formatLevel(index + 1),
  image: getLevelImage(index + 1),
  time: `${hours.toLocaleString('de-DE')} Stunden`,
  rewards: REWARDS[index + 1] ?? [],
}));

// Side by side on wide screens, below each other otherwise
const HALF = 13;
const ladders = [steps.slice(0, HALF), steps.slice(HALF)];
</script>

<style scoped>
.ladders {
  display: grid;
  gap: 1.25rem;
  margin-top: 0.5rem;
}

@media (min-width: 1500px) {
  .intro,
  .ladders {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 1.25rem;
  }
}
</style>

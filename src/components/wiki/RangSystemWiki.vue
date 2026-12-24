<template>
  <div>
    <p>
      Das FirePhenix Rangsystem ist ein Cross-Plattform Aktivitätstracker, der es dir ermöglicht, deine Fortschritte zu
      verfolgen und Belohnungen zu verdienen, während du auf unserem Server spielst. Je mehr Zeit du investierst, desto
      höher steigst du im Rang auf. Dabei kannst du Perks freischalten, wie eigene Channel, Dateien-Uploads oder
      Serverrechte um andere Mitspieler zu bewegen.
    </p>
    <p>
      Wenn du dich unter <router-link to="/profile">Mein Profil</router-link> anmeldest, kannst du deinen Fortschritt
      zwischen verschiedenen Plattformen synchronisieren.
    </p>

    <ul class="legend">
      <li v-for="platform in PLATFORMS" :key="platform.name">
        <img :src="platform.image" alt="" /> nur auf {{ platform.name }}
      </li>
    </ul>

    <ol class="tiers">
      <li v-for="tier in tiers" :key="tier[0].name">
        <ol class="tier">
          <li v-for="level in tier" :key="level.name" class="level">
            <img loading="lazy" class="emblem" :src="level.image" alt="" />
            <h2>{{ level.name }}</h2>
            <p class="hours">{{ level.time }}</p>
            <ul v-if="level.rewards.length" class="rewards">
              <li v-for="reward in level.rewards" :key="reward.text">
                <img
                  v-if="reward.platform"
                  :src="PLATFORMS[reward.platform].image"
                  :alt="`${PLATFORMS[reward.platform].name}:`"
                />
                {{ reward.text }}
              </li>
            </ul>
          </li>
        </ol>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import discordImage from '../../assets/images/other/discord.webp';
import teamspeakImage from '../../assets/images/other/teamspeak.webp';
import { formatLevel, getLevelImage } from '../../services/format';

interface Reward {
  text: string;
  platform?: 'discord' | 'teamspeak';
}

const PLATFORMS = {
  discord: { name: 'Discord', image: discordImage },
  teamspeak: { name: 'TeamSpeak', image: teamspeakImage },
};

const HOURS = [
  0, 5, 10, 20, 40, 50, 60, 70, 80, 90, 100, 125, 150, 175, 200, 250, 300, 400,
  600, 1200, 2500, 5000, 10000, 20000, 30000,
];

const REWARDS: Record<number, Reward[]> = {
  2: [{ text: 'Move Shields' }, { platform: 'teamspeak', text: 'Beschreibung' }],
  3: [{ platform: 'discord', text: 'Externe Sticker & Emojis benutzen' }],
  4: [{ platform: 'teamspeak', text: 'Anstupsen' }],
  5: [{ platform: 'teamspeak', text: '1 MB Avatar' }],
  6: [
    { text: 'Spiel für den Community Server wählen' },
    { platform: 'teamspeak', text: 'Temporären Channel erstellen' },
  ],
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

const levels = HOURS.map((hours, index) => ({
  name: formatLevel(index + 1),
  image: getLevelImage(index + 1),
  time: `${hours.toLocaleString('de-DE')} Stunden`,
  rewards: REWARDS[index + 1] ?? [],
}));

// The emblems change their look every five levels, the last five are Prestige
const TIER_SIZE = 5;
const tiers = Array.from({ length: levels.length / TIER_SIZE }, (_, index) =>
  levels.slice(index * TIER_SIZE, (index + 1) * TIER_SIZE)
);
</script>

<style scoped>
ol,
ul {
  list-style: none;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.5rem;
  margin: 1.5rem 0 0.9rem;
  color: var(--clr-muted);
  font-size: 0.92rem;
}

.legend img,
.rewards img {
  width: 18px;
  height: 18px;
  margin-right: 0.3rem;
  object-fit: contain;
  vertical-align: -4px;
}

.tiers {
  display: grid;
  gap: 1.25rem;
}

.tier {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.level {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.25rem 1rem 1.4rem;
  text-align: center;
}

.level + .level {
  border-left: 1px solid var(--clr-line);
}

.emblem {
  width: 92px;
  height: 92px;
  object-fit: contain;
}

h2 {
  margin: 0.5rem 0 0;
  font-size: 1.12rem;
}

.level .hours {
  margin: 0;
  color: var(--clr-muted);
  font-variant-numeric: tabular-nums;
}

.rewards {
  margin-top: 0.6rem;
  color: var(--clr-text-primary);
  line-height: 1.45;
}

/* One level per line, with the emblem on the left */
@media (max-width: 1000px) {
  .tier {
    grid-template-columns: minmax(0, 1fr);
  }

  .level {
    display: grid;
    grid-template-columns: 52px minmax(0, 1fr) auto;
    column-gap: 1rem;
    padding: 0.7rem 1.1rem;
    text-align: left;
  }

  .level + .level {
    border-top: 1px solid var(--clr-line);
    border-left: 0;
  }

  .emblem {
    grid-row: span 2;
    width: 52px;
    height: 52px;
  }

  h2 {
    margin: 0;
  }

  .rewards {
    grid-column: 2 / -1;
    margin: 0;
    font-size: 0.95rem;
  }

  .level:not(:has(.rewards)) .emblem {
    grid-row: auto;
  }
}
</style>

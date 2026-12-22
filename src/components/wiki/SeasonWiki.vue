<template>
  <div>
    <p>
      Da das FirePhenix Rangsystem ein kumulatives System ist, ist es oft neueren Spielern nicht möglich, mit den alten
      Spielern mitzuhalten. Daher wurde ein jährliches Season-System eingeführt, das es auch neuen Spielern ermöglicht,
      Erfolge zu feiern und die Spitze einer Rangliste zu erreichen.
    </p>

    <h2>Das ist anders als im normalen Rangsystem</h2>
    <ul class="differences">
      <li v-for="difference in DIFFERENCES" :key="difference.title">
        <h3>{{ difference.title }}</h3>
        <p>{{ difference.text }}</p>
      </li>
    </ul>

    <h2>Ränge und Belohnungen</h2>
    <ol class="divisions">
      <li v-for="division in divisions" :key="division.rank.id" :style="{ '--rank-color': division.rank.color }">
        <span class="frame"><img loading="lazy" :src="division.rank.image" alt="" /></span>
        <h3>{{ division.rank.name }}</h3>
        <p class="time">{{ division.time }}</p>
        <ul>
          <li v-for="reward in division.rewards" :key="reward">{{ reward }}</li>
        </ul>
      </li>
    </ol>
    <p class="footnote">* Nur für den besten Spieler der Season.</p>

    <h2>TTT Skins der {{ collection.title }}</h2>
    <p>
      Wenn du mindestens Silber erreichst, erhältst du einen TTT-Skin. Mit jedem höheren Rang kommt ein weiterer dazu.
      Abholen kannst du sie in deinem <router-link to="/profile#cosmetics">Profil unter Kosmetik</router-link>.
    </p>
    <ul class="skins">
      <li v-for="skin in collection.skins" :key="skin.key">
        <img loading="lazy" width="800" height="800" :src="skin.image" :alt="`TTT Skin für ${skin.rank.name}`" />
        <span><img :src="skin.rank.image" alt="" />{{ skin.rank.name }}</span>
      </li>
    </ul>
    <p class="footnote">
      Das ist nur eine Abbildung der TTT Skins, die Ingame-Version kann etwas vom Artwork abweichen. Du kannst die Skins
      jederzeit im Ingame Skinshop betrachten.
    </p>

    <div class="extras">
      <section>
        <h2>Profil-Rahmen</h2>
        <p>
          Je nach Rang erhältst du einen speziellen Glanzeffekt für dein Profilbild, welcher jedem Spieler, der dein
          Profil besucht, zeigt, wie hoch du in der letzten Season abgeschlossen hast. Die Farben siehst du oben bei den
          Rängen.
        </p>
      </section>
      <section>
        <h2><img loading="lazy" :src="apexImage" alt="" />Apex Channel</h2>
        <p>
          Solltest du als Bester eine Season abschließen, erhältst du zusätzlich, was sonst nur Prestige V Spielern
          vorbehalten ist: Du kannst deinen Channel zu einem Apex Channel aufwerten. Dies ist ein permanenter Channel,
          welcher an der höchsten Stelle des Discord und TeamSpeak Servers thront. Zeige allen Spielern, dass du zum
          Apex gehörst!
        </p>
        <p class="footnote">
          Dies ist nur ein Upgrade für deinen permanenten Channel. Du musst trotzdem Prestige I erreichen.
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import apexImage from '../../assets/images/achievements/apex.webp';
import { RANKS, SEASONS, getCurrentSeason } from '../../services/cosmetics';

const DIFFERENCES = [
  { title: 'Jedes Jahr von vorn', text: 'Am Ende einer Season wird sämtlicher Fortschritt zurückgesetzt.' },
  {
    title: 'Belohnung am Ende',
    text: 'Du erhältst sie nicht sofort, sondern erst, wenn du den Rang bis zum Reset halten konntest.',
  },
  {
    title: 'Nur zehn Phönixe',
    text: 'Für den obersten Rang zählt keine feste Zeit. Ihn erhalten nur die besten zehn Spieler.',
  },
  {
    title: 'Rein kosmetisch',
    text: 'Rechte auf TeamSpeak und Discord gibt es nur im normalen Rangsystem.',
  },
];

const TIMES = [
  '0 Stunden',
  '25 Stunden',
  '50 Stunden',
  '100 Stunden',
  '150 Stunden',
  'Top 10 in Diamant',
];

const divisions = RANKS.map((rank, index) => ({
  rank,
  time: TIMES[index],
  rewards: [
    'Profil-Rahmen',
    ...(rank.id >= 2 ? ['TTT Skin'] : []),
    ...(rank.id >= 3 ? ['Errungenschaft'] : []),
    ...(rank.id >= 6 ? ['Apex Channel Upgrade *'] : []),
  ],
}));

const collection = SEASONS.find(({ season }) => season === getCurrentSeason()) ?? SEASONS[0];
</script>

<style scoped>
ol,
ul {
  list-style: none;
}

h2 {
  margin-top: 2.75rem;
}

.differences,
.divisions,
.skins,
.extras {
  display: grid;
  gap: 1.25rem;
}

.differences {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.differences li {
  padding-top: 0.9rem;
  border-top: 2px solid var(--clr-border-strong);
}

.differences h3,
.divisions h3 {
  margin: 0;
}

.differences p {
  margin: 0.25rem 0 0;
}

.divisions {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.divisions > li {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.75rem 0.75rem 1.5rem;
  text-align: center;
}

.divisions > li + li {
  border-left: 1px solid var(--clr-line);
}

.frame {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  margin-bottom: 1rem;
  border: 1px solid color-mix(in srgb, var(--rank-color) 60%, transparent);
  border-radius: 18px;
  background: var(--clr-surface-2);
  box-shadow: 0 0 22px -5px var(--rank-color);
}

.frame img {
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.divisions .time {
  margin: 0 0 0.7rem;
  color: var(--clr-muted);
}

.divisions ul {
  color: var(--clr-text-primary);
}

.footnote {
  margin: 0.9rem 0 0;
  color: var(--clr-muted);
  font-size: 0.9rem;
}

.skins {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.skins li {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

/* The figures are slim and centred, so a portrait format only removes empty sides */
.skins li > img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
}

.skins span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.6rem;
  color: var(--clr-text-primary);
  font-weight: 600;
}

.skins span img {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.extras {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 2.75rem;
}

.extras section {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.extras h2 {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 36px;
  margin: 0 0 0.6rem;
}

.extras h2 img {
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.extras p:last-child {
  margin-bottom: 0;
}

@media (max-width: 1200px) {
  .differences {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .divisions {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .divisions > li:nth-child(4) {
    border-left: 0;
  }

  .divisions > li:nth-child(n + 4) {
    border-top: 1px solid var(--clr-line);
  }

  .extras {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .differences {
    grid-template-columns: minmax(0, 1fr);
  }

  .divisions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .divisions > li:nth-child(n) {
    border-left: 0;
  }

  .divisions > li:nth-child(even) {
    border-left: 1px solid var(--clr-line);
  }

  .divisions > li:nth-child(n + 3) {
    border-top: 1px solid var(--clr-line);
  }

  /* Swipe through the skins instead of shrinking them */
  .skins {
    grid-template-columns: repeat(5, 62%);
    gap: 0.75rem;
    overflow-x: auto;
    scroll-snap-type: x proximity;
  }

  .skins li {
    scroll-snap-align: start;
  }
}
</style>

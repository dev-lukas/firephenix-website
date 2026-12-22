<template>
  <div>
    <div class="overview">
      <div>
        <p>
          Da das FirePhenix Rangsystem ein kumulatives System ist, ist es oft neueren Spielern nicht möglich, mit den alten Spielern mitzuhalten.
          Daher wurde ein jährliches Season-System eingeführt, das es auch neuen Spielern ermöglicht, Erfolge zu feiern und die Spitze einer Rangliste
          zu erreichen.
        </p>
        <p>
          Das Season-System funktioniert fast identisch mit dem normalen Rangsystem, jedoch mit einigen wichtigen Unterschieden: Zum einen wird jährlich sämtlicher
          Fortschritt zurückgesetzt. Des Weiteren erhältst du die Rangbelohnungen nicht sofort, sondern erst am Ende der Season, wenn du den Rang zum Reset halten konntest.
          Außerdem wird die oberste Division nicht von einer bestimmten Zeit begrenzt, sondern von einer bestimmten Anzahl an Plätzen. Nur die besten zehn Spieler
          jeder Season erhalten den Rang "Phönix".
        </p>
        <p>
          Der letzte wichtige Unterschied ist die Art der Belohnungen. Während du im normalen Rangsystem Belohnungen wie TeamSpeak und Discord Rechte erhältst, erhältst du im Season-System
          ausschließlich kosmetische Belohnungen.
        </p>
      </div>
      <div>
        <RankLadder :steps="steps" first-column="Division" label="Alle Divisionen mit Zeit und Belohnung" />
        <p class="footnote">* Nur für den besten Spieler der Season.</p>
      </div>
    </div>

    <h2>Belohnungen</h2>
    <div class="rewards">
      <section class="reward">
        <h3>Profil-Rahmen</h3>
        <p>
          Je nach Rang erhältst du einen speziellen Glanzeffekt für dein Profilbild, welcher jedem Spieler, der dein Profil besucht, zeigt,
          wie hoch du in der letzten Season abgeschlossen hast.
        </p>
        <ul class="frames">
          <li v-for="rank in RANKS" :key="rank.id" :style="{ '--rank-color': rank.color }">
            <span><img loading="lazy" :src="rank.image" alt="" /></span>
            {{ rank.name }}
          </li>
        </ul>
      </section>
      <section class="reward apex">
        <img loading="lazy" :src="apexImage" alt="" />
        <div>
          <h3>Apex Channel</h3>
          <p>
            Solltest du als Bester eine Season abschließen, erhältst du zusätzlich, was sonst nur Prestige V Spielern vorbehalten ist:
            Du kannst deinen Channel zu einem Apex Channel aufwerten. Dies ist ein permanenter Channel, welcher an der höchsten Stelle des
            Discord und TeamSpeak Servers thront. Zeige allen Spielern, dass du zum Apex gehörst!
          </p>
          <p class="footnote">
            Dies ist nur ein Upgrade für deinen permanenten Channel. Du musst trotzdem Prestige I erreichen.
          </p>
        </div>
      </section>
      <section class="reward skins">
        <h3>TTT Skins</h3>
        <p>Zusätzlich erhältst du, wenn du mindestens Silber erreicht hast, einen oder mehrere TTT-Skins.</p>
        <img loading="lazy" width="1448" height="1086" :src="showcase" alt="TTT Skins der Season 2" class="showcase" />
        <p class="footnote">
          Das ist nur eine Abbildung der TTT Skins, die Ingame-Version kann etwas vom Artwork abweichen.
          Du kannst die Skins jederzeit im Ingame Skinshop betrachten. Abholen kannst du sie in deinem
          <router-link to="/profile#cosmetics">Profil unter Kosmetik</router-link>.
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import RankLadder, { type LadderStep } from './RankLadder.vue';
import { RANKS } from '../../services/cosmetics';
import apexImage from '../../assets/images/achievements/apex.webp';
import showcase from '../../assets/images/games/ttt_rewards/season-2/showcase.webp';

const TIMES = [
  '0 Stunden',
  '25 Stunden',
  '50 Stunden',
  '100 Stunden',
  '150 Stunden',
  'Top 10 in Diamant',
];

const rewardsFor = (division: number): LadderStep['rewards'] => [
  { text: 'Profil-Rahmen' },
  ...(division >= 2 ? [{ text: 'TTT Skin' }] : []),
  ...(division >= 3 ? [{ text: 'Errungenschaft' }] : []),
  ...(division >= 6 ? [{ text: 'Apex Channel Upgrade *' }] : []),
];

const steps: LadderStep[] = RANKS.map((rank, index) => ({
  name: rank.name,
  image: rank.image,
  time: TIMES[index],
  rewards: rewardsFor(rank.id),
}));
</script>

<style scoped>
.overview,
.rewards {
  display: grid;
  gap: 1.25rem;
}

.reward {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.reward h3 {
  margin-top: 0;
}

.footnote {
  margin: 0.9rem 0 0;
  color: var(--clr-muted);
  font-size: 0.9rem;
}

.frames {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 1.25rem 0.5rem;
  margin-top: 1.5rem;
  list-style: none;
}

.frames li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.7rem;
}

.frames span {
  display: grid;
  place-items: center;
  width: 80px;
  height: 80px;
  border: 1px solid color-mix(in srgb, var(--rank-color) 60%, transparent);
  border-radius: 16px;
  background: var(--clr-surface-2);
  box-shadow: 0 0 22px -5px var(--rank-color);
}

.frames img {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

.showcase {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 12px;
}

.apex {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  align-items: center;
  gap: 1.75rem;
}

.apex img {
  width: 100%;
}

@media (min-width: 1500px) {
  .overview {
    grid-template-columns: minmax(0, 4fr) minmax(0, 5fr);
    gap: 2.5rem;
  }

  .rewards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto 1fr;
    align-items: start;
  }

  .skins {
    grid-column: 2;
    grid-row: 1 / 3;
  }

  .showcase {
    max-height: 520px;
    object-fit: cover;
    object-position: center 60%;
  }
}

@media (max-width: 600px) {
  .reward {
    padding: 1.1rem;
  }

  .apex {
    grid-template-columns: minmax(0, 1fr);
  }

  .apex img {
    width: 120px;
  }
}
</style>

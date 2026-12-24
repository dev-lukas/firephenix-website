<template>
  <div>
    <p>
      Neben dem TTT Server haben wir einen Server für alles andere. Dort läuft immer nur ein Spiel, und welches, entscheidet
      ihr. Bis ihr eins gewählt habt, bleibt er aus. Was gerade läuft und ob abgestimmt wird, siehst du unter
      <router-link to="/gameserver">Community Server</router-link>.
    </p>

    <h2>So kommt ein Spiel auf den Server</h2>
    <ol class="steps">
      <li v-for="step in STEPS" :key="step.title">
        <h3>{{ step.title }}</h3>
        <p>{{ step.text }}</p>
      </li>
    </ol>

    <h2>Das brauchst du</h2>
    <div class="needs">
      <section>
        <h3>
          <span class="platforms">
            <img :src="discordImage" alt="" /><img :src="teamspeakImage" alt="" />
          </span>
          Zum Mitspielen
        </h3>
        <p>
          Verbinde Discord oder TeamSpeak in deinem <router-link to="/profile#settings">Profil</router-link>. Dein Level
          ist egal. Adresse und Passwort stehen dann beim Community Server.
        </p>
      </section>
      <section>
        <h3><img :src="getLevelImage(VOTE_LEVEL)" alt="" />Zum Abstimmen</h3>
        <p>
          Eine Abstimmung wünschen und mitentscheiden kannst du ab {{ formatLevel(VOTE_LEVEL) }}. Wie du aufsteigst,
          steht beim <router-link to="/wiki?tab=rangsystem">Rangsystem</router-link>.
        </p>
      </section>
      <section>
        <h3><font-awesome-icon :icon="faCube" />Für Minecraft</h3>
        <p>
          Trage deinen Namen aus der Java Edition im <router-link to="/profile#settings">Profil</router-link> ein, dann
          stehst du auf der Whitelist. Beim ersten Beitreten bekommst du im Chat einen Code. Gib ihn innerhalb von 7
          Tagen im Profil ein, damit dein Platz bleibt.
        </p>
      </section>
    </div>

    <template v-if="games.length">
      <h2>Diese Spiele stehen zur Wahl</h2>
      <ul class="games">
        <li v-for="game in games" :key="game.id">
          <img v-if="coverFor(game.id)" loading="lazy" :src="coverFor(game.id)" alt="" />
          <span>{{ game.name }}</span>
        </li>
      </ul>
    </template>

    <h2>Gut zu wissen</h2>
    <dl class="facts">
      <div v-for="fact in FACTS" :key="fact.title">
        <dt>{{ fact.title }}</dt>
        <dd>{{ fact.text }}</dd>
      </div>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { faCube } from '@fortawesome/free-solid-svg-icons';
import discordImage from '../../assets/images/other/discord.webp';
import teamspeakImage from '../../assets/images/other/teamspeak.webp';
import { coverFor, fetchCommunityServer } from '../../services/communityServer';
import { formatLevel, getLevelImage } from '../../services/format';
import type { GameOption } from '../../types/communityServer';

// The numbers on this page are set in the config of the backend
const VOTE_LEVEL = 6;

const STEPS = [
  {
    title: 'Wünschen',
    text: 'Sobald vier Leute eine Abstimmung wünschen, startet sie von selbst.',
  },
  {
    title: 'Abstimmen',
    text: 'Wähle alles, was du mitspielen würdest. Ihr habt zwei Tage Zeit, oder drei, wenn gerade ein Spiel läuft. Mindestens drei Leute müssen abstimmen.',
  },
  {
    title: 'Variante und Welt',
    text: 'Gibt es vom Gewinner mehrere Varianten oder schon eine Welt von euch, stimmt ihr noch einen Tag darüber ab.',
  },
  {
    title: 'Spielen',
    text: 'Der Server startet das Spiel von selbst. Beim ersten Mal wird es noch heruntergeladen, das kann etwas dauern.',
  },
];

const FACTS = [
  {
    title: 'Wie lange bleibt ein Spiel?',
    text: 'Mindestens 30 Tage, solange jemand spielt. Danach könnt ihr euch eine neue Abstimmung wünschen. Bis dahin läuft das Spiel einfach weiter.',
  },
  {
    title: 'Was passiert, wenn niemand spielt?',
    text: 'Nach fünf Tagen ohne Spieler schaltet sich der Server ab. Das kündigen wir auf der Seite zwei Tage vorher an. Ist er aus, könnt ihr sofort neu abstimmen.',
  },
  {
    title: 'Was wird aus unserer Welt?',
    text: 'Sie bleibt gespeichert. Gewinnt das Spiel wieder, entscheidet ihr, ob ihr weiterspielt oder neu anfangt.',
  },
  {
    title: 'Und bei Gleichstand?',
    text: 'Ist das laufende Spiel dabei, bleibt es. Sonst entscheidet das Los.',
  },
];

const games = ref<GameOption[]>([]);

onMounted(async () => {
  try {
    games.value = (await fetchCommunityServer()).options;
  } catch (error) {
    // The page explains everything without the list, too
    console.error('Failed to load the games:', error);
  }
});
</script>

<style scoped>
ol,
ul {
  list-style: none;
}

h2 {
  margin-top: 2.75rem;
}

h3 {
  margin: 0;
}

.steps,
.needs,
.facts {
  display: grid;
  gap: 1.25rem;
}

.steps {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  counter-reset: step;
}

.steps li {
  padding-top: 0.9rem;
  border-top: 2px solid var(--clr-border-strong);
  counter-increment: step;
}

.steps h3::before {
  content: counter(step) '. ';
  color: var(--clr-primary-light);
}

.steps p {
  margin: 0.25rem 0 0;
}

.needs {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.needs section {
  padding: 1.5rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.needs h3 {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 44px;
  margin-bottom: 0.6rem;
}

/* The emblem has wide empty edges */
.needs h3 > img {
  width: 84px;
  height: 84px;
  margin: -20px -14px -20px -22px;
  object-fit: contain;
}

.needs h3 > svg {
  color: var(--clr-primary-light);
  font-size: 1.7rem;
}

.platforms {
  display: flex;
  gap: 0.4rem;
}

.platforms img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.needs p {
  margin: 0;
}

.games {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr));
  gap: 1.25rem;
}

.games li {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

.games img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.games span {
  display: block;
  padding: 0.6rem 1rem;
  color: var(--clr-text-primary);
  font-weight: 600;
  text-align: center;
}

.facts {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 2.5rem;
}

dt {
  color: var(--clr-text-primary);
  font-weight: 600;
}

dd {
  max-width: 75ch;
  margin: 0.2rem 0 0;
}

@media (max-width: 1200px) {
  .steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .needs {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .steps,
  .facts {
    grid-template-columns: minmax(0, 1fr);
  }

  .games {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
}
</style>

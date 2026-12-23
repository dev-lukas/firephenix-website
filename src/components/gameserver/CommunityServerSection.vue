<template>
  <p v-if="!data" class="placeholder" role="status">
    {{ error || 'Wird geladen …' }}
  </p>
  <div v-else class="community-server">
    <section
      class="hero"
      :class="{ 'with-cover': cover }"
      :style="cover ? { '--cover': `url(${cover})` } : undefined"
      aria-label="Community Server"
    >
      <div class="hero-copy">
        <h2>{{ game?.display_name ?? 'Community Server' }}</h2>
        <p>
          {{
            game?.description ??
            'Ein Server, ein Spiel, und ihr entscheidet zusammen, welches. Er geht an, sobald ihr eins gewählt habt.'
          }}
        </p>
        <p v-if="game?.join" class="how">
          <strong>So kommst du rein:</strong> {{ game.join }}
        </p>
      </div>

      <section class="panel" aria-label="Status">
        <div class="panel-header">
          <h3>{{ STATUS_LABELS[data.server.status] }}</h3>
          <span
            v-if="data.server.status === 'online' && game"
            class="pill online"
          >
            {{ data.server.players }} von {{ game.players }} online
          </span>
          <span v-else class="pill" :class="data.server.status"></span>
        </div>
        <p v-if="data.server.next_game" class="panel-note">
          Wir wechseln gerade zu {{ data.server.next_game }}.
        </p>
        <p v-else-if="data.server.status === 'starting'" class="panel-note">
          Beim ersten Start wird das Spiel noch heruntergeladen, das kann etwas
          dauern.
        </p>
        <p v-else-if="data.server.status === 'sleeping'" class="panel-note">
          {{ sleepNote }}
        </p>
        <p v-if="data.server.sleeps_from" class="panel-note">
          {{ formatSleepsFrom(data.server.sleeps_from) }}
        </p>

        <template v-if="game">
          <button type="button" class="copy" @click="copy(data.server.address)">
            <span>Adresse</span>
            <strong>{{ data.server.address }}</strong>
            <small>{{
              copied === data.server.address ? 'Kopiert' : 'Kopieren'
            }}</small>
          </button>
          <button
            v-if="game.access === 'password' && data.me.join_password"
            type="button"
            class="copy"
            @click="copy(data.me.join_password)"
          >
            <span>Passwort</span>
            <strong>{{ data.me.join_password }}</strong>
            <small>{{
              copied === data.me.join_password ? 'Kopiert' : 'Kopieren'
            }}</small>
          </button>

          <div v-if="access" class="access" :class="{ ready: access.ready }">
            <MinecraftHead
              v-if="access.ready"
              :skin="data.me.minecraft?.skin"
              :size="32"
            />
            <p>{{ access.text }}</p>
            <router-link v-if="access.link" :to="access.link" class="button">
              {{ access.label }}
            </router-link>
          </div>
        </template>
      </section>
    </section>

    <section class="vote">
      <header class="vote-header">
        <div>
          <h2>{{ voteTitle }}</h2>
          <p>{{ voteIntro }}</p>
          <p v-if="data.vote?.draw" class="draw">
            {{
              data.vote.draw.stays
                ? `Gleichstand: Bleibt es dabei, spielen wir ${data.vote.draw.stays} weiter.`
                : 'Gleichstand: Bleibt es dabei, entscheidet das Los.'
            }}
          </p>
        </div>
        <p v-if="data.vote" class="deadline">
          <strong>{{ formatRemaining(data.vote.ends_at) }}</strong>
          <span>{{ votersLabel }}</span>
        </p>
        <div v-else-if="data.options.length > 1" class="request">
          <p>
            <strong
              >{{ data.requests.count }} von {{ data.requests.needed }}</strong
            >
            {{ asleep ? 'wollen abstimmen' : 'wollen neu abstimmen' }}
          </p>
          <button
            v-if="data.me.can_vote"
            type="button"
            class="button"
            :class="{ quiet: data.me.requested }"
            :disabled="busy"
            :aria-pressed="data.me.requested"
            @click="toggleRequest"
          >
            {{
              data.me.requested ? 'Wunsch zurücknehmen' : 'Abstimmung wünschen'
            }}
          </button>
        </div>
      </header>

      <p v-if="blocker" class="blocker">
        {{ blocker.text }}
        <router-link :to="blocker.link">{{ blocker.label }}</router-link>
      </p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <template v-for="section in sections" :key="section.title">
        <h3 v-if="section.title" class="question">{{ section.title }}</h3>
        <p v-if="section.text" class="question-text">{{ section.text }}</p>
        <div class="games">
          <component
            :is="canVote ? 'button' : 'article'"
            v-for="option in section.options"
            :key="option.id"
            class="game"
            :class="{
              chosen: ballot.includes(option.id),
              'with-cover': optionCover(option.id),
            }"
            :style="
              optionCover(option.id)
                ? { '--cover': `url(${optionCover(option.id)})` }
                : undefined
            "
            v-bind="
              canVote
                ? {
                    type: 'button',
                    'aria-pressed': ballot.includes(option.id),
                    onClick: () => toggleVote(option.id),
                  }
                : {}
            "
          >
            <span class="game-top">
              <font-awesome-icon
                class="game-icon"
                :icon="ICONS[option.id] ?? faGamepad"
              />
              <span v-if="canVote" class="tick" aria-hidden="true">
                <font-awesome-icon
                  v-if="ballot.includes(option.id)"
                  :icon="faCheck"
                />
              </span>
              <span
                v-else-if="!data.vote && isRunning(option.id)"
                class="running"
              >
                Läuft gerade
              </span>
            </span>
            <strong class="game-name">{{ option.name }}</strong>
            <span class="game-text">{{ option.description }}</span>
            <span v-if="option.votes !== undefined" class="result">
              <span class="bar" aria-hidden="true">
                <span :style="{ width: `${share(option.votes)}%` }"></span>
              </span>
              {{ option.votes }}
              {{ option.votes === 1 ? 'Stimme' : 'Stimmen' }}
            </span>
          </component>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  faCheck,
  faClockRotateLeft,
  faCube,
  faEgg,
  faFire,
  faGamepad,
  faIndustry,
  faSailboat,
  faSeedling,
  faTree,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import MinecraftHead from '../base/MinecraftHead.vue';
import {
  castVote,
  coverFor,
  fetchCommunityServer,
  formatRemaining,
  formatSleepsFrom,
  requestVote,
} from '../../services/communityServer';
import { useAuthStore } from '../../services/auth';
import type { CommunityServer, GameOption } from '../../types/communityServer';

const REFRESH_MS = 30_000;
const KEEP_WORLD = 'world:keep';
const NEW_WORLD = 'world:new';
const WORLDS = [KEEP_WORLD, NEW_WORLD];
const STATUS_LABELS = {
  online: 'Online',
  starting: 'Startet gerade',
  offline: 'Offline',
  sleeping: 'Der Server schläft',
};
// Shown until a game has a picture
const ICONS: Record<string, IconDefinition> = {
  minecraft: faCube,
  terraria: faTree,
  palworld: faEgg,
  enshrouded: faFire,
  satisfactory: faIndustry,
  valheim: faSailboat,
  [KEEP_WORLD]: faClockRotateLeft,
  [NEW_WORLD]: faSeedling,
};

const LOGIN = { link: '/profile', label: 'Anmelden' };
const CONNECT = { link: '/profile#settings', label: 'Verbinden' };

const data = ref<CommunityServer | null>(null);
const error = ref('');
const busy = ref(false);
const copied = ref('');
const ballot = ref<string[]>([]);

const asleep = computed(() => data.value?.server.status === 'sleeping');
const game = computed(() => data.value?.server.game ?? null);
const cover = computed(() => coverFor(game.value?.id, game.value?.group));
// Variants of a game without their own picture show the one of the game
const optionCover = (id: string) =>
  WORLDS.includes(id) ? undefined : coverFor(id, data.value?.vote?.group?.id);
const canVote = computed(() => !!data.value?.vote && data.value.me.can_vote);
const options = computed<(GameOption & { votes?: number })[]>(
  () => data.value?.vote?.options ?? data.value?.options ?? []
);

interface Section {
  title?: string;
  text?: string;
  options: (GameOption & { votes?: number })[];
}

// The game is settled, only its world is not
const onlyWorld = computed(
  () => !!data.value?.vote?.world && options.value.length === 1
);

const sections = computed<Section[]>(() => {
  const world = data.value?.vote?.world;
  if (!world) return [{ options: options.value }];
  const saved = options.value
    .filter((option) => world.games.includes(option.id))
    .map((option) => option.name);
  const question = {
    options: [
      {
        id: KEEP_WORLD,
        name: 'Alte Welt weiterspielen',
        description: 'Alles Gebaute ist noch da, und es geht weiter wie zuvor.',
        votes: world.keep,
      },
      {
        id: NEW_WORLD,
        name: 'Neue Welt anfangen',
        description:
          'Alle fangen bei null an. Die alte Welt wird vorher gesichert.',
        votes: world.new,
      },
    ],
  };
  if (onlyWorld.value) return [question];
  return [
    { options: options.value },
    {
      ...question,
      title: 'Und in welcher Welt?',
      text: `Das zählt nur, wenn eine Variante mit gespeicherter Welt gewinnt: ${saved.join(', ')}.`,
    },
  ];
});

interface Access {
  text: string;
  ready?: boolean;
  link?: string;
  label?: string;
}

const access = computed<Access | null>(() => {
  const me = data.value!.me;
  if (!me.authenticated) {
    return { text: 'Melde dich an, um mitzuspielen.', ...LOGIN };
  }
  if (!me.member) {
    return {
      text: 'Verbinde Discord oder TeamSpeak, um mitzuspielen.',
      ...CONNECT,
    };
  }
  if (game.value?.access !== 'whitelist') return null;
  if (me.minecraft?.blocked) {
    return { text: 'Dein Zugang ist gesperrt. Melde dich bei einem Admin.' };
  }
  if (me.minecraft && !me.minecraft.confirmed) {
    return {
      text: `${me.minecraft.name} steht auf der Whitelist. Tritt bei und bestätige dich mit dem Code aus dem Chat.`,
      link: '/profile#settings',
      label: 'Code eingeben',
    };
  }
  if (me.minecraft) {
    return {
      text: `Du stehst als ${me.minecraft.name} auf der Whitelist.`,
      ready: true,
    };
  }
  return {
    text: 'Verbinde deinen Minecraft Account, um mitzuspielen.',
    ...CONNECT,
  };
});

const blocker = computed(() => {
  const me = data.value!.me;
  if (!data.value!.vote || me.can_vote) return null;
  if (me.member) {
    return {
      text: `Abstimmen kannst du ab Level ${data.value!.vote_level}. Mitspielen geht schon jetzt.`,
      link: '/profile',
      label: 'Dein Level',
    };
  }
  return me.authenticated
    ? { text: 'Zum Abstimmen brauchst du Discord oder TeamSpeak.', ...CONNECT }
    : { text: 'Zum Abstimmen musst du angemeldet sein.', ...LOGIN };
});

const sleepNote = computed(() => {
  const vote = data.value!.vote;
  if (vote) {
    return vote.group
      ? `${vote.group.name} startet nach der Abstimmung von selbst.`
      : 'Das Spiel mit den meisten Stimmen startet nach der Abstimmung von selbst.';
  }
  const { count, needed } = data.value!.requests;
  const missing = Math.max(1, needed - count);
  return missing === 1
    ? 'Es fehlt noch 1 Person, dann startet die Abstimmung.'
    : `Es fehlen noch ${missing} Leute, dann startet die Abstimmung.`;
});

const voteTitle = computed(() => {
  const vote = data.value!.vote;
  if (!vote) return 'Diese Spiele stehen zur Wahl';
  return vote.group
    ? `${vote.group.name} hat gewonnen. ${onlyWorld.value ? 'Alte oder neue Welt?' : 'Welche Variante?'}`
    : asleep.value
      ? 'Was wollen wir spielen?'
      : 'Was spielen wir als Nächstes?';
});

const voteIntro = computed(() => {
  if (onlyWorld.value) {
    return 'Von diesem Spiel gibt es schon eine Welt. Du kannst deine Auswahl bis zum Schluss ändern.';
  }
  if (data.value!.vote) {
    return 'Wähle alles, was du mitspielen würdest. Du kannst deine Auswahl bis zum Schluss ändern.';
  }
  if (!data.value!.options.length) {
    return 'Der Server hat sich noch nicht gemeldet. Schau später noch einmal vorbei.';
  }
  const { possible_from: from, needed } = data.value!.requests;
  return from
    ? `Das gewählte Spiel bleibt mindestens bis zum ${new Date(from).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}, solange jemand spielt. Danach könnt ihr neu abstimmen.`
    : `Sobald ${needed} Leute abstimmen wollen, startet die Abstimmung. Jede Welt bleibt gespeichert, und ihr entscheidet beim nächsten Mal, ob sie weitergeht.`;
});

const votersLabel = computed(() => {
  const { voters, min_voters: needed } = data.value!.vote!;
  const people = voters === 1 ? '1 Person hat' : `${voters} Leute haben`;
  return needed && voters < needed
    ? `${people} abgestimmt, ${needed} müssen es sein`
    : `${people} abgestimmt`;
});

const share = (votes: number) =>
  data.value?.vote?.voters ? (votes / data.value.vote.voters) * 100 : 0;

const isRunning = (id: string) =>
  id === game.value?.id || id === game.value?.group;

let latest = 0;
let voteTimer: number | undefined;
let refreshTimer: number | undefined;

const show = (answer: CommunityServer) => {
  data.value = answer;
  ballot.value = [...(answer.me.ballot ?? [])];
};

const load = async (request: () => Promise<CommunityServer>) => {
  const id = ++latest;
  try {
    const answer = await request();
    if (id !== latest) return;
    show(answer);
    error.value = '';
  } catch (reason) {
    if (id !== latest) return;
    error.value = (reason as Error).message;
    // Show what really counts instead of a choice that was not saved
    if (data.value) ballot.value = [...(data.value.me.ballot ?? [])];
  }
};

// Several quick clicks are sent as one ballot
const toggleVote = (id: string) => {
  // Of the two worlds only one can be chosen
  const others = ballot.value.filter(
    (entry) => entry !== id && !(WORLDS.includes(id) && WORLDS.includes(entry))
  );
  ballot.value = ballot.value.includes(id) ? others : [...others, id];
  latest++;
  window.clearTimeout(voteTimer);
  voteTimer = window.setTimeout(sendVote, 400);
};

const sendVote = () => {
  voteTimer = undefined;
  const vote = data.value?.vote;
  if (vote) load(() => castVote(vote.id, ballot.value));
};

const toggleRequest = async () => {
  busy.value = true;
  await load(() => requestVote(!data.value!.me.requested));
  busy.value = false;
};

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = text;
    window.setTimeout(() => (copied.value = ''), 2000);
  } catch (reason) {
    console.error('Failed to copy:', reason);
  }
};

const refresh = () => {
  if (voteTimer === undefined && !busy.value) load(fetchCommunityServer);
};

onMounted(async () => {
  // Voting needs the CSRF token of the login
  useAuthStore()
    .checkAuth()
    .catch(() => undefined);
  await load(fetchCommunityServer);
  refreshTimer = window.setInterval(refresh, REFRESH_MS);
});

onBeforeUnmount(() => {
  window.clearInterval(refreshTimer);
  if (voteTimer !== undefined) {
    window.clearTimeout(voteTimer);
    sendVote();
  }
});
</script>

<style scoped>
.placeholder {
  padding: 4rem 1rem;
  color: var(--clr-muted);
  text-align: center;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(380px, 27%, 480px);
  align-items: end;
  gap: 2rem;
  padding: 2rem;
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  background:
    radial-gradient(
      ellipse 70% 110% at 0% 100%,
      rgba(249, 133, 0, 0.14),
      transparent 70%
    ),
    var(--clr-surface);
}

.hero.with-cover {
  min-height: clamp(420px, 100vh - 560px, 620px);
  border: 0;
  background:
    linear-gradient(0deg, rgba(11, 11, 11, 0.92), rgba(11, 11, 11, 0.05) 75%),
    var(--cover) center 30% / cover no-repeat;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.5rem;
  line-height: 1.25;
}

.hero h2 {
  font-size: 2.2rem;
  line-height: 1.15;
}

.hero-copy p {
  max-width: 58ch;
  margin-top: 0.75rem;
  color: #dcdcdc;
  line-height: 1.6;
}

.hero-copy .how {
  color: var(--clr-muted);
}

.how strong {
  color: var(--clr-text-primary);
  font-weight: 600;
}

.panel {
  display: grid;
  gap: 0.75rem;
  padding: 1.25rem;
  background: rgba(20, 20, 20, 0.92);
  border: 1px solid var(--clr-border);
  border-radius: 14px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.panel-header h3 {
  color: var(--clr-text-primary);
  font-size: 1.1rem;
}

.panel-note {
  color: var(--clr-primary-light);
  line-height: 1.5;
}

.pill {
  color: var(--clr-muted);
  font-size: 0.93rem;
  white-space: nowrap;
}

.pill::before {
  content: '';
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 0.5rem;
  border-radius: 50%;
  background: var(--clr-muted);
}

.pill.online::before {
  background: var(--clr-success);
}

.pill.starting::before {
  background: var(--clr-primary);
}

.pill.offline::before {
  background: var(--clr-danger);
}

.copy {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  min-height: 48px;
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--clr-border);
  border-radius: 10px;
  background: var(--clr-surface-2);
  color: var(--clr-muted);
  font: inherit;
  font-size: 0.93rem;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.copy:hover {
  border-color: var(--clr-border-strong);
}

.copy strong {
  color: var(--clr-text-primary);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.copy small {
  color: var(--clr-primary-light);
  font-size: 0.88rem;
}

.access {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  color: var(--clr-muted);
  line-height: 1.45;
}

.access p {
  flex: 1;
}

.access.ready {
  color: var(--clr-text-primary);
}

.button {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 1.2rem;
  border: 0;
  border-radius: 10px;
  background: var(--clr-primary);
  color: #1a1000;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.button:hover:not(:disabled) {
  background: var(--clr-primary-light);
  color: #1a1000;
}

.button.quiet {
  background: var(--clr-surface-3);
  color: var(--clr-text-primary);
  font-weight: 500;
}

.button:disabled {
  opacity: 0.6;
}

.vote {
  margin-top: 2.5rem;
}

.vote-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 2rem;
}

.vote-header > div:first-child p {
  max-width: 65ch;
  margin-top: 0.3rem;
  color: var(--clr-muted);
  line-height: 1.5;
}

.vote-header > div:first-child .draw {
  color: var(--clr-primary-light);
}

.deadline {
  color: var(--clr-muted);
  text-align: right;
}

.deadline strong {
  display: block;
  color: var(--clr-primary-light);
  font-size: 1.15rem;
}

.request {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--clr-muted);
}

.request strong {
  color: var(--clr-text-primary);
}

.blocker {
  margin-top: 1rem;
  color: var(--clr-text-primary);
}

.blocker a {
  color: var(--clr-primary-light);
  text-decoration: underline;
}

.error {
  margin-top: 1rem;
  color: var(--clr-danger);
}

.question {
  margin-top: 2rem;
  color: var(--clr-text-primary);
  font-size: 1.25rem;
}

.question-text {
  margin-top: 0.3rem;
  color: var(--clr-muted);
  line-height: 1.5;
}

.games {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 1.25rem;
  margin-top: 1.25rem;
}

/* Two full rows instead of a single game in the second one */
@media (min-width: 1001px) {
  .games:has(> :nth-child(6):last-child) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.game {
  display: flex;
  flex-direction: column;
  min-height: 190px;
  padding: 1.25rem;
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  background: var(--clr-surface);
  color: var(--clr-muted);
  font: inherit;
  line-height: 1.5;
  text-align: left;
}

.game.with-cover {
  min-height: 280px;
  background:
    linear-gradient(0deg, rgba(11, 11, 11, 0.95) 25%, rgba(11, 11, 11, 0.05)),
    var(--cover) center 25% / cover no-repeat;
  background-origin: border-box;
}

button.game {
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

button.game:hover {
  border-color: var(--clr-border-strong);
}

button.game.chosen {
  border-color: var(--clr-primary);
  box-shadow: inset 0 0 0 1px var(--clr-primary);
}

.game-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
  margin-bottom: auto;
}

.game-icon {
  color: var(--clr-primary-light);
  font-size: 1.6rem;
}

.with-cover .game-icon {
  visibility: hidden;
}

.running {
  color: var(--clr-text-primary);
  font-size: 0.9rem;
}

.tick {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 2px solid var(--clr-surface-4);
  border-radius: 8px;
  background: rgba(20, 20, 20, 0.7);
  color: #1a1000;
}

.with-cover .tick {
  border-color: rgba(255, 255, 255, 0.6);
}

.chosen .tick {
  border-color: var(--clr-primary);
  background: var(--clr-primary);
}

.game-name {
  margin: 1.25rem 0 0.25rem;
  color: var(--clr-text-primary);
  font-size: 1.25rem;
}

.result {
  margin-top: 0.9rem;
  color: var(--clr-text-primary);
  font-size: 0.92rem;
  font-variant-numeric: tabular-nums;
}

.bar {
  display: block;
  height: 6px;
  margin-bottom: 0.4rem;
  border-radius: 3px;
  background: var(--clr-transparent-middle);
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--clr-primary);
  transition: width 0.4s ease;
}

@media (max-width: 1000px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    padding: 1.25rem;
  }

  /* The text covers the whole picture here */
  .hero.with-cover {
    background:
      linear-gradient(0deg, rgba(11, 11, 11, 0.92) 40%, rgba(11, 11, 11, 0.6)),
      var(--cover) center / cover no-repeat;
  }

  .hero h2 {
    font-size: 1.8rem;
  }

  .deadline {
    text-align: left;
  }
}

@media (max-width: 480px) {
  .access {
    flex-wrap: wrap;
  }

  /* The address needs the space, and it explains itself */
  .copy {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .copy span {
    display: none;
  }
}
</style>

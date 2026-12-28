<template>
  <div class="details">
    <section class="card">
      <header>
        <img class="emblem" :src="getLevelImage(player.level)" alt="" />
        <div class="title">
          <h2>{{ player.name }}</h2>
          <p>
            {{ formatLevel(player.level)
            }}<template v-if="rank"> · {{ rank.name }}</template> · dabei seit
            {{ formatDate(player.created_at) }}
          </p>
        </div>
        <dl class="ids">
          <div>
            <dt>Spieler-ID</dt>
            <dd>{{ player.id }}</dd>
          </div>
          <div>
            <dt>Steam</dt>
            <dd v-if="player.steam_id">
              <a
                :href="`https://steamcommunity.com/profiles/${player.steam_id}`"
                target="_blank"
                rel="noopener noreferrer"
                >{{ player.steam_id }}</a
              >
              <CopyButton :value="player.steam_id" label="SteamID kopieren" />
            </dd>
            <dd v-else class="none">nicht verbunden</dd>
          </div>
        </dl>
      </header>

      <div v-if="player.ranking.disabled" class="excluded">
        <p>
          <strong>Aus der Rangliste ausgeschlossen</strong>
          seit {{ formatDate(player.ranking.disabled_at)
          }}<template v-if="player.ranking.disabled_reason"
            >. Grund: {{ player.ranking.disabled_reason }}</template
          >
        </p>
        <button
          v-if="!player.protected"
          type="button"
          @click="$emit('action', 'include')"
        >
          Wieder aufnehmen
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <td></td>
            <th v-for="column in columns" :key="column.platform" scope="col">
              <img :src="column.image" alt="" />{{ column.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(label, index) in ROWS" :key="label">
            <th scope="row">{{ label }}</th>
            <td
              v-for="column in columns"
              :key="column.platform"
              :class="{ none: !column.values[index] }"
            >
              <span>{{ column.values[index] ?? '–' }}</span>
              <CopyButton
                v-if="index === ROWS.length - 1 && column.values[index]"
                :value="column.values[index]"
                :label="`${column.name} ID kopieren`"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <div class="groups">
      <section v-for="group in groups" :key="group.title" class="card">
        <h3>{{ group.title }}</h3>
        <button
          v-for="item in group.items"
          :key="item.action"
          type="button"
          class="action"
          :class="{ danger: item.danger }"
          :disabled="!!item.blocked"
          @click="$emit('action', item.action)"
        >
          <font-awesome-icon :icon="item.icon" fixed-width />
          <span>
            <strong>{{ item.label }}</strong>
            <small>{{ item.blocked || item.info }}</small>
          </span>
          <font-awesome-icon
            v-if="!item.blocked"
            class="arrow"
            :icon="faChevronRight"
          />
        </button>
      </section>
    </div>

    <section class="history">
      <h3>Was das Team hier geändert hat</h3>
      <AdminLog :player-id="player.id" :revision="revision" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  faArrowRightArrowLeft,
  faAward,
  faBan,
  faCalendarDay,
  faChevronRight,
  faClock,
  faLinkSlash,
  faRotateLeft,
  faShirt,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import discordImage from '../../../assets/images/other/discord.webp';
import teamspeakImage from '../../../assets/images/other/teamspeak.webp';
import {
  PLATFORMS,
  TEAM_ONLY,
  editBlocker,
  formatDate,
  formatLastSeen,
  linkedPlatforms,
  platformId,
  platformName,
} from '../../../services/admin';
import { useAuthStore } from '../../../services/auth';
import { getRank } from '../../../services/cosmetics';
import {
  formatLevel,
  formatNumber,
  formatTime,
  getLevelImage,
} from '../../../services/format';
import type { PlayerAction, PlayerDetail } from '../../../types/admin';
import AdminLog from './AdminLog.vue';
import CopyButton from './CopyButton.vue';

const props = defineProps<{ player: PlayerDetail; revision: number }>();
defineEmits<{ (e: 'action', action: PlayerAction): void }>();

const rank = computed(() => getRank(props.player.division));

const ROWS = [
  'Zeit gesamt',
  'Diese Season',
  'Dieser Monat',
  'Zuletzt aktiv',
  'Logins',
  'Move Shield',
  'Eigener Channel',
  'ID',
];

const columns = computed(() =>
  PLATFORMS.map((platform) => {
    const { player } = props;
    const id = platformId(player, platform);
    const time = player.platform_time[platform];
    const streak = player.login_streaks[platform];
    return {
      platform,
      name: platformName(platform),
      image: platform === 'discord' ? discordImage : teamspeakImage,
      values: id
        ? [
            formatTime(time?.total_time ?? 0),
            formatTime(time?.season_time ?? 0),
            formatTime(time?.monthly_time ?? 0),
            formatLastSeen(time?.last_update ?? null),
            streak &&
              `${formatNumber(streak.logins)}, längste Serie ${formatNumber(streak.longest_streak)}`,
            player.moveable[platform] ? 'aus' : 'an',
            player.channels[platform] ? 'ja' : 'nein',
            id,
          ]
        : [],
    };
  })
);

interface ActionItem {
  action: PlayerAction;
  label: string;
  info: string;
  icon: IconDefinition;
  blocked?: string | null;
  danger?: boolean;
  adminOnly?: boolean;
}

const authStore = useAuthStore();

const groups = computed<{ title: string; items: ActionItem[] }[]>(() => {
  const { player } = props;
  const blocked = editBlocker(player);
  const linked = linkedPlatforms(player);
  const achievements = new Set(
    player.special_achievements.map(({ name }) => name)
  );
  const skins = player.season_skins?.length ?? 0;
  const protectedBy = player.protected ? TEAM_ONLY : null;
  const all: { title: string; items: ActionItem[] }[] = [
    {
      title: 'Zeit',
      items: [
        {
          action: 'time',
          label: 'Zeit korrigieren',
          info: 'Level und Rang werden neu berechnet',
          icon: faClock,
          blocked,
        },
        {
          action: 'joinDate',
          label: 'Beitrittsdatum ändern',
          info: formatDate(player.created_at),
          icon: faCalendarDay,
          blocked,
        },
        {
          action: 'transfer',
          label: 'Zeit übertragen',
          info: 'An einen anderen Spieler',
          icon: faArrowRightArrowLeft,
          adminOnly: true,
          blocked: linked.length ? null : 'Keine Plattform verbunden',
        },
      ],
    },
    {
      title: 'Belohnungen',
      items: [
        {
          action: 'skin',
          label: 'TTT Skin vergeben',
          info: skins
            ? `Hat schon ${skins} ${skins === 1 ? 'Skin' : 'Skins'}`
            : 'Hat noch keinen Skin',
          icon: faShirt,
          adminOnly: true,
          blocked: player.steam_id ? null : 'Kein Steam-Konto verbunden',
        },
        {
          action: 'achievement',
          label: 'Errungenschaften',
          info: [...achievements].join(', ') || 'Keine besondere',
          icon: faAward,
          blocked,
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          action: 'unlink',
          label: 'Plattform trennen',
          info: 'Vom Steam-Konto lösen',
          icon: faLinkSlash,
          adminOnly: true,
          blocked: !player.steam_id
            ? 'Kein Steam-Konto verbunden'
            : linked.length
              ? null
              : 'Keine Plattform verbunden',
        },
        player.ranking.disabled
          ? {
              action: 'include',
              label: 'Wieder aufnehmen',
              info: 'Zurück in die Rangliste',
              icon: faRotateLeft,
              blocked: protectedBy,
            }
          : {
              action: 'exclude',
              label: 'Ausschließen',
              info: 'Aus der Rangliste nehmen',
              icon: faBan,
              blocked: protectedBy,
              danger: true,
            },
      ],
    },
  ];
  return all.map((group) => ({
    ...group,
    items: group.items.filter((item) => authStore.isAdmin || !item.adminOnly),
  }));
});
</script>

<style scoped>
.details {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

.card {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.25rem;
  padding: 1.25rem 1.5rem;
}

.emblem {
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.title {
  flex: 1 1 220px;
  min-width: 0;
}

h2 {
  color: var(--clr-text-primary);
  font-size: 1.5rem;
  overflow-wrap: anywhere;
}

.title p {
  margin-top: 0.2rem;
  color: var(--clr-muted);
}

.ids {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
}

dt {
  color: var(--clr-muted);
  font-size: 0.85rem;
}

dd {
  min-height: 32px;
  display: flex;
  align-items: center;
  color: var(--clr-text-primary);
}

dd a {
  color: var(--clr-primary-light);
}

.none,
dd.none {
  color: var(--clr-muted);
}

.excluded {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding: 0.9rem 1.5rem;
  background: color-mix(in srgb, var(--clr-danger) 12%, transparent);
  color: var(--clr-text-primary);
  line-height: 1.5;
}

.excluded button {
  min-height: 40px;
  padding: 0.4rem 1rem;
  border: 1px solid var(--clr-danger);
  border-radius: 10px;
  background: none;
  color: var(--clr-text-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.excluded button:hover {
  background: color-mix(in srgb, var(--clr-danger) 25%, transparent);
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  color: var(--clr-text-primary);
}

th,
td {
  padding: 0.5rem 1.5rem;
  border-top: 1px solid var(--clr-line);
  text-align: left;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

th:first-child,
td:first-child {
  width: 22%;
}

tbody th {
  color: var(--clr-muted);
  font-weight: 400;
  overflow-wrap: normal;
}

thead img {
  width: 20px;
  height: 20px;
  margin-right: 0.5rem;
  object-fit: contain;
  vertical-align: -4px;
}

.groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(235px, 1fr));
  gap: 1.25rem;
}

h3 {
  color: var(--clr-text-primary);
  font-size: 1.05rem;
}

.groups h3 {
  padding: 1.1rem 1.25rem 0.6rem;
}

.action {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  width: 100%;
  min-height: 64px;
  padding: 0.6rem 1.25rem;
  border: 0;
  border-top: 1px solid var(--clr-line);
  background: none;
  color: var(--clr-primary-light);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.action:focus-visible {
  outline-offset: -3px !important;
}

.action:hover:not(:disabled) {
  background: var(--clr-transparent-light);
}

.action span {
  flex: 1;
  min-width: 0;
  line-height: 1.4;
}

.action strong {
  display: block;
  color: var(--clr-text-primary);
  font-weight: 600;
}

.action small {
  color: var(--clr-muted);
  font-size: 0.88rem;
}

.action.danger {
  color: var(--clr-danger);
}

.action:disabled {
  color: var(--clr-muted);
  cursor: not-allowed;
}

.action:disabled strong {
  color: var(--clr-muted);
}

.arrow {
  color: var(--clr-muted);
  font-size: 0.8rem;
}

.history h3 {
  margin: 0.75rem 0 0.75rem;
}

@media (max-width: 600px) {
  header,
  .excluded {
    padding-inline: 1rem;
  }

  th,
  td {
    padding: 0.5rem 0.6rem;
    font-size: 0.92rem;
  }

  th:first-child,
  td:first-child {
    width: 30%;
    padding-left: 1rem;
  }
}
</style>

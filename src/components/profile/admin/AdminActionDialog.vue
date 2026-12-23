<template>
  <AdminDialog
    :title="config.title"
    :confirm-label="config.confirm"
    :danger="config.danger"
    :disabled="!config.ready || !reason.trim()"
    :submit="submit"
    @close="$emit('close')"
  >
    <p class="explain">{{ config.explain }}</p>

    <div v-if="needsPlatform && linked.length > 1" class="field">
      <span>Plattform</span>
      <SegmentedTabs
        v-model="platform"
        :tabs="platformTabs"
        label="Plattform"
      />
    </div>

    <template v-if="action === 'time'">
      <div v-for="field in TIME_FIELDS" :key="field.key" class="field">
        <span>
          {{ field.label }}
          <small>bisher {{ formatTime(current[field.key]) }}</small>
        </span>
        <div class="time">
          <label>
            <input
              v-model.number="time[field.key].hours"
              type="number"
              min="0"
              step="1"
              required
            />
            Std
          </label>
          <label>
            <input
              v-model.number="time[field.key].minutes"
              type="number"
              min="0"
              max="59"
              step="1"
              required
            />
            Min
          </label>
        </div>
      </div>
      <p v-if="minutes.season_time > minutes.total_time" class="warning">
        Die Seasonzeit darf nicht größer als die Gesamtzeit sein.
      </p>
    </template>

    <label v-else-if="action === 'joinDate'" class="field">
      <span>Beitrittsdatum</span>
      <input v-model="joinDate" type="date" :max="today" required />
    </label>

    <template v-else-if="action === 'transfer'">
      <div v-if="target" class="field">
        <span>Empfänger</span>
        <p class="target">
          <strong>{{ target.name }}</strong>
          <button type="button" class="link" @click="target = null">
            Ändern
          </button>
        </p>
      </div>
      <div v-else class="field">
        <span>Wer soll die Zeit bekommen?</span>
        <div class="picker">
          <AdminPlayerSearch :exclude="player.id" @select="target = $event" />
        </div>
      </div>
      <div v-if="target" class="field">
        <span>Was wird übertragen?</span>
        <label v-for="item in linked" :key="item" class="check">
          <input
            v-model="transferPlatforms"
            type="checkbox"
            :value="item"
            :disabled="!platformId(target, item)"
          />
          {{ platformName(item) }},
          {{ formatTime(player.platform_time[item]?.total_time ?? 0) }}
          <small v-if="!platformId(target, item)">
            hat {{ target.name }} nicht verbunden
          </small>
        </label>
      </div>
    </template>

    <template v-else-if="action === 'skin'">
      <SegmentedTabs v-model="season" :tabs="seasonTabs" label="Season" />
      <div class="skins" role="radiogroup" aria-label="Skin">
        <label v-for="skin in skins" :key="skin.key">
          <input v-model="skinKey" type="radio" name="skin" :value="skin.key" />
          <img :src="skin.image" alt="" />
          <strong>{{ skin.rank.name }}</strong>
          <small>{{ skin.owned ? 'schon erhalten' : '' }}</small>
        </label>
      </div>
    </template>

    <div v-else-if="action === 'achievement'" class="field">
      <label
        v-for="item in achievements"
        :key="item.achievement_type"
        class="check"
      >
        <input
          v-model="achievementType"
          type="radio"
          name="achievement"
          :value="item.achievement_type"
        />
        <span>
          {{ item.name }}
          <small>{{
            grantedOn(item.achievement_type).length
              ? 'vergeben'
              : 'nicht vergeben'
          }}</small>
        </span>
      </label>
    </div>

    <label class="field">
      <span>Grund <small>steht später im Verlauf</small></span>
      <textarea v-model="reason" rows="2" maxlength="255" required></textarea>
    </label>
  </AdminDialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  adminFetch,
  linkedPlatforms,
  platformId,
  platformName,
  seasonSkinName,
} from '../../../services/admin';
import { SEASONS } from '../../../services/cosmetics';
import { formatLevel, formatTime } from '../../../services/format';
import { useToast } from '../../../composables/useToast';
import type {
  Platform,
  PlayerAction,
  PlayerDetail,
  PlayerSummary,
  SpecialAchievement,
} from '../../../types/admin';
import SegmentedTabs from '../../base/SegmentedTabs.vue';
import AdminDialog from './AdminDialog.vue';
import AdminPlayerSearch from './AdminPlayerSearch.vue';

const props = defineProps<{ player: PlayerDetail; action: PlayerAction }>();
const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'done', message: string): void;
}>();

const { showToast } = useToast();
const reason = ref('');
const linked = linkedPlatforms(props.player);

const needsPlatform = ['time', 'unlink'].includes(props.action);
const platform = ref<string>(linked[0] ?? 'teamspeak');
const platformTabs = linked.map((id) => ({ id, label: platformName(id) }));

const TIME_FIELDS = [
  { key: 'total_time', label: 'Zeit gesamt' },
  { key: 'season_time', label: 'Diese Season' },
] as const;
type TimeKey = (typeof TIME_FIELDS)[number]['key'];

const current = computed<Record<TimeKey, number>>(() => {
  const saved = props.player.platform_time[platform.value as Platform];
  return {
    total_time: saved?.total_time ?? 0,
    season_time: saved?.season_time ?? 0,
  };
});
const time = reactive({
  total_time: { hours: 0, minutes: 0 },
  season_time: { hours: 0, minutes: 0 },
});
watch(
  current,
  (saved) => {
    for (const { key } of TIME_FIELDS) {
      time[key].hours = Math.floor(saved[key] / 60);
      time[key].minutes = saved[key] % 60;
    }
  },
  { immediate: true }
);
const toMinutes = (key: TimeKey) =>
  Number(time[key].hours) * 60 + Number(time[key].minutes);
const minutes = computed(() => ({
  total_time: toMinutes('total_time'),
  season_time: toMinutes('season_time'),
}));

const now = new Date();
const today = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-');
const joinDate = ref(props.player.created_at?.slice(0, 10) ?? '');

const target = ref<PlayerSummary | null>(null);
const transferPlatforms = ref<Platform[]>([]);
watch(target, (value) => {
  transferPlatforms.value = value
    ? linked.filter((item) => platformId(value, item))
    : [];
});

const season = ref(String(SEASONS[0].season));
const seasonTabs = SEASONS.map((item) => ({
  id: String(item.season),
  label: item.title,
}));
const skinKey = ref('');
const skins = computed(() =>
  SEASONS.find((item) => String(item.season) === season.value)!.skins.map(
    (skin) => ({
      ...skin,
      owned: props.player.season_skins?.some(
        (owned) => owned.season === skin.season && owned.tier === skin.tier
      ),
    })
  )
);
const skin = computed(() =>
  skins.value.find((item) => item.key === skinKey.value)
);

const achievements = ref<SpecialAchievement[]>([]);
const achievementType = ref<number | null>(null);
const grantedOn = (type: number) =>
  props.player.special_achievements
    .filter((item) => item.achievement_type === type)
    .map((item) => item.platform);
const revoking = computed(
  () =>
    achievementType.value !== null &&
    grantedOn(achievementType.value).length > 0
);
onMounted(async () => {
  if (props.action !== 'achievement') return;
  try {
    const data = await adminFetch<{ achievements: SpecialAchievement[] }>(
      '/api/admin/special-achievements'
    );
    achievements.value = data.achievements;
  } catch (error) {
    showToast((error as Error).message, 'error');
    emit('close');
  }
});

const name = props.player.name;
const config = computed<{
  title: string;
  explain: string;
  confirm: string;
  ready: boolean;
  danger?: boolean;
}>(() => {
  switch (props.action) {
    case 'time':
      return {
        title: `Zeit von ${name} korrigieren`,
        explain: 'Level und Rang werden danach neu berechnet.',
        confirm: 'Zeit speichern',
        ready:
          minutes.value.season_time <= minutes.value.total_time &&
          (minutes.value.total_time !== current.value.total_time ||
            minutes.value.season_time !== current.value.season_time),
      };
    case 'joinDate':
      return {
        title: `Beitrittsdatum von ${name} ändern`,
        explain: 'Das Datum ist im Profil und in der Hall of Fame zu sehen.',
        confirm: 'Datum speichern',
        ready: !!joinDate.value && joinDate.value <= today,
      };
    case 'transfer':
      return {
        title: `Zeit von ${name} übertragen`,
        explain: `Zeit, Logins und besondere Errungenschaften wandern zum Empfänger. ${name} wird danach aus der Rangliste ausgeschlossen. Das lässt sich nicht rückgängig machen.`,
        confirm: 'Übertragen',
        ready: !!target.value && transferPlatforms.value.length > 0,
        danger: true,
      };
    case 'skin':
      return {
        title: `TTT Skin an ${name} vergeben`,
        explain: `${name} muss dafür gerade auf dem TTT Server spielen.`,
        confirm: 'Skin vergeben',
        ready: !!skin.value,
      };
    case 'achievement':
      return {
        title: `Errungenschaften von ${name}`,
        explain: 'Wähle aus, welche du vergeben oder wieder entfernen willst.',
        confirm: revoking.value ? 'Entfernen' : 'Vergeben',
        ready: achievementType.value !== null,
        danger: revoking.value,
      };
    case 'unlink': {
      const label = platformName(platform.value);
      return {
        title: `${label} von ${name} trennen`,
        explain:
          `${label} wird mit seiner Zeit zu einem eigenen Spieler ohne Steam-Konto.` +
          (linked.length > 1
            ? ''
            : ` Danach ist bei ${name} nichts mehr verbunden, daher verschwindet der Spieler aus der Rangliste.`),
        confirm: `${label} trennen`,
        ready: true,
        danger: true,
      };
    }
    case 'exclude':
      return {
        title: `${name} ausschließen`,
        explain: `${name} verschwindet aus Rangliste, Statistik und Hall of Fame und sammelt auf TeamSpeak und Discord keine Zeit mehr. Du kannst das später rückgängig machen.`,
        confirm: 'Ausschließen',
        ready: true,
        danger: true,
      };
    default:
      return {
        title: `${name} wieder aufnehmen`,
        explain: `${name} erscheint wieder in der Rangliste und sammelt wieder Zeit.`,
        confirm: 'Wieder aufnehmen',
        ready: true,
      };
  }
});

const setExclusion = async (excluded: boolean) => {
  const { failed_platforms: failed } = await adminFetch<{
    failed_platforms: Platform[];
  }>(`/api/admin/players/${props.player.id}/exclusion`, {
    excluded,
    reason: reason.value.trim(),
  });
  if (failed.length) {
    showToast(
      `Die Rolle auf ${failed.map(platformName).join(' und ')} konnte der Bot nicht ändern. Bitte prüfe sie dort.`,
      'error'
    );
  }
  return excluded
    ? `${name} ist jetzt ausgeschlossen.`
    : `${name} ist wieder dabei.`;
};

const run = async (): Promise<string> => {
  const base = { user_id: props.player.id, reason: reason.value.trim() };
  switch (props.action) {
    case 'time': {
      const { rank } = await adminFetch<{ rank: { level: number } }>(
        `/api/admin/players/${props.player.id}/time`,
        { ...base, platform: platform.value, ...minutes.value }
      );
      return `Zeit gespeichert. ${name} hat jetzt ${formatLevel(rank.level)}.`;
    }
    case 'joinDate':
      await adminFetch(`/api/admin/players/${props.player.id}/join-date`, {
        ...base,
        created_at: joinDate.value,
      });
      return 'Beitrittsdatum gespeichert.';
    case 'transfer':
      await adminFetch('/api/admin/ranking/transfer', {
        source_user_id: props.player.id,
        target_user_id: target.value!.id,
        platforms: transferPlatforms.value,
        reason: base.reason,
      });
      return `Zeit an ${target.value!.name} übertragen.`;
    case 'skin': {
      const { season: number, tier } = skin.value!;
      await adminFetch('/api/admin/ttt/season-skin', {
        steam_id64: props.player.steam_id,
        season: number,
        tier,
        reason: base.reason,
      });
      return `Skin vergeben: ${seasonSkinName(number, tier)}.`;
    }
    case 'achievement': {
      const type = achievementType.value!;
      const revoke = revoking.value;
      // It shows up no matter which platform has it, so remove it everywhere
      for (const item of revoke ? grantedOn(type) : linked.slice(0, 1)) {
        await adminFetch(
          `/api/admin/special-achievements/${revoke ? 'revoke' : 'grant'}`,
          { ...base, platform: item, achievement_type: type }
        );
      }
      return `Errungenschaft ${revoke ? 'entfernt' : 'vergeben'}.`;
    }
    case 'unlink':
      await adminFetch('/api/admin/steam/unlink', {
        ...base,
        platform: platform.value,
      });
      return `${platformName(platform.value)} getrennt.`;
    default:
      return setExclusion(props.action === 'exclude');
  }
};

const submit = async () => {
  emit('done', await run());
};
</script>

<style scoped>
.explain {
  color: var(--clr-muted);
  line-height: 1.55;
}

.field {
  display: grid;
  gap: 0.45rem;
  color: var(--clr-text-primary);
}

.field > span {
  font-weight: 600;
}

small {
  margin-left: 0.4rem;
  color: var(--clr-muted);
  font-size: 0.88rem;
  font-weight: 400;
}

input:is([type='number'], [type='date']),
textarea {
  width: 100%;
  min-height: 44px;
  padding: 0.6rem 0.8rem;
  border: 1px solid var(--clr-transparent-middle);
  border-radius: 10px;
  background: var(--clr-background);
  color: var(--clr-text-primary);
  font: inherit;
  color-scheme: dark;
}

textarea {
  resize: vertical;
}

input[type='checkbox'],
input[type='radio'] {
  width: 18px;
  height: 18px;
  accent-color: var(--clr-primary-light);
  color-scheme: dark;
}

:is(input, textarea):focus-visible {
  outline: 2px solid var(--clr-primary-light);
  outline-offset: 1px;
}

.time {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 170px));
  gap: 1rem;
}

.time label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.check {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  min-height: 44px;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--clr-transparent-middle);
  border-radius: 10px;
  cursor: pointer;
}

.check:has(:checked) {
  border-color: var(--clr-primary-light);
}

.picker {
  max-height: 330px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.target {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding: 0 0.9rem;
  border: 1px solid var(--clr-transparent-middle);
  border-radius: 10px;
}

.link {
  min-height: 40px;
  border: 0;
  background: none;
  color: var(--clr-primary-light);
  font: inherit;
  cursor: pointer;
}

.warning {
  color: var(--clr-danger);
}

.skins {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.6rem;
}

.skins label {
  position: relative;
  display: grid;
  padding-bottom: 0.5rem;
  border: 2px solid var(--clr-transparent-middle);
  border-radius: 12px;
  overflow: hidden;
  text-align: center;
  cursor: pointer;
}

.skins label:has(:checked) {
  border-color: var(--clr-primary-light);
}

.skins label:has(:focus-visible) {
  outline: 2px solid var(--clr-primary-light);
  outline-offset: 2px;
}

.skins input {
  position: absolute;
  opacity: 0;
}

.skins img {
  width: 100%;
  aspect-ratio: 3 / 4;
  margin-bottom: 0.4rem;
  object-fit: cover;
}

.skins small {
  min-height: 1.3em;
  margin: 0;
  font-size: 0.78rem;
}

@media (max-width: 520px) {
  .skins {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>

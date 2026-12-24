import { formatNumber } from './format';

export interface RecordEntry {
  id: number;
  name: string;
  level: number;
  value: number;
  /** Players with the same value share a place */
  place: number;
}

export interface RecordDefinition {
  key: string;
  label: string;
  about: string;
  format: (value: number) => string;
}

export interface TitleHolder extends Omit<RecordEntry, 'value' | 'place'> {
  titles: string[];
}

type ApiEntry = Omit<RecordEntry, 'value' | 'place'> & {
  value: number | string;
};

const count = (unit: string) => (value: number) =>
  `${formatNumber(value)} ${unit}`;
const hours = (minutes: number) => `${formatNumber(minutes / 60)} Stunden`;

export const RECORD_GROUPS: { title: string; records: RecordDefinition[] }[] = [
  {
    title: 'Treue',
    records: [
      {
        key: 'oldest_member',
        label: 'Urgestein',
        about: 'Am längsten dabei',
        format: count('Tage'),
      },
      {
        key: 'most_logins',
        label: 'Stammgast',
        about: 'Die meisten Logins',
        format: count('Logins'),
      },
      {
        key: 'longest_streak',
        label: 'Beharrlich',
        about: 'Längste Streak aller Zeiten',
        format: count('Tage am Stück'),
      },
      {
        key: 'most_achievements',
        label: 'Sammler',
        about: 'Die meisten Achievements',
        format: count('Achievements'),
      },
    ],
  },
  {
    title: 'Aktivität',
    records: [
      {
        key: 'most_active_month',
        label: 'Spieler des Monats',
        about: 'Am längsten online in diesem Monat',
        format: hours,
      },
      {
        key: 'current_streak',
        label: 'Heiß gelaufen',
        about: 'Längste Streak, die noch läuft',
        format: count('Tage am Stück'),
      },
      {
        key: 'night_owl',
        label: 'Nachteule',
        about: 'Online zwischen 0 und 6 Uhr',
        format: hours,
      },
      {
        key: 'early_bird',
        label: 'Frühaufsteher',
        about: 'Online zwischen 6 und 12 Uhr',
        format: hours,
      },
    ],
  },
  {
    title: 'Trouble in Terrorist Town',
    records: [
      {
        key: 'ttt_kills',
        label: 'Scharfschütze',
        about: 'Die meisten Kills',
        format: count('Kills'),
      },
      {
        key: 'ttt_wins',
        label: 'Seriensieger',
        about: 'Die meisten Siege',
        format: count('Siege'),
      },
      {
        key: 'ttt_traitor_wins',
        label: 'Meisterverräter',
        about: 'Die meisten Siege als Traitor',
        format: count('Siege'),
      },
      {
        key: 'ttt_kd',
        label: 'Tödliche Bilanz',
        about: 'Kills pro Tod, ab 10 Runden',
        format: (value) => `${formatNumber(value, 2)} K/D`,
      },
    ],
  },
];

export const rankEntries = (entries: ApiEntry[] = []): RecordEntry[] => {
  const values = entries.map((entry) => Number(entry.value));
  return entries.map((entry, index) => ({
    ...entry,
    value: values[index],
    place: values.filter((value) => value > values[index]).length + 1,
  }));
};

/** Everyone who holds a record, most records first. A shared first place counts for all. */
export const getTitleHolders = (
  records: Record<string, RecordEntry[]>,
  shownKeys: string[]
): TitleHolder[] => {
  const holders = new Map<number, TitleHolder>();
  RECORD_GROUPS.flatMap((group) => group.records)
    .filter((record) => shownKeys.includes(record.key))
    .forEach((record) => {
      (records[record.key] ?? [])
        .filter((entry) => entry.place === 1)
        .forEach(({ id, name, level }) => {
          const holder = holders.get(id) ?? { id, name, level, titles: [] };
          holder.titles.push(record.label);
          holders.set(id, holder);
        });
    });
  return [...holders.values()].sort(
    (a, b) => b.titles.length - a.titles.length || b.level - a.level
  );
};

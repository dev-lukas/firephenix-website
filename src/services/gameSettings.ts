import type { GameSetting, SettingValue } from '../types/communityServer';

export type Draft = Record<string, SettingValue>;

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

export const plainValue = (value: SettingValue): string => {
  if (typeof value === 'boolean') return value ? 'an' : 'aus';
  if (typeof value === 'number') return number.format(value);
  return value || 'leer';
};

/** A value the way the form shows it */
export const formatValue = (
  field: GameSetting,
  value: SettingValue
): string => {
  const choice = field.choices?.find((option) => option.value === value);
  if (choice) return choice.label;
  const text = plainValue(value);
  return field.unit && typeof value === 'number'
    ? `${text} ${field.unit}`
    : text;
};

/** What is wrong with a value, or an empty text. The server checks it again. */
export const problemWith = (
  field: GameSetting,
  value: SettingValue
): string => {
  if (field.type === 'number') {
    const { min = 0, max = 0, step = 1 } = field;
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return 'Hier fehlt eine Zahl.';
    }
    if (value < min || value > max) {
      return `Erlaubt ist ${number.format(min)} bis ${number.format(max)}.`;
    }
    if ([min, max, step].every(Number.isInteger) && !Number.isInteger(value)) {
      return 'Nur ganze Zahlen.';
    }
  }
  if (field.type === 'text' && String(value).includes('$')) {
    return 'Das Zeichen $ geht hier nicht.';
  }
  return '';
};

/** What has to be sent: null means back to the default */
export const changedValues = (
  fields: GameSetting[],
  draft: Draft
): Record<string, SettingValue | null> =>
  Object.fromEntries(
    fields
      .filter((field) => draft[field.name] !== field.value)
      .map((field) => [
        field.name,
        draft[field.name] === field.default ? null : draft[field.name],
      ])
  );

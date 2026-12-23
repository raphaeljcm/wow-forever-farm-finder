import type { ItemRow } from './types.ts';

export function formatMoney(copper: number, tag: string) {
  const total = Math.round(copper);
  const gold = Math.floor(total / 10_000);
  const silver = Math.floor((total % 10_000) / 100);
  const rest = total % 100;

  if (gold >= 100) return `${formatNumber(gold, tag)}g`;
  if (total === 0) return '0c';

  const parts = [];
  if (gold) parts.push(`${gold}g`);
  if (silver) parts.push(`${silver}s`);
  if (!gold && rest) parts.push(`${rest}c`);
  return parts.join(' ');
}

export function formatNumber(value: number | null, tag: string) {
  if (value === null) return '–';
  if (value > 0 && value < 1) return '<1';
  return Math.round(value).toLocaleString(tag);
}

export function formatChange(value: number | null) {
  if (value === null) return '–';
  const percent = Math.round(value * 100);
  return `${percent > 0 ? '+' : ''}${percent}%`;
}

/** Skinning levels are approximate, except for the very first ones. */
export function formatSkill({
  skill,
  category,
}: Pick<ItemRow, 'skill' | 'category'>) {
  if (skill === null) return '–';
  return category === 'skinning' && skill > 1 ? `~${skill}` : `${skill}`;
}

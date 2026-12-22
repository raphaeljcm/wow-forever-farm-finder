import type { House } from './types.ts';

const region = process.env.REGION || 'us';

/** WoW: Forever ruleset. 1 is PvP. */
export const ruleset = 1;

export const horde: House = {
  id: 113,
  name: 'Horde',
  slug: 'horde',
  path: '/',
  cut: 0.05,
};

export const blackwater: House = {
  id: 116,
  name: 'Blackwater',
  slug: 'blackwater',
  path: '/blackwater',
  cut: 0.15,
};

export const houses: House[] = [horde, blackwater];

export const blizzard = {
  region,
  clientId: process.env.BLIZZARD_CLIENT_ID ?? '',
  clientSecret: process.env.BLIZZARD_CLIENT_SECRET ?? '',
  apiUrl: process.env.BLIZZARD_API_URL || `https://${region}.api.blizzard.com`,
  tokenUrl: process.env.BLIZZARD_TOKEN_URL || 'https://oauth.battle.net/token',
};

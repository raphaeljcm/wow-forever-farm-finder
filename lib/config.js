const env = process.env;
const region = env.REGION || 'us'; // us covers the Americas; eu is Europe
export const config = {
  region,
  clientId: env.BLIZZARD_CLIENT_ID || '', clientSecret: env.BLIZZARD_CLIENT_SECRET || '',
  ruleset: 1, // PvP
  // cut = what the auction house keeps from each sale
  houses: [{ id: 113, name: 'Horde', cut: 0.05 }, { id: 116, name: 'Blackwater', cut: 0.15 }],
  api: env.BLIZZARD_API_BASE || `https://${region}.api.blizzard.com`,
  oauth: env.BLIZZARD_OAUTH_URL || 'https://oauth.battle.net/token',
  stateFile: new URL('../state/state.json.gz', import.meta.url),
};

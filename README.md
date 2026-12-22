# Forever Farm

What's worth farming and selling on the WoW: Forever auction house (PvP, Horde and Blackwater).

Every hour a GitHub Action fetches the prices from Blizzard, builds the site with Next.js static export and publishes it on GitHub Pages. There is no server.

**Stack:** Next.js, React, TypeScript, Tailwind CSS, ESLint, Prettier.

## Work on it

Needs Node 22.18 or newer.

```bash
npm install
npm run demo   # invented prices, no API keys needed
npm run dev    # http://localhost:3000
```

For real prices, copy `.env.example` to `.env`, add your Blizzard keys and run `npm run collect` instead of `npm run demo`.

VS Code formats and fixes files on save once you install the extensions it recommends.

| Command | What it does |
| --- | --- |
| `npm run lint` / `lint:fix` | ESLint, with Prettier's rules included |
| `npm run format` | formats every file |
| `npm run typecheck` | TypeScript |
| `npm test` | tests for prices, sales estimates and filters |
| `npm run build` | writes the static site to `out/` |

## Publish it

1. In **Settings > Secrets and variables > Actions**, add the secrets `BLIZZARD_CLIENT_ID` and `BLIZZARD_CLIENT_SECRET`. Get them at https://develop.battle.net/access/clients
2. In **Settings > Pages**, set Source to **GitHub Actions**.
3. In **Actions > Update prices**, press **Run workflow**. The first run takes a few minutes longer because it looks up every item's name.

Playing in Europe? Add a repository *variable* named `REGION` with the value `eu` before the first run.

## Where things are

| Path | Job |
| --- | --- |
| `scripts/collect.ts` | the hourly fetch |
| `src/lib/blizzard.ts` | Blizzard's URLs. The Forever auction routes aren't officially documented, so look here first if data stops |
| `src/lib/market.ts` | prices and sales estimates |
| `src/lib/state.ts` | the history kept between runs |
| `src/lib/filters.ts` | farm value, filters and sorting |
| `src/components/` | the interface |
| `.github/workflows/update.yml` | the hourly job |

The history lives in one file on the `data` branch: a week of prices and estimated sales for every item, with a point every four hours.

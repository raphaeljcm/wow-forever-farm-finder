# Forever Farm

What's worth farming and selling on the WoW: Forever auction house (PvP, Horde and Blackwater). Every hour GitHub Actions fetches the prices, builds static pages and publishes them on GitHub Pages. There is no server and no packages to install.

## Publish it
1. Create a **public** GitHub repository (Pages and unlimited Actions minutes are free for public ones).
2. In **Settings > Secrets and variables > Actions**, add the secrets `BLIZZARD_CLIENT_ID` and `BLIZZARD_CLIENT_SECRET`. Get them at https://develop.battle.net/access/clients
3. Push this folder to the `main` branch.
4. In **Settings > Pages**, set Source to **GitHub Actions**.
5. In **Actions > Update prices**, press **Run workflow**. (The run started by your push may have failed because Pages wasn't on yet; that's fine.) The first run takes a few minutes longer because it looks up every item's name.

Playing in Europe? Add a repository *variable* named `REGION` with the value `eu` before the first run.

## Try it on your computer
    npm run demo      # invented prices at http://localhost:3113 (Node 22 or newer)

## How it works
| File | Job |
| --- | --- |
| `collect.js` | fetches both houses and adds them to the history |
| `build.js` | writes the finished pages to `dist/` |
| `site/` | the page's look, filters and sorting |
| `lib/blizzard.js` | Blizzard's addresses. The Forever auction routes aren't officially documented, so look here first if data stops |
| `lib/config.js` | houses and auction cuts |
| `.github/workflows/update.yml` | the hourly job |

The history lives in one file on the `data` branch: three days of sales estimates and a week of average prices.

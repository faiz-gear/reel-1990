---
name: verify-reel-1990
description: Verify player-facing behavior in the offline browser game 人生重映：1990 using the built HTML and isolated Playwright. Use for live evidence of story choices, city interactions, saves and backups, or smoke testing the playable build.
---

# Verify reel-1990

## Launch

From the repo root, use Node.js 26. Run `npm ci` if dependencies are missing, then `npm run build` for the current checkout. The build writes `outputs/人生重映1990-v<version>.html` using the version in `package.json`; the browser runs it directly via `file:`. No server, credentials, or external service are required. Set `CHROME_PATH` to a Chrome executable if it isn't at the macOS default used by `scripts/verify.cjs`.

The helper starts a fresh headless Chrome with an offline, disposable Playwright context. Do not attach to a player's browser or point it at a personal profile. The title heading 「人生重映」 and an actionable entry button indicate readiness.

## Doctor

Run `.agents/skills/verify-reel-1990/scripts/verify.cjs doctor` to check the HTML, Chrome executable, actionable title page and browser errors without making a game choice or writing saves. Every journey performs the same check inside its own browser before driving. If a journey fails, use its `run.json` to identify the issue and run doctor again before driving a fresh context; a healthy title page does not prove a later state can be reached.

## Drive

Read the [feature map](features/README.md). Run `.agents/skills/verify-reel-1990/scripts/verify.cjs saves` for the save and resume smoke, or substitute `story` or `city` for focused proof. Use `all` for a serial pass over the three mapped journeys in one context. The commands run from the repo root; `node` followed by the same script path and mode also works.

Follow the map for exact user actions. Never set game state directly or inject a test hook into the HTML. For wider regression coverage use `npm test`, `npm run browser`, and `npm run long` as appropriate. Cases in `tests/` that start from a prepared progress snapshot are useful regression checks, but are not proof that a player can reach that state.

## Evidence

Each invocation prints its unique `qa/verify-reel-1990/<run-id>/` path. Read `run.json` for attempted actions, checked outcomes, browser errors and the result. Inspect the screenshots; for `saves` also check `backup.json` from the app's own export UI. Failed runs exit nonzero and keep whatever evidence they captured. Report only the paths actually verified, not every feature in the game.

## Cleanup

The helper closes only the Chrome it launched, in `finally`, and checks its artifacts after closing. Playwright disposes of the browser's temporary data and download staging; copied evidence remains in `qa/`, which is gitignored. Do not commit artifacts or delete them during maintenance. Use `$maintain-verification-skill` to audit and refresh the map.

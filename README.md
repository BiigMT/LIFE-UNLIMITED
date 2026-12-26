# LIFE UNLIMITED

An offline-first life simulation RPG beginning in Zambia after Grade 12. The player creates a character, chooses their starting circumstances and builds a life through decisions with uncertain outcomes and persistent consequences.

## Current foundation

- React + TypeScript + Vite application shell
- Mobile-first interface
- Character creation: age, starting finances, housing, aspiration and difficulty
- Day-based simulation with a two-action daily limit
- Early systems: education research, casual work, music practice, football training, networking and rest
- Monthly accommodation costs
- Automatic local saves and multiple save slots using Dexie / IndexedDB
- Basic simulation tests with Vitest

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
npm test
npm run build
```

## Architecture direction

- React handles menus, dashboards and forms.
- The simulation engine is kept separate from the interface.
- Zustand holds the active game state.
- Dexie stores save slots locally in the browser.
- Phaser is included for future interactive 2D locations, not forced into every screen.
- The game remains offline-first; online services are deferred.

## Important design rules

- The game starts after Grade 12 and before college applications.
- No automatic college admission, job, music deal, football contract, wealth or fame.
- Opportunities must be earned and may fail.
- The player can experience setbacks and ordinary outcomes; success is never guaranteed.
- The in-game character is independent of the real player's biography.
- Zambian context, institutions, costs and opportunities must be researched before being presented as factual game content.

## Licence and third-party assets

Original project code is maintained in this repository. Third-party libraries retain their own licences. Do not copy source code from other life-simulation repositories unless their licence explicitly permits it.

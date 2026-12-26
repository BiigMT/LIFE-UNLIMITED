# LIFE UNLIMITED

An offline-first, Zambia-rooted life simulation RPG. One turn equals one week. The player develops through education, work, relationships, money, music, football, acting and unpredictable life events. No career, wealth, fame or relationship milestone is guaranteed.

## Implemented foundation

- React + TypeScript + Vite mobile-first application.
- Capacitor Android packaging; APK workflow builds a debug APK through GitHub Actions.
- Local save slots using Dexie / IndexedDB.
- Weekly turn system: up to three decisions per week, available across dedicated Life, Education, People, Music, Football, Acting and Money pages, followed by an explicit Next Week action.
- Character profile with EET studies at Kabwe Institute of Technology, independent music identity, Deborah relationship and Bernard / Young Latel friendship.
- Education progress: attendance, grade average, assignments, exam readiness and study stress.
- Personality traits tracked behind the scenes and influenced by decisions.
- Relationships with closeness and trust values.
- Finances: cash, bank, weekly income, expenses, debt, savings, investments and assets.
- Early music, football, acting, casual work, social, family and well-being actions.
- Random weekly events, branching scenario decisions, setbacks and small opportunities.
- Age progresses in weeks; year and age milestones are tracked.
- The player's career is not selected at character creation.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
npm test
npm run build
```

## Architecture

- React handles the interface.
- The deterministic-capable simulation engine is separate from UI code.
- Zustand manages active game state.
- Dexie persists game saves locally.
- Phaser 4 is included for future interactive 2D environments.
- Capacitor packages the web build into an Android application.
- Core play and saves are local; no daily internet connection is required after installation.

## Development roadmap

The current implementation is a playable weekly simulation foundation, not the finished full-scale game. Next systems include richer NPC autonomy and memory, branching conversations, actual education assessments and applications, deeper employment and career progression, music releases and studio economy, football clubs/trials/matches/injuries, acting auditions and credits, family events, business ownership, vehicles/property, travel, social media, contracts and legal events, plus more extensive balancing and tests.

## Content accuracy and licensing

Use researched, appropriately licensed data and assets for real-world Zambian institutions, clubs, competitions, artists, public figures and locations. Do not present invented fees, admission requirements, fixtures or contracts as verified facts. Third-party libraries retain their own licences.

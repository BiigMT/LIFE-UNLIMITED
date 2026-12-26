# LIFE UNLIMITED — coding agent instructions

## Product direction
Build a text-first open-world life simulator: BitLife-style life decisions, Sims-style needs/routines/relationships, and GTA-style freedom/opportunities expressed through scenes, locations, dialogue, phone interactions and consequences. Do not turn this into a 3D walking game or a menu-heavy dashboard.

## Required workflow
- Before any game-development task, read and follow the GameDev Agent Skills `router` skill from https://github.com/gamedev-skills/awesome-gamedev-agent-skills.
- Keep the existing React + TypeScript + Vite + Capacitor architecture unless a measured technical reason justifies a change.
- Inspect current files and tests before editing. Make the smallest coherent change.
- Run `npm test` and `npm run build`; add regression tests for changed systems.
- Never claim a feature is complete because it compiles. Describe the player-visible loop and what was tested.
- Prefer deterministic simulation functions with injected random sources and explicit elapsed game-time.
- Keep gameplay offline-first. No paid API, mandatory network connection, or API keys in the client.
- Preserve existing saves with explicit Dexie schema/data migrations. Never silently discard save fields.
- Use Zustand only as the existing app-state store; do not add a second competing state system.
- Keep time paused during reading, phone conversations, menus and decisions. Advance NPCs only when game time advances.

## NPC simulation
NPCs must have stable identity, personality traits, needs, goals, schedule, relationships, memory and current context. Decisions must be explainable and persist; avoid random one-line activity changes masquerading as intelligence. Offline dialogue should use persona facts, intent matching, relationship state and remembered events. Do not claim rule-based dialogue is a language model.

## Narrative
Use Ink/inkjs for authored branching events and dialogue when integrated. Choices should have state conditions and consequences (money, time, needs, skills, reputation, relationships, opportunities). Keep story content data-driven and test all branches. Dialogue Forge may be used as an external authoring tool; do not copy its editor code or assume its exported format is the runtime format without a tested importer.

## Third-party source and licensing
- Ink: MIT; preserve required notices for any copied substantial code.
- OpenNPC: MIT; use its persona/provider design as a reference and retain notices if code is copied.
- Dexie: already installed; verify usage before changing.
- Zustand: already installed and used by the store; do not reinstall.
- robert1811/life-simulator: gameplay reference only. No licence file was found during initial audit, so do not copy code/assets until a licence is confirmed.
- Dialogue Forge: external authoring reference/tool; inspect its FSL-1.1-MIT terms before copying or embedding any code.
- GameDev Agent Skills: Apache-2.0 skill collection; follow its router and relevant discipline skills.

## Definition of done
A feature is done only when its player-facing flow is usable, state persists and reloads correctly, edge cases are tested, mobile layout is checked, and build/tests pass. Prefer one polished, replayable life loop over many unfinished tabs.

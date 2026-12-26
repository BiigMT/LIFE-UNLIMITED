import Dexie, { type EntityTable } from 'dexie'
import type { CharacterSetup, GameState } from './types'
import { createNewLife } from './engine'

const database = new Dexie('LifeUnlimitedDB') as Dexie & {
  saves: EntityTable<GameState, 'id'>
}

database.version(1).stores({ saves: 'id, updatedAt' })

function migrateLegacySave(row: Record<string, unknown>): GameState {
  const rowFootball = row.footballCareer as { transferOffers?: unknown } | undefined
  if (Boolean(row.musicIndustry) && Boolean(rowFootball && rowFootball.transferOffers) && Boolean(row.actingCareer) && Boolean(row.businesses) && Boolean(row.socialPosts) && Array.isArray(row.phoneMessages) && Array.isArray(row.worldSocialPosts) && row.pendingScenario !== undefined && Array.isArray(row.weeklyChoices) && row.weeklyChoices.length >= 20) return row as unknown as GameState
  const oldCharacter = (row.character ?? {}) as Record<string, unknown>
  const setup: CharacterSetup = {
    name: String(oldCharacter.name ?? 'Saved life'),
    stageName: '',
    city: String(oldCharacter.city ?? 'Kabwe'),
    age: Number(oldCharacter.age ?? 20),
    startingMoney: Number(row.money ?? 0),
    housing: (oldCharacter.housing as CharacterSetup['housing']) ?? 'family_home',
    difficulty: (oldCharacter.difficulty as CharacterSetup['difficulty']) ?? 'realistic',
    educationStatus: 'eet_student',
    relationshipStatus: 'single',
  }
  const migrated = createNewLife(setup, Number(row.createdAt ?? Date.now()))
  migrated.id = String(row.id ?? migrated.id)
  migrated.stats = { ...migrated.stats, ...(row.stats as Partial<GameState['stats']> ?? {}) }
  migrated.year = Number(row.year ?? 2027)
  migrated.week = Math.max(1, Math.ceil(Number(row.day ?? 1) / 7))
  const saved = row as unknown as Partial<GameState>
  const result: GameState = { ...migrated, ...saved,
    musicIndustry: saved.musicIndustry ?? migrated.musicIndustry,
    footballCareer: { ...migrated.footballCareer, ...(saved.footballCareer ?? {}), transferOffers: saved.footballCareer?.transferOffers ?? [], transferHistory: saved.footballCareer?.transferHistory ?? [] },
    actingCareer: saved.actingCareer ?? migrated.actingCareer,
    businesses: saved.businesses ?? [], properties: saved.properties ?? [], vehicles: saved.vehicles ?? [],
    travelHistory: saved.travelHistory ?? [], socialPosts: saved.socialPosts ?? [], npcMemoryLog: saved.npcMemoryLog ?? [], phoneMessages:saved.phoneMessages??[], phoneCalls:saved.phoneCalls??[], worldSocialPosts:saved.worldSocialPosts??[],
    weeklyChoices: saved.weeklyChoices && saved.weeklyChoices.length >= 20 ? saved.weeklyChoices : migrated.weeklyChoices,
    relationships: (saved.relationships ?? migrated.relationships).map(person => ({ ...person, memories: person.memories ?? [], schedule: person.schedule ?? [], stressLevel: person.stressLevel ?? 25, moneyPressure: person.moneyPressure ?? 20, socialStanding: person.socialStanding ?? 10 })),
    npcConnections: saved.npcConnections ?? migrated.npcConnections ?? [],
  }
  result.updatedAt = Number(row.updatedAt ?? Date.now())
  return result
}

export async function saveLife(state: GameState): Promise<void> {
  await database.saves.put({ ...state, updatedAt: Date.now() })
}

export async function loadLives(): Promise<GameState[]> {
  const rows = await database.saves.orderBy('updatedAt').reverse().toArray()
  return rows.map(row => migrateLegacySave(row as unknown as Record<string, unknown>))
}

export async function loadLife(id: string): Promise<GameState | undefined> {
  const row = await database.saves.get(id)
  return row ? migrateLegacySave(row as unknown as Record<string, unknown>) : undefined
}

export async function deleteLife(id: string): Promise<void> {
  await database.saves.delete(id)
}

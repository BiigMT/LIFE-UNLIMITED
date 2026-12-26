import Dexie, { type EntityTable } from 'dexie'
import type { GameState } from './types'

const database = new Dexie('LifeUnlimitedDB') as Dexie & {
  saves: EntityTable<GameState, 'id'>
}

database.version(1).stores({
  saves: 'id, updatedAt',
})

export async function saveLife(state: GameState): Promise<void> {
  await database.saves.put({ ...state, updatedAt: Date.now() })
}

export async function loadLives(): Promise<GameState[]> {
  return database.saves.orderBy('updatedAt').reverse().toArray()
}

export async function loadLife(id: string): Promise<GameState | undefined> {
  return database.saves.get(id)
}

export async function deleteLife(id: string): Promise<void> {
  await database.saves.delete(id)
}

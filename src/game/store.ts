import { create } from 'zustand'
import type { CharacterSetup, GameState, LifeAction } from './types'
import { advanceYear, createNewLife, performWeeklyAction, resolveLifeScenario } from './engine'
import { deleteLife, loadLives, saveLife } from './database'

interface GameStore {
  game: GameState | null
  saves: GameState[]
  refreshSaves: () => Promise<void>
  startLife: (setup: CharacterSetup) => Promise<void>
  doAction: (action: LifeAction, customText?: string) => Promise<void>
  nextWeek: () => Promise<void>
  continueLife: (id: string) => Promise<void>
  resolveScenario: (choiceId: string) => Promise<void>
  removeLife: (id: string) => Promise<void>
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: null,
  saves: [],
  refreshSaves: async () => set({ saves: await loadLives() }),
  startLife: async (setup) => {
    const game = createNewLife(setup)
    await saveLife(game)
    set({ game })
    await get().refreshSaves()
  },
  doAction: async (action, customText) => {
    const current = get().game
    if (!current || current.actionsThisWeek >= 3 || current.pendingScenario) return
    const game = performWeeklyAction(current, action, Math.random, customText)
    set({ game })
    await saveLife(game)
    await get().refreshSaves()
  },
  nextWeek: async () => {
    const current = get().game
    if (!current || current.actionsThisWeek < 1 || current.pendingScenario) return
    const game = advanceYear(current)
    set({ game })
    await saveLife(game)
    await get().refreshSaves()
  },
  resolveScenario: async (choiceId) => {
    const current = get().game
    if (!current?.pendingScenario) return
    const game = resolveLifeScenario(current, choiceId)
    set({ game })
    await saveLife(game)
    await get().refreshSaves()
  },
  continueLife: async (id) => {
    const game = get().saves.find((save) => save.id === id)
    if (game) set({ game })
  },
  removeLife: async (id) => {
    await deleteLife(id)
    if (get().game?.id === id) set({ game: null })
    await get().refreshSaves()
  },
}))

import { create } from 'zustand'
import type { CharacterSetup, GameState, LifeAction } from './types'
import { advanceDay, createNewLife, performAction } from './engine'
import { deleteLife, loadLives, saveLife } from './database'

interface GameStore {
  game: GameState | null
  saves: GameState[]
  refreshSaves: () => Promise<void>
  startLife: (setup: CharacterSetup) => Promise<void>
  doAction: (action: LifeAction) => Promise<void>
  nextDay: () => Promise<void>
  continueLife: (id: string) => Promise<void>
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
  doAction: async (action) => {
    const current = get().game
    if (!current || current.actionsToday >= 2) return
    const game = performAction(current, action)
    set({ game })
    await saveLife(game)
    await get().refreshSaves()
  },
  nextDay: async () => {
    const current = get().game
    if (!current) return
    const game = advanceDay(current)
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

import { create } from 'zustand'
import type { CharacterSetup, GameState, LifeAction } from './types'
import { advanceWeek, createNewLife, performWeeklyAction, resolveLifeScenario, sendPhoneMessage, startPhoneCall, finishPhoneCall } from './engine'
import { deleteLife, loadLives, saveLife } from './database'
import { advanceLivingWorld } from './world'
import { advanceWorldSystems, interactWithNpc, startWorldActivity, travelWorld } from './prototypeSystems'
import { buyZambiaTicket, type ZambiaRoute } from './ZambiaTravel'

interface GameStore {
  game: GameState | null
  saves: GameState[]
  refreshSaves: () => Promise<void>
  startLife: (setup: CharacterSetup) => Promise<void>
  doAction: (action: LifeAction, customText?: string) => Promise<void>
  nextWeek: () => Promise<void>
  continueLife: (id: string) => Promise<void>
  resolveScenario: (choiceId: string) => Promise<void>
  sendMessage: (contact:string,topic:string,text:string)=>Promise<void>
  callContact: (contact:string)=>Promise<void>
  finishCall: (callId:string)=>Promise<void>
  removeLife: (id: string) => Promise<void>
  advanceWorld: (minutes?: number) => Promise<void>
  setWorldLocation: (location: string) => Promise<void>
  travelToWorldPlace: (location: string) => Promise<void>
  startWorldActivity: (activityId: string) => Promise<void>
  interactWithWorldNpc: (personId: string, kind: 'talk'|'invite'|'greet') => Promise<void>
  buyZambiaTicket: (route: ZambiaRoute) => Promise<void>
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
    const game = advanceWeek(current)
    set({ game })
    await saveLife(game)
    await get().refreshSaves()
  },
  sendMessage: async (contact,topic,text) => { const current=get().game;if(!current)return;const game=sendPhoneMessage(current,contact,topic,text);set({game});await saveLife(game) },
  callContact: async (contact) => { const current=get().game;if(!current)return;const game=startPhoneCall(current,contact);set({game});await saveLife(game) },
  finishCall: async (callId) => { const current=get().game;if(!current)return;const game=finishPhoneCall(current,callId);set({game});await saveLife(game) },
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
  advanceWorld: async (minutes = 60) => { const current=get().game;if(!current)return;let game=advanceLivingWorld(current,minutes);game=advanceWorldSystems(game,minutes);set({game});await saveLife(game) },
  setWorldLocation: async (location) => { const current=get().game;if(!current)return;const game={...current,worldLocation:location,updatedAt:Date.now()};set({game});await saveLife(game) },
  travelToWorldPlace: async (location) => { const current=get().game;if(!current)return;const game=travelWorld(current,location);set({game});await saveLife(game) },
  startWorldActivity: async (activityId) => { const current=get().game;if(!current)return;const game=startWorldActivity(current,activityId);set({game});await saveLife(game) },
  interactWithWorldNpc: async (personId,kind) => { const current=get().game;if(!current)return;const game=interactWithNpc(current,personId,kind);set({game});await saveLife(game) },
  buyZambiaTicket: async (route) => { const current=get().game;if(!current)return;const game=buyZambiaTicket(current,route);if(game===current)return;set({game});await saveLife(game);await get().refreshSaves() },
  removeLife: async (id) => {
    await deleteLife(id)
    if (get().game?.id === id) set({ game: null })
    await get().refreshSaves()
  },
}))

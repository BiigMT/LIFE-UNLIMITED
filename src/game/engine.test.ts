import { describe, expect, it } from 'vitest'
import { advanceDay, createNewLife, performAction } from './engine'
import type { CharacterSetup } from './types'

const setup: CharacterSetup = {
  name: 'Test Player', city: 'Kabwe', age: 18, startingMoney: 500,
  housing: 'family_home', aspiration: 'stability', difficulty: 'realistic',
}

describe('life simulation foundation', () => {
  it('starts after Grade 12 with no automatic admission or job', () => {
    const game = createNewLife(setup, 100)
    expect(game.character.age).toBe(18)
    expect(game.money).toBe(500)
    expect(game.year).toBe(2027)
    expect(game.events[0].title).toBe('A new chapter')
  })

  it('limits the player to two actions per day', () => {
    const game = createNewLife(setup)
    const one = performAction(game, 'rest', () => 0.5)
    const two = performAction(one, 'rest', () => 0.5)
    const three = performAction(two, 'rest', () => 0.5)
    expect(two.actionsToday).toBe(2)
    expect(three.actionsToday).toBe(2)
    expect(three.stats.energy).toBe(two.stats.energy)
  })

  it('advances the date and resets daily actions', () => {
    const game = createNewLife(setup)
    const acted = performAction(game, 'rest')
    const next = advanceDay(acted)
    expect(next.day).toBe(2)
    expect(next.actionsToday).toBe(0)
  })

  it('charges rent at the start of a new month', () => {
    const game = createNewLife({ ...setup, housing: 'shared_room' })
    const endOfMonth = { ...game, day: 31, month: 1 }
    const next = advanceDay(endOfMonth)
    expect(next.month).toBe(2)
    expect(next.money).toBe(500 - 650)
  })
})

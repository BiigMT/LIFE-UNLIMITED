import { describe, expect, it } from 'vitest'
import { advanceWeek, createNewLife, performWeeklyAction } from './engine'
import type { CharacterSetup } from './types'

const setup: CharacterSetup = {
  name: 'Micheal Sakala', stageName: 'Young MT', city: 'Kabwe', age: 20, startingMoney: 260,
  housing: 'family_home', difficulty: 'hardcore', educationStatus: 'eet_student', relationshipStatus: 'dating',
}

describe('weekly life simulation', () => {
  it('starts with education and relationships but no predetermined career', () => {
    const game = createNewLife(setup, 100)
    expect(game.character.age).toBe(20)\n    expect(game.weeklyChoices).toHaveLength(5)
    expect(game.education.institution).toBe('Kabwe Institute of Technology')
    expect(game.relationships.some(r => r.name === 'Deborah')).toBe(true)
    expect(game.relationships.some(r => r.name.startsWith('Bernard'))).toBe(true)
    expect(game.careers.every(c => !c.active || c.field === 'engineering')).toBe(true)
  })

  it('allows only one main decision per week', () => {
    const game = createNewLife(setup)
    const one = performWeeklyAction(game, 'music_practice', () => 0.9)
    const two = performWeeklyAction(one, 'rest', () => 0.9)
    expect(one.actionsThisWeek).toBe(1)
    expect(two.stats.energy).toBe(one.stats.energy)
  })

  it('advances exactly one week and ages the character gradually', () => {
    const game = createNewLife(setup)
    const acted = performWeeklyAction(game, 'study', () => 0.9)
    const next = advanceWeek(acted, () => 0.99)
    expect(next.week).toBe(2)
    expect(next.year).toBe(2027)
    expect(next.ageWeeks).toBe(1)
    expect(next.actionsThisWeek).toBe(0)
  })

  it('tracks weekly income from temporary work', () => {
    const game = createNewLife(setup)
    const next = performWeeklyAction(game, 'casual_work', () => 0.1)
    expect(next.finances.incomeThisWeek).toBeGreaterThan(0)
    expect(next.finances.cash).toBeGreaterThan(game.finances.cash)
  })

  it('charges realistic weekly living costs when the week advances', () => {
    const game = createNewLife({ ...setup, housing: 'shared_room' })
    const acted = performWeeklyAction(game, 'rest')
    const next = advanceWeek(acted, () => 0.99)
    expect(next.finances.expensesThisWeek).toBe(311)
    expect(next.finances.debt).toBeGreaterThanOrEqual(0)
  })
})

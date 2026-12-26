import { describe, expect, it } from 'vitest'
import { advanceWeek, createNewLife, performWeeklyAction, resolveLifeScenario } from './engine'
import type { CharacterSetup } from './types'

const setup: CharacterSetup = {
  name: 'Micheal Sakala', stageName: 'Young MT', city: 'Kabwe', age: 20, startingMoney: 260,
  housing: 'family_home', difficulty: 'hardcore', educationStatus: 'eet_student', relationshipStatus: 'single',
}

describe('weekly life simulation', () => {
  it('starts with education and relationships but no predetermined career', () => {
    const game = createNewLife(setup, 100)
    expect(game.character.age).toBe(20)
    expect(game.weeklyChoices.length).toBeGreaterThan(20)
    expect(game.education.institution).toBe('Kabwe Institute of Technology')
    expect(game.relationships.some(r => r.name === 'Deborah' && r.relationshipStage !== 'Dating')).toBe(true)
    expect(game.relationships.length).toBeGreaterThanOrEqual(60)
    expect(game.npcConnections?.length).toBeGreaterThan(10)
    expect(game.relationships.some(person => person.ambition && person.schedule?.length)) .toBe(true)
    expect(game.relationships.some(r => r.relationshipStage === 'Dating')).toBe(false)
    expect(game.relationships.some(r => r.name.startsWith('Bernard'))).toBe(true)
    expect(game.careers.every(c => !c.active || c.field === 'engineering')).toBe(true)
  })

  it('runs weekly routines and independent NPC-to-NPC relationships', () => {
    const game=createNewLife(setup)
    const before=game.relationships.find(person=>person.ambition)!.memories.length
    const next=advanceWeek(performWeeklyAction(game,'rest',()=>0.99),()=>0.3)
    expect(next.relationships.length).toBeGreaterThanOrEqual(60)
    expect(next.relationships.some(person=>person.currentActivity)).toBe(true)
    expect(next.npcConnections?.length).toBeGreaterThan(10)
  })

  it('allows three meaningful decisions during one week', () => {
    const game = createNewLife(setup)
    const one = performWeeklyAction(game, 'music_practice', () => 0.9)
    const two = performWeeklyAction(one, 'rest', () => 0.9)
    const three = performWeeklyAction(two, 'study', () => 0.9)
    const blocked = performWeeklyAction(three, 'casual_work', () => 0.9)
    expect(one.actionsThisWeek).toBe(1)
    expect(two.actionsThisWeek).toBe(2)
    expect(three.actionsThisWeek).toBe(3)
    expect(blocked.finances.cash).toBe(three.finances.cash)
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


  it('creates a story decision during weekly progression and applies the chosen consequence', () => {
    const game = createNewLife(setup)
    const acted = performWeeklyAction(game, 'rest', () => 0.99)
    const advanced = advanceWeek(acted, () => 0.01)
    expect(advanced.week).toBe(2)
    expect(advanced.pendingScenario).not.toBeNull()
    const before = advanced.relationships.find(person => person.name === 'Deborah')!
    const resolved = resolveLifeScenario(advanced, 'listen')
    const after = resolved.relationships.find(person => person.name === 'Deborah')!
    expect(resolved.pendingScenario).toBeNull()
    expect(after.closeness).toBe(before.closeness + 5)
    expect(after.trust).toBe(before.trust + 5)
    expect(resolved.events[0].title).toBe('You listened to Deborah')
  })

  it('populates the in-game social world and autonomous phone activity', () => {
    const game = createNewLife(setup)
    const acted = performWeeklyAction(game, 'rest', () => 0.99)
    const next = advanceWeek(acted, () => 0)
    expect(next.worldSocialPosts.length).toBeGreaterThan(0)
    expect(next.phoneCalls.length).toBeGreaterThan(0)
    expect(next.phoneCalls[0].incoming).toBe(true)
    expect(next.relationships.length).toBeGreaterThanOrEqual(15)
  })

  it('does not force a major decision scenario every week', () => {
    const game = createNewLife(setup)
    const acted = performWeeklyAction(game, 'rest', () => 0.99)
    const next = advanceWeek(acted, () => 0.99)
    expect(next.pendingScenario).toBeNull()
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

  it('records a paid demo and only releases music from the demo catalogue', () => {
    const game = createNewLife(setup)
    const recorded = performWeeklyAction(game, 'music_record', () => 0.9)
    expect(recorded.musicIndustry.demos).toHaveLength(1)
    expect(recorded.finances.cash + recorded.finances.bank).toBe(80)
    const next = advanceWeek(recorded, () => 0.99)
    const released = performWeeklyAction(next, 'music_release', () => 0.99)
    expect(released.musicIndustry.catalogue).toHaveLength(1)
    expect(released.musicIndustry.demos).toHaveLength(0)
  })

  it('allows uncertain local football trials and records a club when successful', () => {
    const trial = performWeeklyAction(createNewLife(setup), 'football_trial', () => 0)
    expect(trial.footballCareer.club.length).toBeGreaterThan(0)
    expect(trial.footballCareer.contractWeeks).toBe(4)
  })

  it('records an acting credit after a successful audition', () => {
    const audition = performWeeklyAction(createNewLife(setup), 'acting_audition', () => 0)
    expect(audition.actingCareer.auditions).toBe(1)
    expect(audition.actingCareer.roles).toBe(1)
    expect(audition.actingCareer.credits).toHaveLength(1)
  })


  it('makes career focus compete with education attendance and progress', () => {
    const game = createNewLife(setup)
    const next = performWeeklyAction(game, 'music_practice', () => 0.9)
    expect(next.education.attendance).toBe(game.education.attendance - 1)
    expect(next.events.some(event => event.category === 'Life consequences')).toBe(true)
  })

  it('makes career ambition affect relationship closeness over time', () => {
    const game = createNewLife(setup)
    const next = performWeeklyAction(game, 'music_practice', () => 0)
    expect(next.relationships.find(person => person.name === 'Deborah')!.closeness).toBe(18)
  })

  it('charges weekly interest on debt and increases financial pressure', () => {
    const game = createNewLife(setup)
    game.finances.debt = 1000
    const next = advanceWeek(game, () => 0.99)
    expect(next.finances.debt).toBe(1010)
    expect(next.stats.stress).toBeGreaterThan(game.stats.stress)
  })

  it('ends expired football agreements and stops their wages', () => {
    const game = createNewLife(setup)
    game.footballCareer.club = 'Kabwe local side'
    game.footballCareer.contractWeeks = 1
    game.footballCareer.wage = 150
    const next = advanceWeek(game, () => 0.99)
    expect(next.footballCareer.contractWeeks).toBe(0)
    expect(next.footballCareer.wage).toBe(0)
    expect(next.events.some(event => event.title === 'Club agreement expired')).toBe(true)
  })

  it('requires enough start-up capital before opening a business', () => {
    expect(performWeeklyAction(createNewLife(setup), 'business_start').businesses).toHaveLength(0)
    const funded = createNewLife({ ...setup, startingMoney: 2000 })
    expect(performWeeklyAction(funded, 'business_start', () => 0.2).businesses).toHaveLength(1)
  })
})

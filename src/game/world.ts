import type { GameState, Relationship } from './types'

export const WORLD_MINUTES_PER_REAL_MINUTE = 24 * 60 / 5
export const WORLD_TICK_REAL_MS = 12_500

export function activityAtHour(person: Relationship, hour: number): string {
  const role = (person.occupation || person.role).toLowerCase()
  if (hour >= 0 && hour < 6) return 'Sleeping'
  if (hour >= 6 && hour < 8) return 'Getting ready for the day'
  if (hour >= 8 && hour < 13) {
    if (/student|lecturer|teacher/.test(role)) return 'At campus / in class'
    if (/rapper|producer|photographer|artist/.test(role)) return 'Working on a personal project'
    return 'At work'
  }
  if (hour >= 13 && hour < 14) return 'Taking a lunch break'
  if (hour >= 14 && hour < 17) {
    if (/student|lecturer|teacher/.test(role)) return 'Studying or attending classes'
    return 'Finishing work and daily errands'
  }
  if (hour >= 17 && hour < 20) {
    if (/football/.test(role)) return 'Training at the pitch'
    return 'Travelling home or handling errands'
  }
  if (hour >= 20 && hour < 23) return person.socialStanding && person.socialStanding > 55 ? 'Socialising with friends' : 'Relaxing at home'
  return 'Settling down for the night'
}

export function advanceLivingWorld(state: GameState, minutes = 60, random: () => number = Math.random): GameState {
  const next = structuredClone(state) as GameState
  const previous = next.worldTimeMinutes ?? 8 * 60
  const total = previous + minutes
  const daysPassed = Math.floor(total / 1440)
  next.worldTimeMinutes = total % 1440
  next.worldDay = (next.worldDay ?? 1) + daysPassed
  const hour = Math.floor(next.worldTimeMinutes / 60)
  next.relationships = next.relationships.map((person) => {
    const activity = activityAtHour(person, hour)
    const stress = person.stressLevel ?? 25
    const pressure = person.moneyPressure ?? 20
    const drift = random() < 0.08 ? (random() < 0.5 ? -1 : 1) : 0
    const updated = { ...person, currentActivity: activity, stressLevel: Math.max(0, Math.min(100, stress + (pressure > 70 && hour >= 17 ? 1 : 0) + drift)) }
    if (daysPassed > 0 && random() < 0.12) {
      const memory = activity === 'Sleeping' ? 'Had a quiet night.' : `Spent part of the day: ${activity.toLowerCase()}.`
      updated.memories = [...(person.memories ?? []).slice(-19), memory]
    }
    return updated
  })
  if (daysPassed > 0) {
    // Autonomous daily decisions: residents respond to their own needs, ambitions and relationships.
    for (let day = 0; day < daysPassed; day++) {
      const decisionMaker = next.relationships[Math.floor(random() * next.relationships.length)]
      if (decisionMaker) {
        const ambition = (decisionMaker.ambition || '').toLowerCase()
        const pressure = decisionMaker.moneyPressure ?? 20
        const stressNow = decisionMaker.stressLevel ?? 25
        const choices = pressure > 65 ? ['Looked for extra work', 'Tried to manage money'] : stressNow > 70 ? ['Kept to themselves', 'Took time to rest'] : /music|artist|football|career|business|study|education/.test(ambition) ? ['Worked towards a personal goal', 'Made progress on a personal project', 'Met someone useful'] : ['Checked in with a friend', 'Handled a personal responsibility', 'Spent time socialising']
        const decision = choices[Math.floor(random() * choices.length)]
        const updated = next.relationships.find(person => person.id === decisionMaker.id)
        if (updated) {
          updated.currentActivity = decision
          updated.memories = [...(updated.memories ?? []).slice(-19), decision + ' while getting on with their own life.']
          updated.socialStanding = Math.max(0, Math.min(100, (updated.socialStanding ?? 20) + (decision.includes('Met') || decision.includes('socialising') ? 1 : 0)))
          if (decision.includes('work') || decision.includes('money')) updated.moneyPressure = Math.max(0, pressure - 2)
          if (decision.includes('rest')) updated.stressLevel = Math.max(0, stressNow - 4)
        }
        next.npcMemoryLog = [...(next.npcMemoryLog ?? []).slice(-99), decisionMaker.name + ': ' + decision + '.']
      }
      // Existing NPC connections can strengthen or cool without player involvement.
      const connection = next.npcConnections?.[Math.floor(random() * (next.npcConnections.length || 1))]
      if (connection && random() < 0.35) {
        connection.strength = Math.max(0, Math.min(100, connection.strength + (random() < 0.65 ? 1 : -2)))
        const first = next.relationships.find(person => person.id === connection.from)
        const second = next.relationships.find(person => person.id === connection.to)
        const moment = connection.strength > 55 ? 'caught up and strengthened their connection' : 'had a brief interaction'
        connection.history = [...connection.history.slice(-9), moment]
        if (first && second && random() < 0.2) {
          first.memories = [...(first.memories ?? []).slice(-19), 'Spent time with ' + second.name + '.']
          second.memories = [...(second.memories ?? []).slice(-19), 'Spent time with ' + first.name + '.']
        }
      }
    }
    next.events = [{
      id: `world-${next.worldDay}-${next.week}`,
      week: next.week, year: next.year, category: 'World', title: 'A new day in the city',
      description: 'The town carried on while you lived your own day. People went to work, studied, met friends and dealt with their own problems.',
      impact: 'The world does not wait for the player.'
    }, ...next.events].slice(0, 100)
  }
  next.updatedAt = Date.now()
  return next
}

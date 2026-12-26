import type { CharacterSetup, GameState, LifeAction, LifeEvent, LifeStats } from './types'

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value))

export function createNewLife(setup: CharacterSetup, now = Date.now()): GameState {
  const stats: LifeStats = {
    health: 78, energy: 82, mood: 65, reputation: 5,
    education: 12, music: 3, football: 3, acting: 0, social: 8,
  }
  return {
    id: crypto.randomUUID(),
    character: setup,
    stats,
    money: setup.startingMoney,
    day: 1,
    month: 1,
    year: 2027,
    actionsToday: 0,
    events: [{
      id: crypto.randomUUID(), day: 1,
      title: 'A new chapter',
      description: 'Your Grade 12 chapter is behind you. Results, applications and opportunities lie ahead, but nothing is guaranteed.',
      impact: 'Your life begins in Zambia. Your next move is yours.',
    }],
    createdAt: now,
    updatedAt: now,
  }
}

function addEvent(state: GameState, title: string, description: string, impact: string): LifeEvent {
  return { id: crypto.randomUUID(), day: state.day, title, description, impact }
}

export function performAction(state: GameState, action: LifeAction, random = Math.random): GameState {
  if (state.actionsToday >= 2) return state
  const next = structuredClone(state)
  next.actionsToday += 1
  const difficulty = next.character.difficulty
  const costFactor = difficulty === 'hardcore' ? 1.2 : difficulty === 'relaxed' ? 0.8 : 1
  let event: LifeEvent

  switch (action) {
    case 'college_search': {
      next.stats.energy = clamp(next.stats.energy - 9)
      next.stats.education = clamp(next.stats.education + 1)
      const success = random() < (difficulty === 'hardcore' ? 0.24 : difficulty === 'relaxed' ? 0.48 : 0.35)
      event = addEvent(next, success ? 'A possible opening' : 'No clear opening yet',
        success
          ? 'You found an institution or programme worth investigating. You still need to verify entry requirements, costs and application deadlines.'
          : 'Your search did not produce a suitable confirmed opportunity today. Some applications require patience and careful research.',
        success ? 'Education progress +1. No admission has been granted.' : 'No admission or bursary was awarded.')
      break
    }
    case 'casual_work': {
      next.stats.energy = clamp(next.stats.energy - 16)
      const earned = Math.round((80 + random() * 170) / costFactor)
      next.money += earned
      next.stats.reputation = clamp(next.stats.reputation + (random() > 0.55 ? 1 : 0))
      event = addEvent(next, 'A day looking for income',
        'You spent the day asking around for casual work and taking a small opportunity. Work is irregular and not guaranteed.',
        `Money +K${earned}. Energy -16.`)
      break
    }
    case 'music_practice': {
      next.stats.energy = clamp(next.stats.energy - 12)
      next.stats.music = clamp(next.stats.music + (random() > 0.25 ? 2 : 1))
      event = addEvent(next, 'Hours on your craft', 'You practised, studied your sound and worked on becoming more consistent. Skill grows slowly through repetition.',
        'Music skill improved. No fame or income is guaranteed.')
      break
    }
    case 'football_training': {
      next.stats.energy = clamp(next.stats.energy - 17)
      next.stats.football = clamp(next.stats.football + (random() > 0.3 ? 2 : 1))
      event = addEvent(next, 'Training session', 'You worked on fitness and technique. Without coaching, equipment and opportunities, progress has limits.',
        'Football skill improved. No club contract is guaranteed.')
      break
    }
    case 'network': {
      next.stats.energy = clamp(next.stats.energy - 8)
      next.stats.social = clamp(next.stats.social + 2)
      const chance = random() < (difficulty === 'hardcore' ? 0.12 : 0.22)
      event = addEvent(next, chance ? 'A useful contact' : 'A conversation',
        chance ? 'A person you met may be able to point you toward an opportunity. Trust takes time.' : 'You met people and exchanged ideas, but nothing concrete came from it today.',
        chance ? 'Social skill +2. A lead was created, not a guaranteed opportunity.' : 'Social skill +2.')
      break
    }
    case 'rest': {
      next.stats.energy = clamp(next.stats.energy + 28)
      next.stats.mood = clamp(next.stats.mood + 5)
      event = addEvent(next, 'Taking a breather', 'You gave yourself time to recover. Rest is part of staying functional, especially when money and uncertainty are weighing on you.',
        'Energy +28. Mood +5.')
      break
    }
  }

  next.events.unshift(event)
  next.updatedAt = Date.now()
  return next
}

export function advanceDay(state: GameState): GameState {
  const next = structuredClone(state)
  next.day += 1
  next.actionsToday = 0
  next.stats.energy = clamp(next.stats.energy + 12)
  next.stats.mood = clamp(next.stats.mood + 1)
  const daysInMonth = new Date(next.year, next.month, 0).getDate()
  if (next.day > daysInMonth) {
    next.day = 1
    next.month += 1
    const monthlyCosts = next.character.housing === 'family_home' ? 0 : next.character.housing === 'shared_room' ? 650 : 1200
    const adjustedCost = Math.round(monthlyCosts * (next.character.difficulty === 'hardcore' ? 1.15 : 1))
    next.money -= adjustedCost
    if (next.month > 12) { next.month = 1; next.year += 1 }
    next.events.unshift(addEvent(next, 'A new month', adjustedCost > 0 ? `Living costs were due. K${adjustedCost} was deducted for accommodation.` : 'A new month begins. You are staying with family for now.', adjustedCost > 0 ? `Money -K${adjustedCost}.` : 'No accommodation cost deducted.'))
  }
  next.updatedAt = Date.now()
  return next
}

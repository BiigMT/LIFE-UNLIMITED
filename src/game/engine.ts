import type { CharacterSetup, GameState, LifeAction, LifeEvent, LifeStats, PersonalityTraits, WeeklyChoice } from './types'

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value))
const id = () => crypto.randomUUID()

const choices: WeeklyChoice[] = [
  { id: 'study', title: '🎓 Focus on EET studies', description: 'Attend to coursework, assignments and exam preparation.', category: 'Education' },
  { id: 'music_practice', title: '🎤 Work on your music', description: 'Practise, write, record demos or build your independent artist profile.', category: 'Music' },
  { id: 'football_training', title: '⚽ Train football', description: 'Work on fitness and technique. Selection is never guaranteed.', category: 'Football' },
  { id: 'acting_practice', title: '🎬 Explore acting', description: 'Practise scenes, research auditions or look for beginner opportunities.', category: 'Acting' },
  { id: 'casual_work', title: '💼 Look for paid work', description: 'Search for temporary work. You may be rejected or find nothing.', category: 'Work' },
  { id: 'spend_time_deborah', title: '❤️ Make time for Deborah', description: 'Invest attention in your relationship and have an honest conversation.', category: 'Relationships' },
  { id: 'meet_people', title: '🤝 Build connections', description: 'Meet people, follow leads and build social confidence.', category: 'Social' },
  { id: 'rest', title: '🛌 Rest and reset', description: 'Recover energy and manage stress before taking on more.', category: 'Well-being' },
  { id: 'family_time', title: '🏠 Check in with family', description: 'Spend time with family and respond to what is happening at home.', category: 'Family' },
]

function choicesForWeek(week: number): WeeklyChoice[] {
  const rotations: LifeAction[][] = [
    ['study', 'music_practice', 'football_training', 'spend_time_deborah', 'casual_work'],
    ['study', 'acting_practice', 'meet_people', 'rest', 'family_time'],
    ['study', 'music_practice', 'casual_work', 'meet_people', 'rest'],
    ['football_training', 'acting_practice', 'spend_time_deborah', 'family_time', 'casual_work'],
  ]
  const selected = rotations[(week - 1) % rotations.length]
  return choices.filter(choice => selected.includes(choice.id))
}

export function createNewLife(setup: CharacterSetup, now = Date.now()): GameState {
  const stats: LifeStats = { health: 78, energy: 75, mood: 65, fitness: 55, stress: 35, reputation: 3, education: 38, music: 8, football: 8, acting: 0, social: 18 }
  const personality: PersonalityTraits = { confidence: 42, discipline: 48, intelligence: 52, creativity: 55, socialSkills: 42, patience: 45, ambition: 68, kindness: 55, riskTaking: 40, responsibility: 48 }
  const relationships = [
    ...(setup.relationshipStatus === 'dating' ? [{ id: id(), name: 'Deborah', role: 'Girlfriend', closeness: 68, trust: 62, status: 'Together · around 2 years', notes: 'A meaningful relationship that needs time, communication and mutual effort.' }] : []),
    { id: id(), name: 'Bernard (Young Latel)', role: 'Best friend · fellow rapper', closeness: 75, trust: 70, status: 'Close friends', notes: 'An upcoming rapper with ambitions of his own. Friendship and music collaboration may overlap.' },
  ]
  const event: LifeEvent = { id: id(), week: 1, year: 2027, category: 'Life', title: 'An ordinary beginning', description: `A new week begins in ${setup.city}. You are an EET student with limited money, an independent music identity and no guaranteed career path. The future is open, but opportunities will have to be earned.`, impact: 'No automatic job, admission, contract, fame or wealth.' }
  return {
    id: id(), character: setup, stats, personality,
    finances: { cash: Math.min(setup.startingMoney, 120), bank: Math.max(0, setup.startingMoney - 120), incomeThisWeek: 0, expensesThisWeek: 0, debt: 0, savings: 0, investments: 0, assets: ['Personal phone', 'Everyday clothing'] },
    relationships,
    education: { institution: setup.educationStatus === 'eet_student' ? 'Kabwe Institute of Technology' : 'Not currently enrolled', programme: setup.educationStatus === 'eet_student' ? 'Electrical Engineering Technology (EET)' : 'Undecided', status: setup.educationStatus === 'eet_student' ? 'studying' : 'not_enrolled', attendance: 72, gradeAverage: 55, assignments: 0, examReadiness: 35, stress: 35 },
    careers: [
      { field: 'music', level: 'Independent beginner', active: false, experience: 0, income: 0, reputation: 2 },
      { field: 'football', level: 'Amateur / recreational', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'acting', level: 'No professional experience', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'engineering', level: setup.educationStatus === 'eet_student' ? 'Student' : 'Not started', active: setup.educationStatus === 'eet_student', experience: 0, income: 0, reputation: 0 },
      { field: 'employment', level: 'Not employed', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'business', level: 'No business', active: false, experience: 0, income: 0, reputation: 0 },
    ],
    followers: 720, week: 1, year: 2027, ageWeeks: 0, actionsThisWeek: 0, weeklyChoices: choicesForWeek(1),
    events: [event], achievements: ['Started EET studies', 'Released independent music'], createdAt: now, updatedAt: now,
  }
}

function addEvent(state: GameState, category: string, title: string, description: string, impact: string): LifeEvent {
  return { id: id(), week: state.week, year: state.year, category, title, description, impact }
}

function changeTrait(traits: PersonalityTraits, key: keyof PersonalityTraits, amount: number) {
  traits[key] = clamp(traits[key] + amount)
}

export function performWeeklyAction(state: GameState, action: LifeAction, random = Math.random, customText = ''): GameState {
  if (state.actionsThisWeek >= 1) return state
  const next = structuredClone(state)
  next.actionsThisWeek = 1
  next.finances.incomeThisWeek = 0
  next.finances.expensesThisWeek = 0
  const hard = next.character.difficulty === 'hardcore'
  let event: LifeEvent

  switch (action) {
    case 'study': {
      next.stats.energy = clamp(next.stats.energy - 14)
      next.stats.stress = clamp(next.stats.stress + 5)
      next.stats.education = clamp(next.stats.education + 2)
      next.education.attendance = clamp(next.education.attendance + 1)
      next.education.examReadiness = clamp(next.education.examReadiness + 4)
      next.education.assignments += 1
      changeTrait(next.personality, 'discipline', 1)
      const gradeChange = random() > (hard ? 0.66 : 0.42) ? 1 : -1
      next.education.gradeAverage = clamp(next.education.gradeAverage + gradeChange, 0, 100)
      event = addEvent(next, 'Education', gradeChange > 0 ? 'A productive study week' : 'A difficult topic', gradeChange > 0 ? 'You put time into your EET work. One topic is becoming clearer, although there is still a lot to cover.' : 'You studied, but one topic remains difficult. You may need help from a lecturer or classmate.', `Exam readiness +4. Grade trend ${gradeChange > 0 ? 'improved slightly' : 'slipped slightly'}.`)
      break
    }
    case 'music_practice': {
      next.stats.energy = clamp(next.stats.energy - 10)
      next.stats.music = clamp(next.stats.music + 2)
      changeTrait(next.personality, 'creativity', 1)
      changeTrait(next.personality, 'discipline', 1)
      const chance = random() < (hard ? 0.035 : 0.07)
      if (chance) next.followers += Math.round(3 + random() * 12)
      event = addEvent(next, 'Music', chance ? 'A small audience notices' : 'Work behind the scenes', chance ? 'A short clip or demo reached a few new listeners. It is a small signal, not a breakthrough.' : 'You wrote, rehearsed or refined your sound. No studio deal or viral moment appeared this week.', chance ? 'Music skill +2. A few followers gained.' : 'Music skill +2. No income earned.')
      break
    }
    case 'football_training': {
      next.stats.energy = clamp(next.stats.energy - 16)
      next.stats.fitness = clamp(next.stats.fitness + 2)
      next.stats.football = clamp(next.stats.football + 2)
      changeTrait(next.personality, 'discipline', 1)
      const injury = random() < (hard ? 0.07 : 0.025)
      if (injury) { next.stats.health = clamp(next.stats.health - 5); next.stats.energy = clamp(next.stats.energy - 8) }
      event = addEvent(next, 'Football', injury ? 'A minor training injury' : 'A training session', injury ? 'You felt pain after training and had to stop. It does not look catastrophic, but pushing through could make it worse.' : 'You worked on fitness and technique. There is no scout or contract waiting simply because you trained.', injury ? 'Health -5. Take recovery seriously.' : 'Fitness +2. Football skill +2.')
      break
    }
    case 'acting_practice': {
      next.stats.energy = clamp(next.stats.energy - 9)
      next.stats.acting = clamp(next.stats.acting + 2)
      changeTrait(next.personality, 'confidence', 1)
      changeTrait(next.personality, 'creativity', 1)
      event = addEvent(next, 'Acting', 'Learning the basics', 'You practised a scene or studied audition techniques. You have no professional credit yet, but you have started developing a new skill.', 'Acting skill +2. No role or payment yet.')
      break
    }
    case 'casual_work': {
      next.stats.energy = clamp(next.stats.energy - 18)
      const found = random() < (hard ? 0.28 : next.character.difficulty === 'relaxed' ? 0.62 : 0.43)
      const earned = found ? Math.round((100 + random() * 220) * (hard ? 0.85 : 1)) : 0
      next.finances.cash += earned
      next.finances.incomeThisWeek += earned
      if (found) { next.careers.find(c => c.field === 'employment')!.experience += 1; changeTrait(next.personality, 'responsibility', 1) }
      event = addEvent(next, 'Work & money', found ? 'A temporary job came through' : 'No work this week', found ? 'You found a small paid task. It is not a permanent job and there is no guarantee of repeat work.' : 'You asked around and looked for casual work, but nothing suitable came through.', found ? `Income +K${earned}. Temporary work only.` : 'Income K0. Keep looking or consider other options.')
      break
    }
    case 'spend_time_deborah': {
      const deborah = next.relationships.find(r => r.name === 'Deborah')
      if (!deborah) {
        event = addEvent(next, 'Relationships', 'A quiet week', 'You are not currently in a relationship. You chose to focus on your own routine this week.', 'No romantic relationship change.')
      } else {
        next.stats.energy = clamp(next.stats.energy - 5)
        const conversation = random() > 0.25
        deborah.closeness = clamp(deborah.closeness + (conversation ? 2 : -1))
        deborah.trust = clamp(deborah.trust + (conversation ? 1 : 0))
        event = addEvent(next, 'Relationships', conversation ? 'Time together' : 'A slightly distant conversation', conversation ? 'You made time to talk and listen. It was not a perfect week, but showing up matters.' : 'You tried to connect, but the conversation felt distracted. One week does not define a relationship.', conversation ? 'Deborah closeness +2. Trust +1.' : 'Closeness -1. More communication may be needed.')
      }
      changeTrait(next.personality, 'kindness', 1)
      break
    }
    case 'meet_people': {
      next.stats.energy = clamp(next.stats.energy - 8)
      next.stats.social = clamp(next.stats.social + 2)
      changeTrait(next.personality, 'socialSkills', 1)
      const opportunity = random() < (hard ? 0.08 : 0.16)
      event = addEvent(next, 'Social', opportunity ? 'A promising new contact' : 'New conversations', opportunity ? 'Someone you met mentioned a possible opening. You will need to follow up and prove yourself.' : 'You spoke to new people. Most conversations remain just conversations, but social confidence takes practice.', opportunity ? 'A lead was added to your story. Nothing is guaranteed.' : 'Social skill +2.')
      break
    }
    case 'family_time': {
      next.stats.energy = clamp(next.stats.energy - 4)
      next.stats.mood = clamp(next.stats.mood + 2)
      changeTrait(next.personality, 'kindness', 1)
      event = addEvent(next, 'Family', 'Checking in at home', 'You made time for family. There may be needs and responsibilities that are not always visible to you.', 'Mood +2. Family connection maintained.')
      break
    }
    case 'rest': {
      next.stats.energy = clamp(next.stats.energy + 20)
      next.stats.mood = clamp(next.stats.mood + 3)
      next.stats.stress = clamp(next.stats.stress - 7)
      event = addEvent(next, 'Well-being', 'A week to recover', 'You slowed down and gave yourself time to recover. It is not wasted time when you need it.', 'Energy +20. Mood +3. Stress -7.')
      break
    }
    case 'custom': {
      next.stats.energy = clamp(next.stats.energy - 7)
      event = addEvent(next, 'Personal choice', 'Your own decision', customText.trim() || 'You chose to do something outside the suggested options.', 'The result depends on the action and circumstances. Outcomes are not guaranteed.')
      break
    }
  }
  next.events.unshift(event)
  next.updatedAt = Date.now()
  return next
}

export function advanceWeek(state: GameState, random = Math.random): GameState {
  const next = structuredClone(state)
  next.week += 1
  if (next.week > 52) { next.week = 1; next.year += 1 }
  next.ageWeeks += 1
  next.actionsThisWeek = 0
  next.stats.energy = clamp(next.stats.energy + 13)
  next.stats.mood = clamp(next.stats.mood + 1)
  next.stats.stress = clamp(next.stats.stress - 2)
  const age = next.character.age + Math.floor(next.ageWeeks / 52)
  const rent = next.character.housing === 'family_home' ? 0 : next.character.housing === 'shared_room' ? 160 : 300
  const living = next.character.difficulty === 'hardcore' ? 1.15 : 1
  const weeklyCosts = Math.round((rent + 110) * living)
  let remainingCost = weeklyCosts
  const cashUsed = Math.min(next.finances.cash, remainingCost)
  next.finances.cash -= cashUsed
  remainingCost -= cashUsed
  const bankUsed = Math.min(next.finances.bank, remainingCost)
  next.finances.bank -= bankUsed
  remainingCost -= bankUsed
  next.finances.expensesThisWeek = weeklyCosts
  if (remainingCost > 0) {
    next.finances.debt += remainingCost
    next.events.unshift(addEvent(next, 'Money', 'You ran short this week', `Your cash and bank balance could not cover K${remainingCost} of basic costs. The unpaid amount has become debt in this simulation.`, `Debt +K${remainingCost}.`))
  } else {
    next.events.unshift(addEvent(next, 'Money', 'Weekly living costs', `You spent K${weeklyCosts} on ordinary living costs and accommodation, using cash and bank funds.`, `Expenses -K${weeklyCosts}.`))
  }
  if (next.education.status === 'studying' && random() < 0.12) {
    const result = random() > 0.35
    next.education.gradeAverage = clamp(next.education.gradeAverage + (result ? 2 : -3))
    next.events.unshift(addEvent(next, 'Education', result ? 'A lecturer gives useful feedback' : 'An academic warning', result ? 'A lecturer noticed your effort and gave you advice on improving your work.' : 'A missed deadline or weak assessment has affected your academic standing. You need to respond before it gets worse.', result ? 'Grade average +2.' : 'Grade average -3.'))
  }
  if (random() < 0.10) {
    const events = [
      ['Unexpected expense', 'Something small broke or needed replacing. You had to spend money you had not planned to spend.', 'Unexpected cost.'],
      ['A family responsibility', 'Someone at home needed your time or help. Your plans had to change.', 'Time and energy pressure.'],
      ['A new lead', 'A person mentioned a possible opportunity. You will have to verify it and follow up yourself.', 'Potential opportunity; no guaranteed reward.'],
      ['An ordinary week', 'Nothing major happened. You went through your routine and the world kept moving.', 'No major change.'],
    ]
    const selected = events[Math.floor(random() * events.length)]
    next.events.unshift(addEvent(next, 'Life event', selected[0], selected[1], selected[2]))
  }
  if (age > next.character.age && !next.achievements.includes(`Turned ${age}`)) {
    next.achievements.push(`Turned ${age}`)
    next.events.unshift(addEvent(next, 'Milestone', `You turned ${age}`, 'Another year of life has passed. Your circumstances and choices continue to shape what comes next.', 'Age milestone reached.'))
  }
  next.updatedAt = Date.now()
  return next
}

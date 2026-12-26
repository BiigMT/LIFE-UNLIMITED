export type Difficulty = 'relaxed' | 'realistic' | 'hardcore'
export type Housing = 'family_home' | 'shared_room' | 'own_room'
export type Aspiration = 'education' | 'music' | 'football' | 'business' | 'creative' | 'stability'

export interface CharacterSetup {
  name: string
  city: string
  age: number
  startingMoney: number
  housing: Housing
  aspiration: Aspiration
  difficulty: Difficulty
}

export interface LifeStats {
  health: number
  energy: number
  mood: number
  reputation: number
  education: number
  music: number
  football: number
  acting: number
  social: number
}

export interface LifeEvent {
  id: string
  day: number
  title: string
  description: string
  impact: string
}

export interface GameState {
  id: string
  character: CharacterSetup
  stats: LifeStats
  money: number
  day: number
  month: number
  year: number
  actionsToday: number
  events: LifeEvent[]
  createdAt: number
  updatedAt: number
}

export type LifeAction =
  | 'college_search'
  | 'casual_work'
  | 'music_practice'
  | 'football_training'
  | 'network'
  | 'rest'

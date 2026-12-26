export type Difficulty = 'relaxed' | 'realistic' | 'hardcore'
export type Housing = 'family_home' | 'shared_room' | 'own_room'
export type EducationStatus = 'eet_student' | 'secondary_completed' | 'other'
export type RelationshipStatus = 'dating' | 'single'

export interface CharacterSetup {
  name: string
  stageName: string
  city: string
  age: number
  startingMoney: number
  housing: Housing
  difficulty: Difficulty
  educationStatus: EducationStatus
  relationshipStatus: RelationshipStatus
}

export interface LifeStats {
  health: number
  energy: number
  mood: number
  fitness: number
  stress: number
  reputation: number
  education: number
  music: number
  football: number
  acting: number
  social: number
}

export interface PersonalityTraits {
  confidence: number
  discipline: number
  intelligence: number
  creativity: number
  socialSkills: number
  patience: number
  ambition: number
  kindness: number
  riskTaking: number
  responsibility: number
}

export interface FinanceState {
  cash: number
  bank: number
  incomeThisWeek: number
  expensesThisWeek: number
  debt: number
  savings: number
  investments: number
  assets: string[]
}

export interface Relationship {
  id: string
  name: string
  role: string
  closeness: number
  trust: number
  status: string
  notes: string
}

export interface EducationState {
  institution: string
  programme: string
  status: 'studying' | 'completed' | 'not_enrolled'
  attendance: number
  gradeAverage: number
  assignments: number
  examReadiness: number
  stress: number
}

export interface CareerTrack {
  field: 'music' | 'football' | 'acting' | 'engineering' | 'employment' | 'business'
  level: string
  active: boolean
  experience: number
  income: number
  reputation: number
}

export interface LifeEvent {
  id: string
  week: number
  year: number
  category: string
  title: string
  description: string
  impact: string
}

export interface WeeklyChoice {
  id: LifeAction
  title: string
  description: string
  category: string
}

export interface GameState {
  id: string
  character: CharacterSetup
  stats: LifeStats
  personality: PersonalityTraits
  finances: FinanceState
  relationships: Relationship[]
  education: EducationState
  careers: CareerTrack[]
  followers: number
  week: number
  year: number
  ageWeeks: number
  actionsThisWeek: number
  weeklyChoices: WeeklyChoice[]
  events: LifeEvent[]
  achievements: string[]
  createdAt: number
  updatedAt: number
}

export type LifeAction =
  | 'study'
  | 'music_practice'
  | 'football_training'
  | 'acting_practice'
  | 'casual_work'
  | 'spend_time_deborah'
  | 'meet_people'
  | 'rest'
  | 'family_time'
  | 'custom'

import type { CharacterSetup, GameState, LifeAction, LifeEvent, LifeStats, PersonalityTraits, WeeklyChoice, LifeScenario, PhoneMessage, PhoneCall } from './types'

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value))
const id = () => crypto.randomUUID()

const choices: WeeklyChoice[] = [
  { id: 'study', title: '🎓 Focus on EET studies', description: 'Attend coursework, assignments and exam preparation.', category: 'Education' },
  { id: 'music_practice', title: '🎤 Practise and write music', description: 'Develop your sound and improve your craft.', category: 'Music' },
  { id: 'music_record', title: '🎙 Record a demo', description: 'Pay for studio time and attempt a proper recording.', category: 'Music' },
  { id: 'music_release', title: '💿 Release a song', description: 'Put a finished track out and see how listeners respond.', category: 'Music' },
  { id: 'music_network', title: '🤝 Network in music', description: 'Meet producers, artists and promoters. Some may be unreliable.', category: 'Music' },
  { id: 'music_deal', title: '📄 Explore a record deal', description: 'Review an industry offer if one exists; terms may be unfavourable.', category: 'Music' },
  { id: 'football_training', title: '⚽ Train football', description: 'Improve fitness and technique. Selection is never guaranteed.', category: 'Football' },
  { id: 'football_trial', title: '🏟 Attend a football trial', description: 'Try to earn a place at a local club or academy.', category: 'Football' },
  { id: 'football_match', title: '🥅 Play a football match', description: 'Compete if you have a team or arrange a local fixture.', category: 'Football' },
  { id: 'football_contract', title: '📝 Negotiate a club contract', description: 'Discuss terms if a club has shown serious interest.', category: 'Football' },
  { id: 'football_transfer', title: '🔁 Consider a club transfer', description: 'Review a transfer offer if another club has approached you.', category: 'Football' },
  { id: 'acting_practice', title: '🎬 Practise acting', description: 'Work on scenes, voice and screen presence.', category: 'Acting' },
  { id: 'acting_audition', title: '🎭 Attend an audition', description: 'Try for a commercial, local production or film role.', category: 'Acting' },
  { id: 'acting_role', title: '🎥 Work on a role', description: 'Take part in a production if you have secured a role.', category: 'Acting' },
  { id: 'casual_work', title: '💼 Look for paid work', description: 'Search for temporary work. Rejection is possible.', category: 'Work' },
  { id: 'spend_time_deborah', title: '❤️ Make time for Deborah', description: 'Invest attention in your relationship and communicate.', category: 'Relationships' },
  { id: 'meet_people', title: '🫱🏽‍🫲🏾 Build connections', description: 'Meet people and follow up on promising leads.', category: 'Social' },
  { id: 'family_time', title: '🏠 Check in with family', description: 'Spend time with family and respond to responsibilities.', category: 'Family' },
  { id: 'rest', title: '🛌 Rest and recover', description: 'Recover energy and manage stress.', category: 'Well-being' },
  { id: 'business_start', title: '🏪 Explore a small business', description: 'Research or start a modest venture if you can afford it.', category: 'Business' },
  { id: 'business_manage', title: '📊 Manage your business', description: 'Run an existing venture and handle its costs.', category: 'Business' },
  { id: 'property_invest', title: '🏠 Explore property', description: 'Consider a property investment only if your finances allow it.', category: 'Assets' },
  { id: 'vehicle_buy', title: '🚗 Buy or maintain a vehicle', description: 'Consider transport costs, purchase price and upkeep.', category: 'Assets' },
  { id: 'financial_invest', title: '📈 Invest some money', description: 'Put spare funds into a risky investment. You can lose money.', category: 'Finance' },
  { id: 'travel', title: '🚌 Travel somewhere', description: 'Take a trip, meet people or explore another city.', category: 'Travel' },
  { id: 'social_post', title: '📱 Post on social media', description: 'Share your work or life update. Reactions are unpredictable.', category: 'Social' },
]

function choicesForWeek(_week: number): WeeklyChoice[] {
  // Every life area remains available each week. The player chooses which
  // part of life to focus on from its own sub-page.
  return choices
}

export function createNewLife(setup: CharacterSetup, now = Date.now()): GameState {
  const stats: LifeStats = { health: 78, energy: 75, mood: 65, fitness: 55, stress: 35, reputation: 3, education: 38, music: 8, football: 8, acting: 0, social: 18 }
  const personality: PersonalityTraits = { confidence: 42, discipline: 48, intelligence: 52, creativity: 55, socialSkills: 42, patience: 45, ambition: 68, kindness: 55, riskTaking: 40, responsibility: 48 }
  // The town exists before the player arrives. Nobody starts as a romantic partner.
  const relationships = [
    { id:id(), name:'Bernard (Young Latel)', role:'Friend · aspiring rapper', closeness:68, trust:64, status:'Close friend', notes:'An ambitious local rapper with his own plans, contacts and problems.', memories:['You have known each other for a while.'] ,occupation:'Independent rapper',location:setup.city,personality:'ambitious, funny, sometimes competitive',mood:'Focused',relationshipStage:'Friend'},
    { id:id(), name:'Deborah', role:'Classmate', closeness:18, trust:20, status:'Someone from college', notes:'You recognise each other from campus. You have not built a close connection yet.', memories:['You have crossed paths around campus.'],occupation:'EET student',location:'Kabwe Institute of Technology',personality:'thoughtful, independent, sometimes reserved',mood:'Neutral',relationshipStage:'Acquaintance'},
    { id:id(), name:'Chanda Mwila', role:'Classmate', closeness:24, trust:22, status:'Course mate', notes:'Often busy with assignments and family responsibilities.', memories:[],occupation:'EET student',location:'Kabwe Institute of Technology',personality:'practical, direct, hardworking',mood:'Busy',relationshipStage:'Acquaintance'},
    { id:id(), name:'Moses Phiri', role:'Classmate', closeness:20, trust:18, status:'Course mate', notes:'Likes football and jokes around, but takes exams seriously.', memories:[],occupation:'Engineering student',location:'Kabwe Institute of Technology',personality:'outgoing, playful, competitive',mood:'Cheerful',relationshipStage:'Acquaintance'},
    { id:id(), name:'Ruth Banda', role:'Classmate', closeness:16, trust:18, status:'Course mate', notes:'Quiet in class and interested in building a career.', memories:[],occupation:'Student',location:'Kabwe Institute of Technology',personality:'observant, patient, ambitious',mood:'Neutral',relationshipStage:'Acquaintance'},
    { id:id(), name:'Kelvin Zulu', role:'Neighbour', closeness:22, trust:20, status:'Familiar face', notes:'Knows people around the neighbourhood and hears about local work.', memories:[],occupation:'Shop assistant',location:setup.city,personality:'sociable, street-smart, opportunistic',mood:'Relaxed',relationshipStage:'Acquaintance'},
    { id:id(), name:'Tasha Lungu', role:'Local creative', closeness:12, trust:15, status:'Seen around town', notes:'Photographs events and knows several upcoming artists.', memories:[],occupation:'Photographer',location:setup.city,personality:'creative, curious, outspoken',mood:'Inspired',relationshipStage:'Stranger'},
    { id:id(), name:'Zed Plug', role:'Upcoming artist', closeness:14, trust:12, status:'Music scene contact', notes:'Trying to build a name in the local music scene. Competition and collaboration are both possible.', memories:[],occupation:'Rapper',location:setup.city,personality:'confident, competitive, restless',mood:'Focused',relationshipStage:'Stranger'},
    { id:id(), name:'Mwaka Tembo', role:'Producer', closeness:10, trust:10, status:'Industry contact', notes:'Produces music from a small home studio and is selective about clients.', memories:[],occupation:'Music producer',location:setup.city,personality:'quiet, business-minded, perfectionist',mood:'Busy',relationshipStage:'Stranger'},
    { id:id(), name:'Coach Bwalya', role:'Football coach', closeness:8, trust:10, status:'Local sports contact', notes:'Runs community training sessions and expects discipline.', memories:[],occupation:'Football coach',location:setup.city,personality:'disciplined, demanding, fair',mood:'Focused',relationshipStage:'Stranger'},
    { id:id(), name:'Mr. Chileshe', role:'Lecturer', closeness:12, trust:15, status:'College lecturer', notes:'Notices attendance and effort more than big promises.', memories:[],occupation:'Lecturer',location:'Kabwe Institute of Technology',personality:'strict, fair, observant',mood:'Busy',relationshipStage:'Acquaintance'},
    { id:id(), name:'Leya Musonda', role:'Neighbour', closeness:10, trust:12, status:'Familiar face', notes:'Balances work and caring for younger relatives.', memories:[],occupation:'Salon apprentice',location:setup.city,personality:'warm, cautious, humorous',mood:'Neutral',relationshipStage:'Stranger'},
    { id:id(), name:'Patrick Sakala', role:'Local footballer', closeness:15, trust:14, status:'Seen at the pitch', notes:'Wants a chance at a better club and trains most evenings.', memories:[],occupation:'Amateur footballer',location:setup.city,personality:'competitive, loyal, impatient',mood:'Determined',relationshipStage:'Stranger'},
    { id:id(), name:'Grace Phiri', role:'Community organiser', closeness:8, trust:12, status:'Community contact', notes:'Helps organise events and sometimes connects people to opportunities.', memories:[],occupation:'Community volunteer',location:setup.city,personality:'helpful, organised, firm',mood:'Busy',relationshipStage:'Stranger'},
    { id:id(), name:'Andrew Kunda', role:'Part-time worker', closeness:12, trust:12, status:'Neighbourhood contact', notes:'Looks for side jobs and knows how difficult money can get.', memories:[],occupation:'Casual worker',location:setup.city,personality:'funny, anxious, resourceful',mood:'Tired',relationshipStage:'Stranger'},
    { id:id(), name:'Natasha Phiri', role:'Student', closeness:10, trust:12, status:'Campus acquaintance', notes:'Enjoys social events and is building her own circle.', memories:[],occupation:'Student',location:'Kabwe Institute of Technology',personality:'social, expressive, impulsive',mood:'Cheerful',relationshipStage:'Stranger'},
  ]
  const extraFirst=['Aiden','Blessing','Chisomo','Doreen','Emmanuel','Faith','Gift','Harrison','Ireen','Joseph','Kondwani','Loveness','Mwila','Nchimunya','Oliver','Precious','Queen','Ronald','Sampa','Thandiwe','Umuti','Violet','Wesley','Xavier','Yamikani','Zanele','Benson','Choolwe','Dalitso','Esther'];
  const extraLast=['Banda','Phiri','Zulu','Mwansa','Chibwe','Mumba','Tembo','Sakala','Lungu','Chileshe','Mulenga','Nkole','Mwewa','Kunda','Bwalya'];
  const occupations=['Student','Shop assistant','Mechanic apprentice','Nurse','Teacher','Footballer','Rapper','Music producer','Photographer','Entrepreneur','Security guard','Hair stylist','Delivery rider','Office assistant','Journalist'];
  const ambitions=['finish college','start a business','become a recognised artist','support their family','earn a football contract','move to Lusaka','build a stable career','find love','save for a vehicle','become financially independent'];
  const personalities=['quiet and observant','outgoing and funny','ambitious but impatient','kind but guarded','competitive and proud','creative and curious','reliable and practical','charming but unreliable','shy until comfortable','confident and outspoken'];
  const activities=['attend classes','work a shift','practise their craft','meet a friend','handle family responsibilities','rest at home','look for opportunities','train or exercise'];
  const generatedPeople=[];
  for(let n=0;n<60;n++){
    const first=extraFirst[n%extraFirst.length],last=extraLast[(n*7+Math.floor(n/extraFirst.length))%extraLast.length];
    const name=first+' '+last;
    if(relationships.some(p=>p.name===name))continue;
    const occupation=occupations[(n*3)%occupations.length];
    generatedPeople.push({id:id(),name,role:occupation,closeness:3+(n%12),trust:5+(n%10),status:'Not yet acquainted',notes:'A resident of the wider town with their own routine and personal goals.',memories:[],occupation,location:n%4===0?'Kabwe Institute of Technology':setup.city,personality:personalities[(n*7)%personalities.length],mood:['Neutral','Busy','Hopeful','Tired','Cheerful'][n%5],relationshipStage:'Stranger',ambition:ambitions[(n*3)%ambitions.length],schedule:[activities[n%activities.length],activities[(n+2)%activities.length],activities[(n+5)%activities.length]],currentActivity:activities[n%activities.length],stressLevel:15+(n*11)%70,moneyPressure:(n*13)%80,socialStanding:10+(n*9)%70,partnerId:null});
  }
  relationships.push(...generatedPeople);
  const event: LifeEvent = { id: id(), week: 1, year: 2027, category: 'Life', title: 'An ordinary beginning', description: `A new week begins in ${setup.city}. You are an EET student with limited money, an independent music identity and no guaranteed career path. The future is open, but opportunities will have to be earned.`, impact: 'No automatic job, admission, contract, fame or wealth.' }
  return {
    id: id(), character: setup, stats, personality,
    finances: { cash: Math.min(setup.startingMoney, 120), bank: Math.max(0, setup.startingMoney - 120), incomeThisWeek: 0, expensesThisWeek: 0, debt: 0, savings: 0, investments: 0, assets: ['Personal phone', 'Everyday clothing'] },
    relationships,
    npcConnections: relationships.slice(0,15).flatMap((person,index)=>index===0?[]:[{from:person.id,to:relationships[(index*7+3)%relationships.length].id,type:index%3===0?'Friend':index%3===1?'Colleague':'Acquaintance',strength:20+(index*9)%65,history:[]}]),
    education: { institution: setup.educationStatus === 'eet_student' ? 'Kabwe Institute of Technology' : 'Not currently enrolled', programme: setup.educationStatus === 'eet_student' ? 'Electrical Engineering Technology (EET)' : 'Undecided', status: setup.educationStatus === 'eet_student' ? 'studying' : 'not_enrolled', attendance: 72, gradeAverage: 55, assignments: 0, examReadiness: 35, stress: 35 },
    careers: [
      { field: 'music', level: 'Independent beginner', active: false, experience: 0, income: 0, reputation: 2 },
      { field: 'football', level: 'Amateur / recreational', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'acting', level: 'No professional experience', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'engineering', level: setup.educationStatus === 'eet_student' ? 'Student' : 'Not started', active: setup.educationStatus === 'eet_student', experience: 0, income: 0, reputation: 0 },
      { field: 'employment', level: 'Not employed', active: false, experience: 0, income: 0, reputation: 0 },
      { field: 'business', level: 'No business', active: false, experience: 0, income: 0, reputation: 0 },
    ],
    musicIndustry: { studioSkill: 4, catalogue: [], demos: [], label: 'Independent', dealOffer: '', rival: '', industryReputation: 2, lastReleaseWeek: 0, disputes: [] },
    footballCareer: { club: '', division: 'Unattached', position: 'Forward / flexible', contractWeeks: 0, wage: 0, trialInvites: [], transferOffers: [], transferHistory: [], matches: 0, goals: 0, assists: 0, injuries: 0, fitnessStatus: 'Fit', agent: '' },
    actingCareer: { credits: [], auditions: 0, roles: 0, classes: 0, agent: '', currentProduction: '', totalEarnings: 0, reviews: [] },
    businesses: [], properties: [], vehicles: [], travelHistory: [], socialPosts: [], npcMemoryLog: [], phoneMessages: [], phoneCalls: [], worldSocialPosts: [],
    followers: 720, week: 1, year: 2027, ageWeeks: 0, actionsThisWeek: 0, weeklyChoices: choicesForWeek(1),
    events: [event], pendingScenario: null, achievements: ['Started EET studies', 'Released independent music'], createdAt: now, updatedAt: now,
  }
}

function addEvent(state: GameState, category: string, title: string, description: string, impact: string): LifeEvent {
  return { id: id(), week: state.week, year: state.year, category, title, description, impact }
}

function changeTrait(traits: PersonalityTraits, key: keyof PersonalityTraits, amount: number) {
  traits[key] = clamp(traits[key] + amount)
}


function applyCrossSystemConsequences(state: GameState, action: LifeAction, random: () => number): string[] {
  const notes: string[] = []
  const deborah = state.relationships.find(person => person.name === 'Deborah' && person.relationshipStage === 'Dating')
  const careerFocused = ['music_practice','music_record','music_release','music_network','music_deal','football_training','football_trial','football_match','acting_practice','acting_audition','acting_role','casual_work','business_manage'].includes(action)

  // Education is a real commitment: choosing other priorities can mean missed classes.
  if (state.education.status === 'studying' && action !== 'study') {
    state.education.attendance = clamp(state.education.attendance - 1)
    if (state.education.attendance < 60) {
      state.education.gradeAverage = clamp(state.education.gradeAverage - 1)
      state.education.examReadiness = clamp(state.education.examReadiness - 1)
      notes.push('Missed study time is beginning to affect attendance and academic progress.')
    } else {
      notes.push('You missed a study opportunity this week; repeated absences can begin to affect your grades.')
    }
  } else if (action === 'study' && state.education.attendance >= 75) {
    state.education.gradeAverage = clamp(state.education.gradeAverage + 1)
    notes.push('Consistent attendance is helping your academic performance.')
  }

  // Career ambition competes with relationship time; stress makes communication harder.
  if (deborah && action !== 'spend_time_deborah' && careerFocused && random() < 0.55) {
    deborah.closeness = clamp(deborah.closeness - 1)
    if (state.stats.stress >= 55) deborah.trust = clamp(deborah.trust - 1)
    notes.push('Your busy schedule left less time for Deborah. She may notice repeated absence.')
  }
  if (deborah && action === 'spend_time_deborah' && state.stats.stress > 70) {
    deborah.closeness = clamp(deborah.closeness - 1)
    notes.push('High stress made it difficult to be fully present during the time together.')
  }

  // Each career draws on the same health, confidence, discipline and social capital.
  if (action === 'music_practice' || action === 'music_record' || action === 'music_release') {
    if (state.stats.stress > 70) state.stats.music = clamp(state.stats.music - 1)
    if (state.personality.creativity >= 60 && state.stats.acting >= 10) state.stats.music = clamp(state.stats.music + 1)
  }
  if (action === 'acting_practice' || action === 'acting_audition') {
    if (state.stats.education >= 45) state.stats.acting = clamp(state.stats.acting + 1)
    if (state.stats.social < 20) state.personality.confidence = clamp(state.personality.confidence - 1)
  }
  if (action === 'football_training' || action === 'football_match') {
    if (state.stats.health < 40 || state.stats.energy < 20) {
      state.stats.fitness = clamp(state.stats.fitness - 2)
      notes.push('Poor recovery and health are limiting your football development.')
    }
  }

  if (action === 'rest' && state.footballCareer.fitnessStatus !== 'Fit') {
    state.stats.health = clamp(state.stats.health + 5)
    state.stats.fitness = clamp(state.stats.fitness + 2)
    state.footballCareer.fitnessStatus = 'Fit'
    notes.push('Rest helped you recover from your football injury.')
  }

  // Financial insecurity affects wellbeing and the ability to pursue opportunities.
  const available = state.finances.cash + state.finances.bank
  if (available < 100) {
    state.stats.stress = clamp(state.stats.stress + 3)
    state.stats.mood = clamp(state.stats.mood - 2)
    notes.push('Low available money is increasing pressure and limiting your options.')
  }
  if (state.finances.debt > 0) state.stats.stress = clamp(state.stats.stress + Math.min(3, Math.ceil(state.finances.debt / 2500)))
  if (state.stats.stress > 85) {
    state.stats.energy = clamp(state.stats.energy - 2)
    state.stats.mood = clamp(state.stats.mood - 2)
  }
  return notes
}

export function performWeeklyAction(state: GameState, action: LifeAction, random = Math.random, customText = ''): GameState {
  if (state.actionsThisWeek >= 3) return state
  const next = structuredClone(state)
  next.actionsThisWeek += 1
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
    case 'music_record': {
      const cost = 180
      if (next.finances.cash + next.finances.bank < cost) {
        event = addEvent(next, 'Music', 'Studio time is out of reach', 'You contacted a studio but could not afford the session. You will need to save, negotiate a cheaper rate or find a collaborator.', 'No recording made. Money unchanged.')
      } else {
        const fromCash = Math.min(next.finances.cash, cost); next.finances.cash -= fromCash; next.finances.bank -= cost - fromCash
        next.stats.music = clamp(next.stats.music + 1); next.musicIndustry.studioSkill = clamp(next.musicIndustry.studioSkill + 2)
        const demo = `Demo W${next.week}-${next.year}`; next.musicIndustry.demos.push(demo)
        event = addEvent(next, 'Music', 'A demo has been recorded', 'You paid for a basic studio session. The recording still needs mixing and promotion before it is ready for release.', `Studio cost -K${cost}. Demo saved: ${demo}.`)
      }
      break
    }
    case 'music_release': {
      if (next.musicIndustry.demos.length === 0) {
        event = addEvent(next, 'Music', 'Nothing ready to release', 'You do not have a recorded demo in your catalogue yet. A release needs a finished recording.', 'No release or royalties.')
      } else {
        const releaseType = next.musicIndustry.demos.length >= 8 ? 'album' : next.musicIndustry.demos.length >= 5 ? 'mixtape' : next.musicIndustry.demos.length >= 3 ? 'EP' : 'single'
        const requiredTracks = releaseType === 'album' ? 8 : releaseType === 'mixtape' ? 5 : releaseType === 'EP' ? 3 : 1
        const includedDemos = next.musicIndustry.demos.splice(0, requiredTracks)
        const demo = releaseType === 'single' ? includedDemos[0] : `${releaseType} · ${next.year} Week ${next.week}`
        const promotionBudget = next.finances.cash >= 100 ? 1.12 : 0.9
        const creativeReach = 1 + next.stats.acting / 500 + next.stats.social / 700 + next.personality.creativity / 900
        const streams = Math.max(0, Math.round((20 + next.followers * (0.08 + random() * 0.2) + next.stats.music * 3) * Math.sqrt(requiredTracks) * promotionBudget * creativeReach))
        const release = { title: demo, type: releaseType as 'single' | 'EP' | 'mixtape' | 'album', week: next.week, year: next.year, streams, royaltyRate: next.musicIndustry.label === 'Independent' ? 0.0007 : 0.00035, totalRoyalties: 0 }
        next.musicIndustry.catalogue.unshift(release); next.musicIndustry.lastReleaseWeek = next.week
        next.worldSocialPosts.unshift({id:id(),author:'Kabwe Music Hub',handle:'@kabwe_music',platform:'Instagram',text:`New release watch: ${next.character.stageName||next.character.name} just dropped “${demo}”. Have you heard it yet?`,week:next.week,year:next.year,likes:Math.max(2,Math.floor(streams/8)),comments:Math.max(0,Math.floor(streams/80)),topic:'Music'});
        next.worldSocialPosts=next.worldSocialPosts.slice(0,100)
        const earned = Math.floor(streams * release.royaltyRate)
        release.totalRoyalties += earned; next.finances.cash += earned; next.finances.incomeThisWeek += earned
        if (random() < 0.12) { next.musicIndustry.rival = 'A local independent rapper'; next.events.unshift(addEvent(next, 'Music industry', 'A local rival takes notice', 'Another upcoming artist has started competing for the same small performance slots and online attention.', 'Industry competition increased.')) }
        event = addEvent(next, 'Music', 'Independent single released', `You released ${demo}. It reached ${streams} estimated streams. A small release is not a breakthrough, and audience growth takes time.`, `Estimated royalties K${earned}. Catalogue now has ${next.musicIndustry.catalogue.length} release(s).`)
      }
      break
    }
    case 'music_network': {
      const success = random() < (next.stats.social + next.stats.music) / 250
      if (success) {
        next.musicIndustry.industryReputation = clamp(next.musicIndustry.industryReputation + 2)
        if (next.musicIndustry.catalogue.length > 0 && !next.musicIndustry.dealOffer && random() < 0.18) next.musicIndustry.dealOffer = 'Copperbelt Independent Music (fictional local imprint)'
        event = addEvent(next, 'Music', 'A producer connection', 'A local producer exchanged contacts and asked to hear your demos. This is a lead, not a promise of a hit. Other upcoming artists are competing for the same studio time and show slots.', next.musicIndustry.dealOffer ? 'Industry reputation +2. An informal label offer has appeared; review terms carefully.' : 'Industry reputation +2.')
      } else event = addEvent(next, 'Music', 'A quiet networking attempt', 'You met people but no useful collaboration came from it this time.', 'No career change.')
      break
    }
    case 'music_deal': {
      if (!next.musicIndustry.dealOffer) {
        event = addEvent(next, 'Music', 'No formal deal on the table', 'You have not built enough industry leverage to attract a credible record deal. Keep developing your catalogue and audience.', 'No contract signed.')
      } else if (random() < 0.45) {
        next.musicIndustry.label = next.musicIndustry.dealOffer; next.musicIndustry.dealOffer = ''
        event = addEvent(next, 'Music', 'A recording agreement signed', `You accepted an agreement with ${next.musicIndustry.label}. The contract may include obligations and a share of future income.`, 'Label status changed. Read every future clause carefully.')
      } else event = addEvent(next, 'Music', 'You rejected the terms', 'You decided the proposed terms were not worth accepting. The opportunity may not return.', 'Remain independent.')
      break
    }
    case 'football_trial': {
      const chance = Math.max(0.02, Math.min(0.62, 0.04 + next.stats.football / 210 + next.stats.fitness / 300 + next.stats.health / 900 + next.education.gradeAverage / 1200 + next.personality.discipline / 900 - next.stats.stress / 650 - (next.finances.cash + next.finances.bank < 80 ? 0.08 : 0)))
      const passed = random() < chance
      if (passed) {
        const club = ['Kabwe local side', 'Central Province development team', 'Community football club'][Math.floor(random() * 3)]
        next.footballCareer.trialInvites.push(club); next.footballCareer.club = club; next.footballCareer.division = 'Local amateur'; next.footballCareer.contractWeeks = 4
        next.careers.find(x => x.field === 'football')!.active = true
        event = addEvent(next, 'Football', 'A local club offers a trial place', `Your performance earned a short opportunity with ${club}. You still need to prove you can compete consistently.`, 'Short trial place; no professional wage guaranteed.')
      } else event = addEvent(next, 'Football', 'Trial rejection', 'The coaches thanked you but did not select you. Your current level was not enough for their needs. Ask for feedback and keep training.', 'No club place. Confidence may be tested.')
      break
    }
    case 'football_match': {
      if (!next.footballCareer.club) event = addEvent(next, 'Football', 'No team fixture available', 'You are not registered with a team yet. Find a local side or earn a trial before expecting organised matches.', 'No match played.')
      else {
        next.footballCareer.matches += 1
        if (next.footballCareer.wage > 0) { next.finances.cash += next.footballCareer.wage; next.finances.incomeThisWeek += next.footballCareer.wage }
        const score = next.stats.football + next.stats.fitness + random() * 30
        const goals = score > 125 && random() < 0.35 ? 1 : 0
        const assists = score > 115 && random() < 0.25 ? 1 : 0
        next.footballCareer.goals += goals; next.footballCareer.assists += assists
        if (next.footballCareer.matches >= 2 && next.footballCareer.transferOffers.length === 0 && random() < 0.14) next.footballCareer.transferOffers.push('Neighbouring district amateur club')
        const injury = random() < 0.045
        if (injury) { next.footballCareer.injuries += 1; next.footballCareer.fitnessStatus = 'Recovering from a knock'; next.stats.health = clamp(next.stats.health - 4) }
        event = addEvent(next, 'Football', injury ? 'A match injury' : 'Local match report', `You played for ${next.footballCareer.club}. ${goals ? 'You scored.' : 'You did not score.'} ${assists ? 'You created a goal.' : ''} ${injury ? 'A knock forced you off and needs rest.' : 'The coach will judge your overall contribution.'}`, `Matches ${next.footballCareer.matches}; goals ${next.footballCareer.goals}; assists ${next.footballCareer.assists}.`)
      }
      break
    }
    case 'football_contract': {
      if (!next.footballCareer.club || next.footballCareer.contractWeeks <= 0) event = addEvent(next, 'Football', 'No contract to negotiate', 'You need a club to show interest before a contract discussion makes sense.', 'No contract signed.')
      else { next.footballCareer.contractWeeks = 26; next.footballCareer.wage = Math.max(0, Math.round(100 + next.stats.football * 2)); event = addEvent(next, 'Football', 'A modest amateur agreement', `You agreed to a short local arrangement with ${next.footballCareer.club}. It is not a professional contract.`, `Potential match wage K${next.footballCareer.wage}; subject to selection.`) }
      break
    }
    case 'football_transfer': {
      if (next.footballCareer.transferOffers.length === 0) event = addEvent(next, 'Football', 'No transfer approach yet', 'No other club has made a serious approach. Keep performing and building your reputation.', 'No transfer made.')
      else {
        const newClub = next.footballCareer.transferOffers.shift()!
        const oldClub = next.footballCareer.club
        next.footballCareer.club = newClub
        next.footballCareer.transferHistory.unshift(`${oldClub} → ${newClub}`)
        next.footballCareer.division = 'Local amateur'
        next.footballCareer.contractWeeks = 8
        event = addEvent(next, 'Football', 'A move to another club', `You accepted a move from ${oldClub} to ${newClub}. A new environment means you must earn the coach's trust again.`, 'Club changed; selection is not guaranteed.')
      }
      break
    }
    case 'acting_audition': {
      next.actingCareer.auditions += 1
      const success = random() < Math.max(0.02, Math.min(0.48, 0.025 + next.stats.acting / 250 + next.personality.confidence / 340 + next.stats.social / 900 + next.stats.education / 1200 - next.stats.stress / 700 - (next.finances.cash + next.finances.bank < 60 ? 0.04 : 0)))
      if (success) { const role = ['background performer', 'small speaking role', 'local advert role'][Math.floor(random() * 3)]; next.actingCareer.credits.push(role); next.actingCareer.roles += 1; next.actingCareer.currentProduction = role }
      event = addEvent(next, 'Acting', success ? 'A small acting role secured' : 'Audition rejection', success ? `You were offered a ${next.actingCareer.currentProduction}. The pay and exposure are modest, but it becomes your first credit.` : 'The casting team chose someone else. Rejection is normal, and feedback may be limited.', success ? 'First screen credit added.' : 'No role or payment.')
      break
    }
    case 'acting_role': {
      if (!next.actingCareer.currentProduction) event = addEvent(next, 'Acting', 'No production booked', 'You do not currently have a role to work on. Look for auditions and build your skills.', 'No acting income.')
      else { const pay = Math.round(100 + random() * 350); next.actingCareer.totalEarnings += pay; next.finances.cash += pay; next.finances.incomeThisWeek += pay; next.actingCareer.currentProduction = ''; event = addEvent(next, 'Acting', 'Production work completed', 'You completed a small production commitment. Payment was modest and future work is not guaranteed.', `Acting earnings +K${pay}.`) }
      break
    }
    case 'business_start': {
      const cost = 500
      if (next.finances.cash + next.finances.bank < cost) event = addEvent(next, 'Business', 'Insufficient start-up capital', 'You researched a small phone-accessories or food-resale venture, but K500 is not available for stock and basic setup.', 'No business opened.')
      else { const fromCash = Math.min(next.finances.cash, cost); next.finances.cash -= fromCash; next.finances.bank -= cost-fromCash; const name = ['Small accessories stall','Weekend food resale','Digital services side hustle'][Math.floor(random()*3)]; next.businesses.push({name,type:'Micro business',weeklyRevenue:0,weeklyCosts:35,reputation:5,owned:true}); event = addEvent(next,'Business','A small venture begins',`You invested K${cost} to start ${name}. Customers are not guaranteed and operating costs continue.`,'Start-up capital -K500.') }
      break
    }
    case 'business_manage': {
      const business = next.businesses.find(b=>b.owned)
      if (!business) event = addEvent(next,'Business','No business to manage','You do not own a business yet. Research and save before starting one.','No business income.')
      else { const revenue = Math.round(random()*160); business.weeklyRevenue=revenue; const profit=revenue-business.weeklyCosts; next.finances.cash += profit; next.finances.incomeThisWeek += Math.max(0,profit); next.finances.expensesThisWeek += business.weeklyCosts; event=addEvent(next,'Business','Weekly business trading',`${business.name} generated K${revenue} revenue against K${business.weeklyCosts} running costs.`,`Net result K${profit}.`) }
      break
    }
    case 'property_invest': {
      const cost=12000
      if(next.finances.cash+next.finances.bank<cost) event=addEvent(next,'Property','Property is beyond reach','A modest property purchase requires far more capital than you currently have. Avoid borrowing recklessly.','No property purchased.')
      else { const fromCash=Math.min(next.finances.cash,cost);next.finances.cash-=fromCash;next.finances.bank-=cost-fromCash;next.properties.push({name:'Starter plot / small property',type:'Residential plot',value:cost,weeklyRent:0,owned:true});next.finances.assets.push('Starter property');event=addEvent(next,'Property','Property asset purchased','You bought a modest property asset. It ties up capital and may need future maintenance.','Cash and bank reduced by K12,000.') }
      break
    }
    case 'vehicle_buy': {
      const cost=18000
      if(next.finances.cash+next.finances.bank<cost) event=addEvent(next,'Transport','Vehicle purchase not affordable','A used vehicle and its transfer costs are beyond your current available funds. A vehicle also has fuel, repairs and insurance costs.','No vehicle purchased.')
      else {const fromCash=Math.min(next.finances.cash,cost);next.finances.cash-=fromCash;next.finances.bank-=cost-fromCash;next.vehicles.push({name:'Used compact car',value:cost,weeklyRunningCost:180,owned:true});next.finances.assets.push('Used compact car');event=addEvent(next,'Transport','A used vehicle purchased','You bought a used car. Running costs will be charged each week.','Purchase cost K18,000.') }
      break
    }
    case 'financial_invest': {
      const amount = Math.min(1000, next.finances.cash + next.finances.bank)
      if (amount < 100) event = addEvent(next, 'Finance', 'Not enough spare capital', 'You need at least K100 available before making even a small speculative investment. Do not invest money needed for food or rent.', 'No investment made.')
      else {
        const fromCash = Math.min(next.finances.cash, amount); next.finances.cash -= fromCash; next.finances.bank -= amount - fromCash
        next.finances.investments += amount
        const result = random() < 0.48 ? -Math.round(amount * (0.05 + random() * 0.3)) : Math.round(amount * (0.02 + random() * 0.18))
        next.finances.investments = Math.max(0, next.finances.investments + result)
        event = addEvent(next, 'Finance', result >= 0 ? 'Investment value increased' : 'Investment loss', result >= 0 ? 'Your small investment gained value this week, but returns are uncertain and can reverse.' : 'Your investment fell in value. You have not lost everything, but the risk is real.', `Invested K${amount}; portfolio change ${result >= 0 ? '+' : ''}K${result}.`)
      }
      break
    }
    case 'travel': {
      const destinations=['Lusaka','Ndola','Kitwe','Livingstone','Chipata']
      const destination=destinations[Math.floor(random()*destinations.length)]
      const cost=180+Math.round(random()*180)
      if(next.finances.cash+next.finances.bank<cost) event=addEvent(next,'Travel','Trip postponed','You checked transport costs but cannot comfortably afford the trip this week.','No travel taken.')
      else {const fromCash=Math.min(next.finances.cash,cost);next.finances.cash-=fromCash;next.finances.bank-=cost-fromCash;next.travelHistory.unshift(destination);event=addEvent(next,'Travel',`A trip to ${destination}`,`You travelled from ${next.character.city} to ${destination}. It gave you a change of scene, but it used money that could have gone to other priorities.`,`Travel cost K${cost}.`)}
      break
    }
    case 'social_post': {
      const likes=Math.round(next.followers*(0.015+random()*0.06));const comments=Math.round(likes*(0.02+random()*0.06));const gained=random()<0.08?Math.round(1+random()*25):0
      next.followers+=gained;next.socialPosts.unshift({text:customText.trim()||`A life update from ${next.character.stageName||next.character.name}`,week:next.week,year:next.year,likes,comments,followersGained:gained})
      event=addEvent(next,'Social media','A post goes live',`Your post received ${likes} likes and ${comments} comments. ${gained? `You gained ${gained} followers.`:'It did not spread beyond your usual audience.'}`,'Online attention is not the same as income.')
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
      next.actingCareer.classes += 1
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
      const deborah = next.relationships.find(r => r.name === 'Deborah' && r.relationshipStage === 'Dating')
      if (!deborah) {
        event = addEvent(next, 'Relationships', 'A quiet week', 'You are not currently in a relationship. You chose to focus on your own routine this week.', 'No romantic relationship change.')
      } else {
        next.stats.energy = clamp(next.stats.energy - 5)
        const conversation = random() > Math.min(0.7, 0.25 + next.stats.stress / 250 + (next.finances.cash + next.finances.bank < 60 ? 0.1 : 0))
        deborah.closeness = clamp(deborah.closeness + (conversation ? 2 : -1))
        deborah.trust = clamp(deborah.trust + (conversation ? 1 : 0))
        event = addEvent(next, 'Relationships', conversation ? 'Time together' : 'A slightly distant conversation', conversation ? 'You made time to talk and listen. It was not a perfect week, but showing up matters.' : 'You tried to connect, but the conversation felt distracted. One week does not define a relationship.', conversation ? 'Deborah closeness +2. Trust +1.' : 'Closeness -1. More communication may be needed.')
      }
      changeTrait(next.personality, 'kindness', 1)
      if (deborah) { deborah.memories.unshift(`Week ${next.week}: you spent time together.`); next.npcMemoryLog.unshift(`Deborah remembers how you showed up in week ${next.week}.`) }
      break
    }
    case 'meet_people': {
      next.stats.energy = clamp(next.stats.energy - 8)
      next.stats.social = clamp(next.stats.social + 2)
      next.npcMemoryLog.unshift(`Week ${next.week}: you made an effort to meet new people.`)
      changeTrait(next.personality, 'socialSkills', 1)
      const opportunity = random() < (hard ? 0.08 : 0.16)
      event = addEvent(next, 'Social', opportunity ? 'A promising new contact' : 'New conversations', opportunity ? 'Someone you met mentioned a possible opening. You will need to follow up and prove yourself.' : 'You spoke to new people. Most conversations remain just conversations, but social confidence takes practice.', opportunity ? 'A lead was added to your story. Nothing is guaranteed.' : 'Social skill +2.')
      break
    }
    case 'family_time': {
      next.stats.energy = clamp(next.stats.energy - 4)
      next.stats.mood = clamp(next.stats.mood + 2)
      changeTrait(next.personality, 'kindness', 1)
      next.npcMemoryLog.unshift(`Week ${next.week}: you checked in with family.`)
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
  const crossEffects = applyCrossSystemConsequences(next, action, random)
  if (crossEffects.length) next.events.unshift(addEvent(next, 'Life consequences', 'Different parts of life are colliding', crossEffects.join(' '), 'These effects carry into future weeks.'))
  if (action === 'spend_time_deborah') {
    const deborah = next.relationships.find(r => r.name === 'Deborah')
    if (deborah) { deborah.memories.unshift(`Week ${next.week}: you made time for her.`); next.npcMemoryLog.unshift(`Deborah remembers the conversation in week ${next.week}.`) }
  }
  next.events.unshift(event)
  next.updatedAt = Date.now()
  return next
}

function simulateIndependentLives(state: GameState, random: () => number): LifeEvent[] {
  const events: LifeEvent[] = []
  const deborah = state.relationships.find(person => person.name === 'Deborah' && person.relationshipStage === 'Dating')
  const bernard = state.relationships.find(person => person.name.startsWith('Bernard'))
  const lastPlayerFocus = state.events.find(event => ['Music','Football','Acting','Education','Relationships','Family','Work','Business'].includes(event.category))?.category

  // People continue living when the player is not interacting with them.
  if (deborah && random() < 0.32) {
    const neglected = lastPlayerFocus && lastPlayerFocus !== 'Relationships' && lastPlayerFocus !== 'Family'
    if (neglected && random() < 0.55) {
      deborah.closeness = clamp(deborah.closeness - 1)
      deborah.memories.unshift('You were both busy with your own week and barely had time to talk.')
      events.push(addEvent(state, 'People', 'A quiet week between you', 'Deborah had her own things going on this week. You exchanged fewer messages than usual, and the distance was noticeable.', 'Relationship drift: closeness -1.'))
    } else if (random() < 0.5) {
      deborah.memories.unshift('Deborah checked in and shared something about her week.')
      events.push(addEvent(state, 'People', 'A message from Deborah', 'Deborah reached out on her own. She told you a little about what had been happening in her week. The conversation felt natural, not like a task.', 'She initiated contact.'))
    } else {
      events.push(addEvent(state, 'People', 'Deborah had a busy week', 'Deborah was occupied with her own plans and responsibilities. Not every week brings a big relationship moment.', 'Life continued outside your decisions.'))
    }
    deborah.memories = deborah.memories.slice(0, 30)
  }

  if (bernard && random() < 0.38) {
    const outcomes = [
      ['Bernard is working on his own sound', 'Bernard spent time writing and recording. He is trying to build his own identity as Young Latel, and his progress does not depend on your actions.', 'His music skill and ambition are developing independently.'],
      ['Bernard met another upcoming artist', 'Bernard made a new connection in the local music scene. He mentioned that there are other artists competing for studio time and attention.', 'The music scene moved on independently.'],
      ['Bernard has been quiet', 'Bernard had a demanding week and focused on personal matters. He did not have much time for music or socialising.', 'No direct change to your career.'],
    ]
    const outcome = outcomes[Math.floor(random() * outcomes.length)]
    if (outcome[0].includes('working')) bernard.memories.unshift('He spent the week developing his own music.')
    else if (outcome[0].includes('met')) bernard.memories.unshift('He connected with another upcoming artist.')
    events.push(addEvent(state, 'World', outcome[0], outcome[1], outcome[2]))
    bernard.memories = bernard.memories.slice(0, 30)
  }

  // A small town simulation: residents follow routines, pursue goals and affect one another.
  const residents=state.relationships.filter(person=>person.ambition||person.schedule);
  for(const person of residents){
    const routine=person.schedule??['work','socialise','rest'];
    person.currentActivity=routine[Math.floor(random()*routine.length)];
    if(person.currentActivity.includes('class')||person.occupation==='Student'){
      if(random()<0.55)person.memories.unshift('Attended classes and worked on their studies.');
    } else if(person.currentActivity.includes('work')||person.currentActivity.includes('shift')){
      if(random()<0.6){person.moneyPressure=clamp((person.moneyPressure??30)-3);person.memories.unshift('Completed a work shift and earned some income.');}
    } else if(person.currentActivity.includes('friend')||person.currentActivity.includes('meet')){
      person.socialStanding=clamp((person.socialStanding??20)+1);person.memories.unshift('Spent time with people in their circle.');
    }
    const stress=person.stressLevel??25;
    person.stressLevel=clamp(stress+(person.moneyPressure??0)>65?2:random()<0.5?-2:1);
    if(random()<0.12){const goals=['made progress towards their goal to '+(person.ambition??'build a better life'),'had a setback while trying to '+(person.ambition??'move forward'),'changed their plans after speaking with a friend'];person.memories.unshift(goals[Math.floor(random()*goals.length)]+'.');}
    person.memories=person.memories.slice(0,30);
  }
  const links=state.npcConnections??[];
  for(let n=0;n<Math.min(links.length,24);n++){
    const link=links[Math.floor(random()*links.length)];
    const a=state.relationships.find(p=>p.id===link.from),b=state.relationships.find(p=>p.id===link.to);
    if(!a||!b)continue;
    if(random()<0.16){
      const moments=['caught up after a busy week','disagreed about money and plans','shared news about a new opportunity','made plans to meet up','introduced each other to someone new','had a misunderstanding and needed space'];
      const moment=moments[Math.floor(random()*moments.length)];
      link.history.unshift('Week '+state.week+': '+a.name+' and '+b.name+' '+moment+'.');
      link.history=link.history.slice(0,20);
      if(moment.includes('disagreed')||moment.includes('misunderstanding'))link.strength=clamp(link.strength-2);
      else link.strength=clamp(link.strength+1);
      a.memories.unshift(b.name+' '+moment+'.');b.memories.unshift(a.name+' '+moment+'.');
      if(random()<0.035)events.push(addEvent(state,'World',a.name+' and '+b.name+' had a disagreement',a.name+' and '+b.name+' '+moment+'.','NPC relationships changed without your involvement.'));
    }
  }
  // NPCs have independent routines and may contact the player without being prompted.
  const availablePeople=state.relationships.filter(person=>person.relationshipStage!=='Stranger'||person.closeness>=10);
  if(availablePeople.length&&random()<0.38){
    const person=availablePeople[Math.floor(random()*availablePeople.length)];
    const moods=['Busy','Cheerful','Stressed','Excited','Quiet','Frustrated','Hopeful'];
    person.mood=moods[Math.floor(random()*moods.length)];
    const reasons=[
      ['Casual check-in',`Hey, how have you been? It has been a minute. I have had a lot going on.`],
      ['Invitation',`A few of us are linking up this week. You should come through if you are free.`],
      ['Opportunity',`I heard about something that might interest you. I thought I should tell you before it gets filled.`],
      ['Personal news',`I wanted to tell someone. Things have been a little complicated for me lately.`],
      ['Music and creativity',`There is a small event coming up. I think you should show your face.`],
      ['Misunderstanding',`I heard something you said and I am not sure I understood what you meant.`],
    ];
    const reason=reasons[Math.floor(random()*reasons.length)];
    if(person.relationshipStage==='Stranger'&&reason[0]==='Invitation')return events;
    const incoming:PhoneMessage={id:id(),from:person.name,to:state.character.name,text:reason[1],week:state.week,year:state.year,incoming:true,topic:reason[0]};
    state.phoneMessages.unshift(incoming);
    person.memories.unshift('They reached out to you about '+reason[0].toLowerCase()+'.');
    person.lastInteractionWeek=state.week;
    events.push(addEvent(state,'People',person.name+' sent you a message',reason[1],'An NPC initiated contact. Your reply may shape the relationship.'));
  }
  if(availablePeople.length&&random()<0.14){
    const person=availablePeople[Math.floor(random()*availablePeople.length)];
    const reasons=['Wanted to invite you somewhere','Has some news to share','Wants to discuss a misunderstanding','Has a possible opportunity','Just wants to catch up'];
    const reason=reasons[Math.floor(random()*reasons.length)];
    state.phoneCalls.unshift({id:id(),contact:person.name,reason,week:state.week,year:state.year,incoming:true,active:true,transcript:[{speaker:person.name,text:person.name+' is calling. '+reason+'.'}]});
    events.push(addEvent(state,'People','Incoming call from '+person.name,person.name+' is calling. '+reason+'.','You can answer or decline.'));
  }
  if(availablePeople.length&&random()<0.28){
    const person=availablePeople[Math.floor(random()*availablePeople.length)];
    const independentMoments=[
      'spent the week focused on their own responsibilities.',
      'met someone new through work or study.',
      'made plans with friends without involving you.',
      'had a difficult week and became less available.',
      'heard news about an opportunity in town.',
    ];
    const moment=independentMoments[Math.floor(random()*independentMoments.length)];
    person.memories.unshift(person.name+' '+moment);
    if(moment.includes('difficult')) person.mood='Stressed';
    if(moment.includes('opportunity')) person.mood='Hopeful';
    events.push(addEvent(state,'World',person.name+' had their own week',person.name+' '+moment,'The world keeps moving whether you take part or not.'));
  }
  // The wider world moves too: opportunities and competition can pass without the player.
  if (random() < 0.22) {
    const moments = [
      ['A local artist releases a new single', 'A Copperbelt artist dropped a new song and began promoting it online. The local music scene is active, and attention is limited.', 'Music industry activity; no automatic reward.'],
      ['A local club is holding open trials', 'A local football side announced open trials. Places are limited, and the opportunity may not remain available for long.', 'A football opportunity appeared in the world.'],
      ['A temporary job is circulating', 'A short-term work opportunity is being shared around town. It may be filled quickly and the conditions are not yet clear.', 'A possible work lead appeared.'],
      ['A familiar face is making progress', 'Someone in your wider circle shared good news about work or studies. Life is moving forward for people around you too.', 'World update; no direct stat change.'],
      ['A local event is being organised', 'People are organising a small community or entertainment event. Artists, vendors and friends are discussing whether to get involved.', 'A social opportunity may develop later.'],
    ]
    const moment = moments[Math.floor(random() * moments.length)]
    events.push(addEvent(state, 'World', moment[0], moment[1], moment[2]))
  }
  return events
}


const topicReplies: Record<string, string[]> = {
  'How are you?': ['I am okay, just been handling a lot lately. You?', 'Honestly, today has been long 😅 but I am good.', 'I am alright. What made you check on me?', 'Not bad. Just taking things one day at a time.', 'I have been meaning to talk to you actually.'],
  'Love & relationships': ['I think we should be honest with each other, even when it is uncomfortable.', 'You know I care about you. I just want us to understand each other.', 'That is something I have been thinking about too.', 'Can we talk properly when we both have time?', 'I do not want us to keep misunderstanding each other.'],
  'Music & dreams': ['Keep going. You have something different, but consistency matters.', 'I heard people talking about your new track. It is getting around.', 'The scene is competitive right now. Do not rush a deal.', 'You should link up with that producer I mentioned.', 'I have been working on something too. Let me send you a demo.'],
  'School & work': ['How are your classes going? You sounded stressed last time.', 'There is an opportunity going around. I will forward the details.', 'You cannot neglect school completely. Keep your options open.', 'I know it is a lot balancing everything. Just take it step by step.', 'Did you finish that assignment you were worried about?'],
  'Plans & hanging out': ['I might be free this weekend. Let me confirm.', 'That sounds good. Where were you thinking?', 'I have a few things to sort out first, but I will let you know.', 'We should do something simple. It has been a while.', 'Let us plan it properly instead of cancelling again.'],
  'Apology & serious talk': ['Thank you for saying that. I needed to hear it.', 'I appreciate the apology, but I also need to see things change.', 'I am not ready to talk about everything yet. Give me a little time.', 'I hear you. I do not want us to keep going in circles.', 'Can we speak calmly? I do not want another argument.'],
  'Random conversation': ['😂 You are funny. Anyway, what have you been up to?', 'That reminds me of something that happened today.', 'Wait, seriously? Tell me more.', 'I was just thinking about that the other day.', 'You always bring up the most random things.'],
}
const pickReply=(name:string,topic:string,text:string,week:number)=>{const bank=topicReplies[topic]??topicReplies['Random conversation'];const seed=[...name+topic+text+week].reduce((n,c)=>n+c.charCodeAt(0),0);const openers=['Hey,','Hmm,','Honestly,','😂','You know,'];const endings=['',' I hope that makes sense.',' Anyway, tell me what you think.',' I have been meaning to say that.'];return openers[seed%openers.length]+' '+bank[seed%bank.length]+endings[Math.floor(seed/7)%endings.length]}
export function sendPhoneMessage(state:GameState,contact:string,topic:string,text:string):GameState{
 const next=structuredClone(state);const clean=text.trim();if(!clean)return state;
 const outgoing:PhoneMessage={id:id(),from:next.character.name,to:contact,text:clean,week:next.week,year:next.year,incoming:false,topic};
 next.phoneMessages.unshift(outgoing);
 const person=next.relationships.find(p=>p.name===contact||p.name.startsWith(contact));
 const previous=next.phoneMessages.filter(m=>m.from===contact||m.to===contact).slice(0,8).map(m=>m.text).join(' ');
 const reply=pickReply(contact,topic,clean+' '+previous+' '+(person?.memories.slice(0,4).join(' ')??''),next.week+(next.phoneMessages.length*3));
 next.phoneMessages.unshift({id:id(),from:contact,to:next.character.name,text:reply,week:next.week,year:next.year,incoming:true,topic});
 if(person){person.lastInteractionWeek=next.week;person.mood=topic==='Apology & serious talk'?'Thoughtful':topic==='Love & relationships'?'Curious':person.mood;person.memories.unshift('You talked about '+topic+': '+clean.slice(0,100));person.memories=person.memories.slice(0,30);if(topic==='Love & relationships'||topic==='Apology & serious talk'){person.closeness=clamp(person.closeness+(clean.length>15?1:0));person.trust=clamp(person.trust+1)}
 if(/you never|leave me alone|you are fake|don't care|hate you/i.test(clean)){person.closeness=clamp(person.closeness-5);person.trust=clamp(person.trust-7);person.mood='Upset';person.memories.unshift('You sent a hurtful message. They have not forgotten it.')} else if(/sorry|my mistake|i appreciate|thank you/i.test(clean)){person.trust=clamp(person.trust+2);person.mood='Reassured'}}
 next.npcMemoryLog.unshift('Week '+next.week+': '+contact+' and '+next.character.name+' exchanged messages about '+topic+'.');
 return next
}
export function startPhoneCall(state:GameState,contact:string):GameState{
 const next=structuredClone(state);const person=next.relationships.find(p=>p.name===contact||p.name.startsWith(contact));const topic=person?.occupation?.toLowerCase().includes('rapper')?'music and plans':person?.role==='Classmate'?'college and life':'a catch-up';
 const call:PhoneCall={id:id(),contact,reason:topic,week:next.week,year:next.year,incoming:false,active:true,transcript:[{speaker:contact,text:contact+' is calling...'}]};next.phoneCalls.unshift(call);return next
}
export function finishPhoneCall(state:GameState,callId:string):GameState{
 const next=structuredClone(state);const call=next.phoneCalls.find(c=>c.id===callId);if(!call)return state;
 call.transcript.push({speaker:call.contact,text:'I wanted to check in. A lot has been happening in my life this week.'});
 call.transcript.push({speaker:next.character.name,text:'I hear you. Tell me what has been happening.'});
 call.transcript.push({speaker:call.contact,text:'Anyway, I should get going. Let us catch up again soon.'});
 call.active=false;const person=next.relationships.find(p=>p.name===call.contact||p.name.startsWith(call.contact));if(person){person.memories.unshift('Had a phone conversation during week '+next.week+'.');person.closeness=clamp(person.closeness+1)}return next
}
export function advanceWeek(state: GameState, random = Math.random): GameState {
  if (state.pendingScenario) return state
  const next = structuredClone(state)
  next.week += 1
  if (next.week > 52) { next.week = 1; next.year += 1 }
  next.ageWeeks += 1
  next.actionsThisWeek = 0
  next.stats.energy = clamp(next.stats.energy + 13)
  next.stats.mood = clamp(next.stats.mood + 1)
  next.stats.stress = clamp(next.stats.stress - 2)
  const previousFocus = state.events[0]?.category || ''
  const worldAuthors=[['Zed Plug','@zedplug','X'],['Kabwe Music Hub','@kabwe_music','Instagram'],['Mwaka Vibes','@mwakavibes','TikTok'],['Copperbelt Football','@copperbeltball','Facebook'],['Lelo Updates','@leloupdates','X']]
  const worldTopics=[['New music is dropping this weekend. Who is actually listening to local artists?','Music'],['People only notice you when something starts trending. Support upcoming talent early.','Music'],['Big local derby coming up. The whole town is talking about it.','Football'],['Some friendships change when people start chasing different dreams.','Relationships'],['Anyone know a reliable weekend gig around town?','Work'],['Kabwe creatives should organise more events. There is talent here.','Community'],['Not every quiet season means you are failing. Keep building.','Motivation']]
  if(random()<0.78){const author=worldAuthors[Math.floor(random()*worldAuthors.length)];const post=worldTopics[Math.floor(random()*worldTopics.length)];next.worldSocialPosts.unshift({id:id(),author:author[0],handle:author[1],platform:author[2],text:post[0],week:next.week,year:next.year,likes:Math.floor(8+random()*500),comments:Math.floor(random()*45),topic:post[1]});next.worldSocialPosts=next.worldSocialPosts.slice(0,100)}
  if(random()<0.13){const contacts=next.relationships.filter(p=>p.relationshipStage!=='Stranger'||p.closeness>=10);if(contacts.length){const caller=contacts[Math.floor(random()*contacts.length)];next.phoneCalls.unshift({id:id(),contact:caller.name,reason:'Wanted to check in',week:next.week,year:next.year,incoming:true,active:true,transcript:[{speaker:caller.name,text:caller.name+' is calling you. They wanted to talk about their week.'}]})}}
  // Ongoing commitments and career progression happen even when the player chooses another focus.
  if (next.footballCareer.contractWeeks > 0) {
    next.footballCareer.contractWeeks -= 1
    if (next.footballCareer.contractWeeks === 0) { next.footballCareer.wage = 0; next.events.unshift(addEvent(next, 'Football', 'Club agreement expired', 'Your short-term club arrangement has ended. You must earn another agreement to remain attached.', 'Contract expired; match wages stopped.')) }
  }
  if (next.footballCareer.fitnessStatus !== 'Fit' && previousFocus !== 'Football') {
    next.stats.health = clamp(next.stats.health + 2)
    if (next.stats.health >= 65) next.footballCareer.fitnessStatus = 'Fit'
  }
  if (next.finances.debt > 0) {
    const interest = Math.max(1, Math.floor(next.finances.debt * 0.01))
    next.finances.debt += interest
    next.stats.stress = clamp(next.stats.stress + 3)
    next.events.unshift(addEvent(next, 'Money', 'Debt carries a cost', `Outstanding debt increased by K${interest} through a simple weekly interest charge.`, `Debt +K${interest}.`))
  }
  for (const vehicle of next.vehicles) { if (vehicle.owned) { const cost = vehicle.weeklyRunningCost; const paid = Math.min(next.finances.cash, cost); next.finances.cash -= paid; next.finances.debt += cost - paid; next.finances.expensesThisWeek += cost } }
  for (const property of next.properties) { if (property.owned && property.weeklyRent > 0) { next.finances.cash += property.weeklyRent; next.finances.incomeThisWeek += property.weeklyRent } }
  for (const release of next.musicIndustry.catalogue) {
    const audienceMomentum = 1 + next.followers / 100000 + next.stats.music / 2500
    release.streams = Math.max(0, Math.round(release.streams * (0.94 + random() * 0.035) * audienceMomentum))
    const labelShare = next.musicIndustry.label === 'Independent' ? 1 : 0.5
    const royalties = Math.floor(release.streams * (0.0001 + random() * 0.0008) * labelShare)
    release.totalRoyalties += royalties; next.finances.cash += royalties; next.finances.incomeThisWeek += royalties
  }
  for (const business of next.businesses) if (business.owned && previousFocus !== 'Business') {
    const sales = Math.round(business.weeklyRevenue * (0.85 + random() * 0.3) + next.stats.social * 0.2)
    const net = sales - business.weeklyCosts
    next.finances.cash += net; next.finances.incomeThisWeek += Math.max(0, net); next.finances.expensesThisWeek += business.weeklyCosts
    business.weeklyRevenue = sales
  }
  const age = next.character.age + Math.floor(next.ageWeeks / 52)
  {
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
  }
  if (next.education.status === 'studying' && random() < 0.12) {
    const result = random() > 0.35
    next.education.gradeAverage = clamp(next.education.gradeAverage + (result ? 2 : -3))
    next.events.unshift(addEvent(next, 'Education', result ? 'A lecturer gives useful feedback' : 'An academic warning', result ? 'A lecturer noticed your effort and gave you advice on improving your work.' : 'A missed deadline or weak assessment has affected your academic standing. You need to respond before it gets worse.', result ? 'Grade average +2.' : 'Grade average -3.'))
  }
  if (random() < 0.045) {
    const moments = [
      ['A family birthday gathering', 'A relative celebrated a birthday. You were invited to join, and the gathering brought people together for a while.', 'Family connection opportunity.'],
      ['Good news from the family', 'A family member shared a positive personal milestone. It gave everyone something to celebrate.', 'A family milestone was recorded.'],
      ['A family disagreement', 'Two relatives disagreed about a personal matter. You were caught between people you care about.', 'Family tension may need patience.'],
      ['A neighbour wedding invitation', 'Someone in your wider circle invited you to a wedding. Attending could strengthen connections but may cost transport and a gift.', 'Social milestone; attendance is your choice.'],
    ]
    const moment = moments[Math.floor(random() * moments.length)]
    next.events.unshift(addEvent(next, 'Family & community', moment[0], moment[1], moment[2]))
    next.npcMemoryLog.unshift(`Week ${next.week}: people in your family and community shared a milestone or difficult moment.`)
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
  if (next.week === 1) {
    next.events.unshift(addEvent(next, 'Milestone', 'A new year begins', 'Another year of your life has started. Your choices and circumstances will keep shaping what happens next.', 'Year advanced; weekly simulation continues.'))
  }
  // Independent characters and the wider world take their own turns every week.
  const worldEvents = simulateIndependentLives(next, random)
  next.events.unshift(...worldEvents)
  next.pendingScenario = generateLifeScenario(next, random)
  if (next.pendingScenario) next.events.unshift(addEvent(next, 'Decision', next.pendingScenario.title, next.pendingScenario.description, 'A decision is waiting for you.'))
  next.events = next.events.slice(0, 100)
  next.npcMemoryLog = next.npcMemoryLog.slice(0, 100)
  next.updatedAt = Date.now()
  return next
}


function generateLifeScenario(state: GameState, random: () => number): LifeScenario | null {
  if (random() > 0.88) return null
  const deborah = state.relationships.some(person => person.name === 'Deborah')
  const bernard = state.relationships.some(person => person.name.startsWith('Bernard'))
  const options: LifeScenario[] = [
    ...(deborah ? [{
      id: 'deborah_conversation', source: 'Relationships', title: 'Deborah wants a serious conversation',
      description: 'Deborah says she has been thinking about the relationship. She wants to talk about time, trust and where things are heading. How do you respond?',
      choices: [
        { id: 'listen', label: 'Put your phone away and listen', detail: 'Make time for an honest conversation.' },
        { id: 'promise', label: 'Promise to do better', detail: 'Reassure her, but you will need to follow through.' },
        { id: 'avoid', label: 'Tell her you are too busy', detail: 'Protect your schedule, but risk hurting her.' },
      ],
    }] : []),
    ...(bernard ? [{
      id: 'bernard_collaboration', source: 'Friendship & Music', title: 'Bernard has an idea',
      description: 'Bernard (Young Latel) wants the two of you to work on a track together. He thinks a collaboration could help both of you, but you have different priorities.',
      choices: [
        { id: 'collaborate', label: 'Work on the song together', detail: 'Spend time and creative energy on the collaboration.' },
        { id: 'solo', label: 'Focus on your own music', detail: 'Keep control of your own direction.' },
      ],
    }] : []),
    ...(state.education.status === 'studying' ? [{
      id: 'lecturer_warning', source: 'Education', title: 'A lecturer asks to see you',
      description: 'Your lecturer has noticed your attendance and recent performance. You are given a chance to address the situation before it becomes a formal academic problem.',
      choices: [
        { id: 'seek_help', label: 'Ask for guidance and a study plan', detail: 'Put your studies first for a while.' },
        { id: 'make_excuse', label: 'Make an excuse and leave', detail: 'Avoid an uncomfortable conversation.' },
      ],
    }] : []),
    ...(state.musicIndustry.catalogue.length > 0 ? [{
      id: 'producer_opportunity', source: 'Music Industry', title: 'A producer offers a collaboration',
      description: 'A local producer has heard one of your releases. They are willing to work with you, but they expect you to contribute to studio costs.',
      choices: [
        { id: 'pay_session', label: 'Pay K80 and record together', detail: 'Invest in a possible new connection.' },
        { id: 'negotiate_session', label: 'Ask to split the cost', detail: 'Try to protect your limited money.' },
        { id: 'decline_session', label: 'Decline for now', detail: 'Keep your money and wait for another chance.' },
      ],
    }] : []),
    {
      id: 'family_request', source: 'Family', title: 'A family member needs help',
      description: 'Someone in your family has asked for financial help with an unexpected problem. You are not wealthy, and helping will affect your own plans.',
      choices: [
        { id: 'help_family', label: 'Give K100 to help', detail: 'Support your family if you can afford it.' },
        { id: 'small_help', label: 'Offer what you can', detail: 'Give K30 and explain your situation.' },
        { id: 'refuse_help', label: 'Explain that you cannot help', detail: 'Protect your finances.' },
      ],
    },
  ]
  return options[Math.floor(random() * options.length)] ?? null
}

export function resolveLifeScenario(state: GameState, choiceId: string): GameState {
  if (!state.pendingScenario) return state
  const next = structuredClone(state)
  const scenario = next.pendingScenario!
  const person = (name: string) => next.relationships.find(item => item.name === name || item.name.startsWith(name))
  let title = 'You made a decision'
  let description = 'You chose how to respond to the situation.'
  let impact = 'Your choice has consequences.'
  const pay = (amount: number) => {
    const cash = Math.min(next.finances.cash, amount)
    next.finances.cash -= cash
    const bank = Math.min(next.finances.bank, amount - cash)
    next.finances.bank -= bank
    next.finances.debt += amount - cash - bank
  }
  switch (scenario.id) {
    case 'deborah_conversation': {
      const deborah = person('Deborah')
      if (choiceId === 'listen') { if (deborah) { deborah.closeness = clamp(deborah.closeness + 5); deborah.trust = clamp(deborah.trust + 5); deborah.memories.unshift('You made time for an honest conversation.') } next.stats.stress = clamp(next.stats.stress - 3); title = 'You listened to Deborah'; description = 'You gave her your full attention. The conversation was not perfect, but she felt heard.'; impact = 'Relationship closeness +5 · Trust +5 · Stress -3.' }
      else if (choiceId === 'promise') { if (deborah) { deborah.closeness = clamp(deborah.closeness + 2); deborah.trust = clamp(deborah.trust + 1); deborah.memories.unshift('You promised to make more time for the relationship.') } title = 'You promised to do better'; description = 'Deborah appreciated the reassurance, but she will judge the promise by what you do next.'; impact = 'Closeness +2 · Trust +1.' }
      else { if (deborah) { deborah.closeness = clamp(deborah.closeness - 5); deborah.trust = clamp(deborah.trust - 4) } title = 'Deborah felt dismissed'; description = 'You told her you were too busy. The conversation ended badly, and the issue remains unresolved.'; impact = 'Closeness -5 · Trust -4.' }
      break
    }
    case 'bernard_collaboration': {
      const friend = person('Bernard')
      if (choiceId === 'collaborate') { next.stats.music = clamp(next.stats.music + 2); next.stats.social = clamp(next.stats.social + 2); if (friend) { friend.closeness = clamp(friend.closeness + 4); friend.memories.unshift('You worked together on a music idea.') } title = 'You and Bernard started a track'; description = 'You exchanged ideas and began working on a song. It may not become a hit, but the collaboration strengthened your connection.'; impact = 'Music +2 · Social +2 · Friendship closeness +4.' }
      else { if (friend) friend.closeness = clamp(friend.closeness - 2); title = 'You chose to work alone'; description = 'Bernard understood, although he was disappointed that you did not take up the idea.'; impact = 'Friendship closeness -2.' }
      break
    }
    case 'lecturer_warning': {
      if (choiceId === 'seek_help') { next.education.attendance = clamp(next.education.attendance + 2); next.education.gradeAverage = clamp(next.education.gradeAverage + 3); next.education.examReadiness = clamp(next.education.examReadiness + 5); next.stats.stress = clamp(next.stats.stress + 2); title = 'You asked for academic support'; description = 'Your lecturer helped you identify the topics and deadlines that need attention. You have a clearer plan.'; impact = 'Attendance +2 · Grades +3 · Exam readiness +5.' }
      else { next.education.gradeAverage = clamp(next.education.gradeAverage - 3); next.education.attendance = clamp(next.education.attendance - 2); title = 'You ignored the warning'; description = 'You left without a plan. The academic issues are still there and may become harder to fix.'; impact = 'Attendance -2 · Grades -3.' }
      break
    }
    case 'producer_opportunity': {
      if (choiceId === 'pay_session' && next.finances.cash + next.finances.bank >= 80) { pay(80); next.stats.music = clamp(next.stats.music + 2); next.musicIndustry.studioSkill = clamp(next.musicIndustry.studioSkill + 2); next.musicIndustry.demos.push(`Producer collab W${next.week}-${next.year}`); title = 'You recorded with the producer'; description = 'The session produced a new demo and gave you a useful studio connection. There is no guarantee the track will perform.'; impact = 'Money -K80 · Music +2 · New demo recorded.' }
      else if (choiceId === 'negotiate_session') { next.musicIndustry.industryReputation = clamp(next.musicIndustry.industryReputation + 1); title = 'You negotiated a shared session'; description = 'The producer agreed to discuss a cheaper split-cost session later. Nothing has been recorded yet.'; impact = 'Industry reputation +1 · No money spent.' }
      else { title = 'You passed on the session'; description = 'You decided not to spend money right now. The producer moved on to other work.'; impact = 'No money spent.' }
      break
    }
    case 'family_request': {
      if (choiceId === 'help_family') { pay(100); next.personality.kindness = clamp(next.personality.kindness + 2); title = 'You helped your family'; description = 'You contributed K100 towards the problem. It put pressure on your budget, but your family appreciated the support.'; impact = 'Family support -K100 · Kindness +2.' }
      else if (choiceId === 'small_help') { pay(30); next.personality.kindness = clamp(next.personality.kindness + 1); title = 'You helped with what you could'; description = 'You explained your situation and contributed a smaller amount. It was not everything they needed, but it helped.'; impact = 'Family support -K30 · Kindness +1.' }
      else { title = 'You could not help financially'; description = 'You explained that your own finances were limited. The family member was disappointed, but you avoided taking on more costs.'; impact = 'No money spent.' }
      break
    }
  }
  next.pendingScenario = null
  next.events.unshift(addEvent(next, scenario.source, title, description, impact))
  next.updatedAt = Date.now()
  return next
}


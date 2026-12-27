import type { GameState, Relationship } from './types'

export interface WorldPlace { name:string; open:number; close:number; travelMinutes:number; description:string }
export interface WorldActivity { id:string; name:string; place:string; minutes:number; cost:number; energy:number; skill?:'education'|'music'|'football'|'acting'; gain:number; description:string }

export const WORLD_PLACES: WorldPlace[] = [
  {name:'Home',open:0,close:24,travelMinutes:5,description:'Your family home in Old Kitara and everyday responsibilities.'},
  {name:'MT Technical College',open:7,close:18,travelMinutes:25,description:'Lectures, classmates, assignments and campus life.'},
  {name:'Market Row',open:6,close:19,travelMinutes:15,description:'Shops, errands, food and chance encounters.'},
  {name:'Studio Lane',open:10,close:23,travelMinutes:20,description:'Record, rehearse and meet other artists.'},
  {name:'Kitara United Ground',open:6,close:19,travelMinutes:25,description:'Training, trials and local football.'},
  {name:'Industrial Workshops',open:8,close:17,travelMinutes:20,description:'Casual work and practical experience.'},
  {name:'Community Hall',open:16,close:21,travelMinutes:15,description:'Acting classes, rehearsals and auditions.'},
  {name:'Kitara Clinic',open:0,close:24,travelMinutes:20,description:'Medical help when your health needs attention.'},
  {name:'Kitara Coach & Taxi Rank',open:5,close:23,travelMinutes:15,description:'Departures, arrivals and travel opportunities.'},
]
export const WORLD_ACTIVITIES: WorldActivity[] = [
  {id:'sleep',name:'Sleep',place:'Home',minutes:480,cost:0,energy:-65,gain:0,description:'Get proper rest and reduce stress.'},
  {id:'eat-home',name:'Prepare a meal',place:'Home',minutes:30,cost:20,energy:-2,gain:0,description:'Reduce hunger without travelling.'},
  {id:'study',name:'Study',place:'MT Technical College',minutes:120,cost:0,energy:12,skill:'education',gain:3,description:'Improve your knowledge and exam readiness.'},
  {id:'class',name:'Attend class',place:'MT Technical College',minutes:180,cost:0,energy:16,skill:'education',gain:4,description:'Build attendance and academic progress.'},
  {id:'meal-town',name:'Buy a meal',place:'Market Row',minutes:30,cost:25,energy:-2,gain:0,description:'Eat and restore your energy.'},
  {id:'work',name:'Work a shift',place:'Industrial Workshops',minutes:240,cost:0,energy:25,gain:0,description:'Earn a modest wage for an honest shift.'},
  {id:'record',name:'Record a song',place:'Studio Lane',minutes:150,cost:150,energy:18,skill:'music',gain:3,description:'Spend money and time developing a recording.'},
  {id:'perform',name:'Perform',place:'Market Row',minutes:90,cost:0,energy:20,skill:'music',gain:1,description:'Build confidence and seek a small performance fee.'},
  {id:'train',name:'Football training',place:'Kitara United Ground',minutes:120,cost:0,energy:25,skill:'football',gain:3,description:'Improve fitness and football ability.'},
  {id:'rehearse',name:'Acting rehearsal',place:'Community Hall',minutes:120,cost:20,energy:14,skill:'acting',gain:4,description:'Practise scenes and build acting ability.'},
  {id:'clinic',name:'See a nurse',place:'Kitara Clinic',minutes:90,cost:80,energy:0,gain:0,description:'Pay for treatment and recover health.'},
]
export const WORLD_MISSIONS = [
  {id:'settle-debt',title:'Settle the debt',place:'Market Row',from:8,to:18,skill:'music' as const,need:10,reward:120,description:'A local contact needs a short performance.'},
  {id:'midnight-verse',title:'Midnight verse',place:'Studio Lane',from:18,to:23,skill:'music' as const,need:14,reward:200,description:'Deliver a strong verse before the studio closes.'},
  {id:'wager-match',title:'The wager match',place:'Kitara United Ground',from:15,to:19,skill:'football' as const,need:30,reward:700,description:'A local side needs a reliable player.'},
  {id:'the-casting',title:'The casting',place:'Community Hall',from:17,to:21,skill:'acting' as const,need:12,reward:900,description:'Audition for a small local production.'},
]
const schedules:Record<string,Record<number,string>> = {
  'Deborah':{0:'Home',8:'MT Technical College',15:'Market Row',18:'Home'},
  'Bernard':{0:'Home',11:'Market Row',14:'Studio Lane',21:'Market Row'},
  'Mum':{0:'Home',7:'Market Row',17:'Home'},
  'Mr Banda':{0:'Home',8:'MT Technical College',17:'Market Row',19:'Home'},
  'Coach Phiri':{0:'Home',6:'Kitara United Ground',12:'Market Row',15:'Kitara United Ground',19:'Home'},
  'K-Blaze':{0:'Home',13:'Studio Lane',19:'Market Row'},
}
export function npcLocation(person:Relationship,hour:number):string {
  const schedule=schedules[person.name]
  if(!schedule)return person.location||'Home'
  let place='Home'
  for(const [at,to] of Object.entries(schedule).sort((a,b)=>Number(a[0])-Number(b[0]))) if(hour>=Number(at)) place=to
  return place
}
export function travelWorld(state:GameState,destination:string):GameState {
  if(!WORLD_PLACES.some(p=>p.name===destination)||destination===state.worldLocation)return state
  const from=WORLD_PLACES.find(p=>p.name===state.worldLocation)||WORLD_PLACES[0]
  const to=WORLD_PLACES.find(p=>p.name===destination)!
  const car=state.worldTransport||0
  const minutes=Math.max(10,Math.round((from.travelMinutes+to.travelMinutes)/(1+car)))
  return {...state,worldTravel:{destination,remainingMinutes:minutes,paidFare:car>0?0:10},updatedAt:Date.now()}
}
export function startWorldActivity(state:GameState,activityId:string):GameState {
  const activity=WORLD_ACTIVITIES.find(a=>a.id===activityId)
  if(!activity||state.worldActivity||state.worldTravel||state.pendingScenario||activity.place!==state.worldLocation)return state
  if((state.finances.cash+state.finances.bank)<activity.cost)return state
  const total=state.finances.cash+state.finances.bank
  if(total<activity.cost)return state
  const cashSpent=Math.min(state.finances.cash,activity.cost)
  const bankSpent=activity.cost-cashSpent
  return {...state,finances:{...state.finances,cash:state.finances.cash-cashSpent,bank:state.finances.bank-bankSpent,expensesThisWeek:state.finances.expensesThisWeek+activity.cost},worldActivity:{...activity,remainingMinutes:activity.minutes},updatedAt:Date.now()}
}
export function interactWithNpc(state:GameState,personId:string,kind:'talk'|'invite'|'greet'):GameState {
  const person=state.relationships.find(p=>p.id===personId)
  if(!person||person.location!==state.worldLocation||state.worldActivity||state.worldTravel)return state
  const amount=kind==='talk'?4:kind==='invite'?2:1
  const closeness=Math.min(100,person.closeness+amount)
  const trust=Math.min(100,person.trust+(kind==='talk'?3:1))
  const line=kind==='invite'?'You suggested spending time together.':kind==='greet'?'You greeted each other.':'You had a conversation in person.'
  const updated={...person,closeness,trust,memories:[...person.memories.slice(-19),line],lastInteractionWeek:state.week}
  return {...state,relationships:state.relationships.map(p=>p.id===personId?updated:p),npcMemoryLog:[line+' ('+person.name+')',...(state.npcMemoryLog||[])].slice(0,100),updatedAt:Date.now()}
}
export function advanceWorldSystems(state:GameState,minutes:number):GameState {
  let next={...state}
  let remaining=Math.max(0,minutes)
  const time=state.worldTimeMinutes??480
  const days=Math.floor((time+remaining)/1440)
  const hour=Math.floor((next.worldTimeMinutes??time)/60)
  next.relationships=next.relationships.map(person=>({...person,location:npcLocation(person,hour),currentActivity:hour<6?'Sleeping':hour<8?'Getting ready':hour<13?'Working, studying or pursuing a goal':hour<14?'Taking a lunch break':hour<17?'Finishing work or classes':hour<20?'Handling errands or training':hour<23?'Socialising or relaxing':'Settling down for the night'}))
  if(next.worldTravel){
    const left=next.worldTravel.remainingMinutes-remaining
    if(left<=0){
      const destination=next.worldTravel.destination
      if(['Mwinilunga','Solwezi','Kasama','Mpulungu','Mansa','Nakonde','Chipata','Lundazi','Petauke','Mongu','Lusaka','Kabwe','Kapiri Mposhi','Ndola','Kitwe','Chingola','Livingstone','Choma','Mazabuka','Kafue','Kalumbila','Mfuwe','Mufulira','Luanshya'].includes(destination)) { next.character={...next.character,city:destination}; next.worldLocation='Home' } else next.worldLocation=destination
      const fare=next.worldTravel.paidFare
      next.finances={...next.finances,cash:Math.max(0,next.finances.cash-fare),expensesThisWeek:next.finances.expensesThisWeek+fare}
      next.events=[{id:'travel-'+Date.now(),week:next.week,year:next.year,category:'World',title:'You arrived at '+next.worldLocation,description:'Your journey is over. The city is moving around you.',impact:'Location changed.'},...next.events].slice(0,100)
      next.worldTravel=undefined
    }else next.worldTravel={...next.worldTravel,remainingMinutes:left}
  }
  if(next.worldActivity){
    const left=next.worldActivity.remainingMinutes-remaining
    if(left<=0){
      const activity=next.worldActivity
      const stats={...next.stats}
      if(activity.skill)stats[activity.skill]=Math.min(100,stats[activity.skill]+activity.gain)
      if(activity.id==='sleep'){stats.energy=Math.min(100,stats.energy+65);stats.stress=Math.max(0,stats.stress-15)}
      if(activity.id==='eat-home'||activity.id==='meal-town')stats.mood=Math.min(100,stats.mood+4)
      if(activity.id==='clinic')stats.health=Math.min(100,stats.health+40)
      let finances={...next.finances}
      if(activity.id==='work'){const pay=90+Math.floor(Math.random()*60);finances.cash+=pay;finances.incomeThisWeek+=pay}
      if(activity.id==='record')next.musicIndustry={...next.musicIndustry,demos:[...next.musicIndustry.demos,'New studio demo'].slice(-30)}
      next.stats=stats;next.finances=finances;next.worldActivity=undefined
      next.events=[{id:'activity-'+Date.now(),week:next.week,year:next.year,category:'Activity',title:'Finished: '+activity.name,description:activity.description,impact:'Your time and effort have consequences.'},...next.events].slice(0,100)
    }else next.worldActivity={...next.worldActivity,remainingMinutes:left}
  }
  if(days>0){
    next.events=[{id:'living-world-'+next.worldDay,week:next.week,year:next.year,category:'World',title:'Another day in '+next.character.city,description:'People went to work, attended classes, pursued ambitions and made their own plans while time moved forward.',impact:'The world keeps moving.'},...next.events].slice(0,100)
  }
  next.updatedAt=Date.now()
  return next
}

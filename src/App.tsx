import { useEffect, useState } from 'react'
import { useGameStore } from './game/store'
import type { CharacterSetup, Difficulty, Housing } from './game/types'
import { WORLD_TICK_REAL_MS } from './game/world'
import { WORLD_ACTIVITIES, WORLD_MISSIONS, WORLD_PLACES } from './game/prototypeSystems'
import WorldMap2D from './game/WorldMap2D'
import ZambiaTravel from './game/ZambiaTravel'

const cities = ['Kabwe', 'Lusaka', 'Kitwe', 'Ndola', 'Livingstone', 'Chipata', 'Solwezi', 'Mansa', 'Kasama', 'Chingola']

function CharacterCreator({ onStart }: { onStart: (setup: CharacterSetup) => void }) {
  const [name, setName] = useState('Micheal Sakala')
  const [stageName, setStageName] = useState('Young MT')
  const [age, setAge] = useState(20)
  const [city, setCity] = useState('Kabwe')
  const [money, setMoney] = useState(260)
  const [housing, setHousing] = useState<Housing>('family_home')
  const [difficulty, setDifficulty] = useState<Difficulty>('hardcore')
  return <main className="creator-shell">
    <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
    <section className="creator-card">
      <p className="eyebrow">CHAPTER 01 · THE BEGINNING</p>
      <h1>Your life.<br/><em>Your decisions.</em></h1>
      <p className="intro">No career is selected for you. Your education, skills, relationships, money and opportunities will shape the road ahead.</p>
      <label className="field-label">Full name</label><input className="text-input" value={name} onChange={e=>setName(e.target.value)} maxLength={35}/>
      <label className="field-label">Artist / public name (optional)</label><input className="text-input" value={stageName} onChange={e=>setStageName(e.target.value)} maxLength={25}/>
      <div className="two-fields">
        <div><label className="field-label">Age</label><select className="text-input" value={age} onChange={e=>setAge(Number(e.target.value))}>{[18,19,20,21,22,23,24,25].map(n=><option key={n}>{n}</option>)}</select></div>
        <div><label className="field-label">Starting city</label><select className="text-input" value={city} onChange={e=>setCity(e.target.value)}>{cities.map(c=><option key={c}>{c}</option>)}</select></div>
      </div>
      <label className="field-label">Starting money (K)</label><input className="text-input" type="number" min="0" max="100000" value={money} onChange={e=>setMoney(Math.max(0,Number(e.target.value)||0))}/>
      <label className="field-label">Living situation</label><div className="choice-grid">
        <button type="button" className={housing==='family_home'?'choice selected':'choice'} onClick={()=>setHousing('family_home')}><b>Family home</b><small>Lower costs, less independence</small></button>
        <button type="button" className={housing==='shared_room'?'choice selected':'choice'} onClick={()=>setHousing('shared_room')}><b>Shared room</b><small>Shared rent and space</small></button>
        <button type="button" className={housing==='own_room'?'choice selected':'choice'} onClick={()=>setHousing('own_room')}><b>Own room</b><small>More privacy, higher costs</small></button>
      </div>
      <label className="field-label">Difficulty</label><select className="text-input" value={difficulty} onChange={e=>setDifficulty(e.target.value as Difficulty)}><option value="realistic">Realistic</option><option value="hardcore">Very hard</option><option value="relaxed">Relaxed</option></select>
      <p className="fine-print">Your starting background includes EET studies at Kabwe Institute of Technology, an independent music journey and a living town full of people to meet. No romance or success is guaranteed.</p>
      <button className="primary-button" disabled={!name.trim()} onClick={()=>onStart({name:name.trim(),stageName:stageName.trim(),city,age,startingMoney:money,housing,difficulty,educationStatus:'eet_student',relationshipStatus:'single'})}>START MY LIFE <span>→</span></button>
    </section>
  </main>
}

function Dashboard() {
  const { game, doAction, nextWeek, resolveScenario, sendMessage, callContact, finishCall, advanceWorld, travelToWorldPlace, startWorldActivity, interactWithWorldNpc, buyZambiaTicket } = useGameStore()
  const [custom, setCustom] = useState('')
  const [tab, setTab] = useState<'life'|'world'|'education'|'people'|'music'|'football'|'acting'|'money'|'social'>('life')
  const [socialApp, setSocialApp] = useState<'home'|'instagram'|'x'|'tiktok'|'youtube'|'facebook'|'spotify'>('home')
  const [phoneView,setPhoneView]=useState<'apps'|'messages'|'call'>('apps')
  const [activeContact,setActiveContact]=useState('Bernard (Young Latel)')
  const [messageTopic,setMessageTopic]=useState('How are you?')
  const [messageDraft,setMessageDraft]=useState('')
  useEffect(()=>{ if(tab!=='world') return; const timer=window.setInterval(()=>{void advanceWorld(60)},WORLD_TICK_REAL_MS); return ()=>window.clearInterval(timer) },[tab,advanceWorld])
  if (!game) return null
  const age = game.character.age + Math.floor(game.ageWeeks / 52)
  const cash = game.finances.cash + game.finances.bank
  const latest = game.events[0]
  const stats = [
    { label: 'Health', value: game.stats.health, icon: '💚' },
    { label: 'Happiness', value: game.stats.mood, icon: '😊' },
    { label: 'Smarts', value: game.stats.education, icon: '🧠' },
    { label: 'Fitness', value: game.stats.fitness, icon: '💪' },
    { label: 'Stress', value: game.stats.stress, icon: '😵', reverse: true },
  ]
  const tabs = [
    {id:'life',label:'Life',icon:'📖'},
    {id:'world',label:'World',icon:'🌍'},
    {id:'education',label:'Education',icon:'🎓'},
    {id:'people',label:'People',icon:'👥'},
    {id:'music',label:'Music',icon:'🎤'},
    {id:'football',label:'Football',icon:'⚽'},
    {id:'acting',label:'Acting',icon:'🎬'},
    {id:'money',label:'Money',icon:'💰'},
    {id:'social',label:'Phone',icon:'📱'},
  ] as const
  const renderActions = (categories: string[], heading: string, intro: string) => {
    const available = game.weeklyChoices.filter(choice => categories.includes(choice.category))
    return <section className="subpage-actions">
      <div className="subpage-action-heading"><div><h3>{heading}</h3><p>{intro}</p></div><span>{game.actionsThisWeek}/3</span></div>
      <div className="bitlife-actions">{available.map(choice=><button type="button" key={choice.id} className="bitlife-action" disabled={game.actionsThisWeek>=3||!!game.pendingScenario} onClick={()=>void doAction(choice.id)}><span className="bitlife-action-icon">{choice.title.split(' ')[0]}</span><span className="bitlife-action-copy"><b>{choice.title.substring(choice.title.indexOf(' ')+1)}</b><small>{choice.description}</small></span><span className="action-chevron">›</span></button>)}</div>
      {available.length===0&&<p className="muted-copy">No actions are available in this section right now.</p>}
      {game.actionsThisWeek>=3&&<p className="week-limit-note">You have used all three decisions this week. Move to the next week to continue.</p>}
    </section>
  }
  return <main className="bitlife-shell">
    <header className="bitlife-topbar">
      <div className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE SIMULATOR</small></div></div>
      <span className="year-chip">DAY {game.worldDay??1} · {String(Math.floor((game.worldTimeMinutes??480)/60)).padStart(2,'0')}:{String((game.worldTimeMinutes??480)%60).padStart(2,'0')}</span>
    </header>

    <section className="life-identity">
      <div className="identity-kicker">{game.character.city.toUpperCase()}, ZAMBIA · {game.character.difficulty.toUpperCase()}</div>
      <div className="identity-main"><div className="avatar-circle">{game.character.name.trim().charAt(0).toUpperCase()}</div><div><h1>{game.character.name}</h1><p>Age {age} · {game.character.stageName || 'Finding your path'}</p></div></div>
      <div className="identity-facts"><span>📍 {game.character.city}</span><span>📅 {game.year}</span><span>💵 K{cash.toLocaleString()}</span><span>⚡ {3-game.actionsThisWeek} decisions left</span></div>
    </section>

    <nav className="life-tabs" aria-label="Life sections">
      {tabs.map(item=><button type="button" key={item.id} className={tab===item.id?'life-tab active':'life-tab'} onClick={()=>setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}
    </nav>

    {game.pendingScenario&&<section className="scenario-card"><div className="story-label">A LIFE EVENT NEEDS YOUR RESPONSE</div><div className="story-category">{game.pendingScenario.source}</div><h2>{game.pendingScenario.title}</h2><p>{game.pendingScenario.description}</p><div className="scenario-options">{game.pendingScenario.choices.map(choice=><button type="button" key={choice.id} onClick={()=>void resolveScenario(choice.id)}><b>{choice.label}</b><small>{choice.detail}</small><span>›</span></button>)}</div></section>}

    {tab==='life'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">YOUR STORY · {game.year} · WEEK {game.week}</span><h2>Another week of your life.</h2><p>Choose how to spend your time. Your decisions affect your future, and not every week will bring a big opportunity.</p></section>
      <section className="life-stats">{stats.map(stat=><div className="life-stat" key={stat.label}><div className="life-stat-top"><span>{stat.icon} {stat.label}</span><b>{stat.value}</b></div><div className="life-meter"><i className={stat.reverse?'reverse':''} style={{width:stat.value+'%'}}/></div></div>)}</section>
      {renderActions(['Well-being'], 'Take care of yourself', 'Rest and manage your energy before it catches up with you.')}
      <section className="latest-story"><div className="story-label">THIS WEEK'S LATEST STORY</div>{latest&&<><div className="story-category">{latest.category} · {latest.year} · Week {latest.week}</div><h3>{latest.title}</h3><p>{latest.description}</p><small>{latest.impact}</small></>}</section>
      <section className="life-feed"><div className="feed-heading"><h2>Your life story</h2><span>RECENT EVENTS</span></div>{game.events.slice(0,14).map(event=><article className="feed-event" key={event.id}><div className="feed-dot"/><div className="feed-body"><div className="feed-meta">{event.category} <span>·</span> {event.year} · Week {event.week}</div><b>{event.title}</b><p>{event.description}</p><small>{event.impact}</small></div></article>)}</section>
      <div className="custom-action-bitlife"><label className="field-label">Your own decision</label><textarea className="text-input" rows={2} value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Describe what you want to do this week..."/><button type="button" className="secondary-button" disabled={game.actionsThisWeek>=3||!!game.pendingScenario||!custom.trim()} onClick={()=>{void doAction('custom',custom);setCustom('')}}>MAKE IT HAPPEN</button></div>
    </div>}

    {tab==='world'&&<div className="tab-content world-page">
      <section className="world-header"><span className="small-kicker">LIVING WORLD · {game.character.city.toUpperCase()}</span><h2>Your city, your life.</h2><p>Travel, work, study, train, meet people and handle everyday needs. Time moves while you explore; opening the phone or another menu pauses it.</p><div className="world-clock"><b>{String(Math.floor((game.worldTimeMinutes??480)/60)).padStart(2,'0')}:{String((game.worldTimeMinutes??480)%60).padStart(2,'0')}</b><span>DAY {game.worldDay??1} · {game.worldLocation||'Home'} · {game.character.city}</span><small>5 real minutes = 24 in-game hours</small></div><p className="world-pause-note">⏸ Time pauses outside this World screen and while reading the phone.</p>
      {game.worldTravel&&<div className="career-bitlife-card"><b>🚶 Travelling to {game.worldTravel.destination}</b><p>{game.worldTravel.remainingMinutes} in-game minutes remaining. Your journey is underway.</p></div>}
      {game.worldActivity&&<div className="career-bitlife-card"><b>⏳ {game.worldActivity.name} in progress</b><p>{game.worldActivity.remainingMinutes} in-game minutes remaining. {game.worldActivity.description}</p></div>}
      </section>
      <section className="world-map-section"><div className="feed-heading"><h2>Explore the city</h2><span>2D OPEN WORLD</span></div><WorldMap2D selectedPlace={game.worldLocation||'Home'} onEnterPlace={(place)=>{if(place!==(game.worldLocation||'Home')&&!game.worldTravel&&!game.worldActivity)void travelToWorldPlace(place)}}/></section>
      <ZambiaTravel game={game} onBuy={(route)=>void buyZambiaTicket(route)}/>
      <section className="world-locations"><h3>Places in {game.character.city}</h3>{WORLD_PLACES.map(place=><button type="button" className={(game.worldLocation||'Home')===place.name?'world-location selected':'world-location'} key={place.name} disabled={!!game.worldTravel||!!game.worldActivity||(game.worldLocation||'Home')===place.name} onClick={()=>void travelToWorldPlace(place.name)}><span>📍</span><div><b>{place.name}</b><small>{place.description} · Opens {String(place.open).padStart(2,'0')}:00–{String(place.close).padStart(2,'0')}:00</small></div><strong>{(game.worldLocation||'Home')===place.name?'HERE':'›'}</strong></button>)}</section>
      <section className="world-locations"><h3>Activities here</h3><p className="muted-copy">Activities take in-game time. You must be at the correct location, have enough money and be free.</p>{WORLD_ACTIVITIES.filter(activity=>activity.place===(game.worldLocation||'Home')).map(activity=><button type="button" className="world-location" key={activity.id} disabled={!!game.worldTravel||!!game.worldActivity||!!game.pendingScenario||(game.finances.cash+game.finances.bank)<activity.cost} onClick={()=>void startWorldActivity(activity.id)}><span>▶</span><div><b>{activity.name} {activity.cost>0?'· K'+activity.cost:''}</b><small>{activity.description} · {activity.minutes} minutes</small></div><strong>›</strong></button>)}</section>
      <section className="world-locations"><h3>Local opportunities</h3>{WORLD_MISSIONS.map(mission=><article className="career-bitlife-card" key={mission.id}><b>{mission.title}</b><p>{mission.description}</p><small>{mission.place} · {mission.from}:00–{mission.to}:00 · Reward K{mission.reward} · Skill needed {mission.need}</small></article>)}</section>
      <section className="world-people"><div className="feed-heading"><h2>People nearby</h2><span>THEIR LIVES CONTINUE</span></div>{game.relationships.filter(person=>person.location===(game.worldLocation||'Home')).map(person=><article className="world-person" key={person.id}><div className="person-avatar">{person.name.charAt(0)}</div><div className="world-person-copy"><b>{person.name}</b><small>{person.occupation||person.role} · {person.currentActivity||'Going about their day'}</small><small className="world-mood">{person.mood||'Neutral'} · Stress {person.stressLevel??25}% · Trust {person.trust}%</small><div className="scenario-options"><button type="button" disabled={!!game.worldActivity||!!game.worldTravel} onClick={()=>void interactWithWorldNpc(person.id,'greet')}>Greet</button><button type="button" disabled={!!game.worldActivity||!!game.worldTravel} onClick={()=>void interactWithWorldNpc(person.id,'talk')}>Talk</button><button type="button" disabled={!!game.worldActivity||!!game.worldTravel} onClick={()=>void interactWithWorldNpc(person.id,'invite')}>Invite</button></div></div></article>)}{!game.relationships.some(person=>person.location===(game.worldLocation||'Home'))&&<p className="muted-copy">Nobody you know is here right now. Their routines will bring them around at different times.</p>}</section>
      <section className="world-note"><b>Imported prototype systems</b><p>Locations, opening hours, travel, timed activities, needs, social interactions, missions and NPC schedules are now connected to the living-world clock. The missions are currently opportunity listings; full mission resolution and richer NPC dialogue are next improvements.</p></section>
    </div>}
    {tab==='education'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">STUDIES & QUALIFICATIONS</span><h2>Your education</h2><p>Attendance, assignments and preparation matter. Neglecting your studies can close doors later.</p></section>
      <article className="career-bitlife-card"><h3>🏫 Current programme</h3><b>{game.education.programme}</b><p>{game.education.institution} · {game.education.status.replace('_',' ')}</p><div className="career-metrics"><span>Attendance <b>{game.education.attendance}%</b></span><span>Grades <b>{game.education.gradeAverage}%</b></span><span>Exam prep <b>{game.education.examReadiness}%</b></span></div><p>Assignments completed: {game.education.assignments}</p></article>
      {renderActions(['Education'], 'What will you do for your studies?', 'Choose how much effort you put into your education this week.')}
    </div>}

    {tab==='people'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">YOUR CIRCLE</span><h2>People in your life</h2><p>People have their own needs and memories. Relationships can grow, become strained or change completely.</p></section>
      {game.relationships.map(person=><article className="person-bitlife-card" key={person.id}><div className="person-bitlife-head"><div className="person-avatar">{person.name.charAt(0)}</div><div><b>{person.name}</b><small>{person.role} · {person.status}</small></div></div><div className="relationship-bars"><div><span>Closeness</span><b>{person.closeness}%</b><i><em style={{width:person.closeness+'%'}}/></i></div><div><span>Trust</span><b>{person.trust}%</b><i><em style={{width:person.trust+'%'}}/></i></div></div><p>{person.notes}</p>{person.memories.slice(-3).map((memory,i)=><small className="memory-line" key={i}>• {memory}</small>)}</article>)}
      {game.npcMemoryLog.slice(0,8).map((memory,i)=><p className="memory-line" key={i}>📌 {memory}</p>)}
      {renderActions(['Relationships','Social','Family'], 'Spend time with people', 'Choose who gets your attention. Ignoring people can have consequences.')}
    </div>}

    {tab==='music'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">INDEPENDENT MUSIC JOURNEY</span><h2>{game.character.stageName||game.character.name}</h2><p>Build your craft from the ground up. Studio time costs money, releases may go unnoticed and the industry is competitive.</p></section>
      <article className="career-bitlife-card"><h3>🎙 Music career</h3><b>{game.musicIndustry.label}</b><p>{game.musicIndustry.studioSkill} studio skill · {game.musicIndustry.industryReputation} industry reputation · {game.followers.toLocaleString()} followers</p><div className="career-metrics"><span>Demos <b>{game.musicIndustry.demos.length}</b></span><span>Releases <b>{game.musicIndustry.catalogue.length}</b></span><span>Music skill <b>{game.stats.music}</b></span></div>{game.musicIndustry.dealOffer&&<p>Offer available: {game.musicIndustry.dealOffer}</p>}{game.musicIndustry.rival&&<p>Competition: {game.musicIndustry.rival}</p>}{game.musicIndustry.catalogue.slice(0,6).map((release,i)=><small className="memory-line" key={i}>{release.title} · {release.streams.toLocaleString()} streams · K{release.totalRoyalties} royalties</small>)}</article>
      {renderActions(['Music'], 'Make your next music move', 'Practise, record, release, network or review an offer.')}
    </div>}

    {tab==='football'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">FOOTBALL JOURNEY</span><h2>Earn your place.</h2><p>Training improves your ability, but trials and contracts are never guaranteed. Injuries and competition are part of the game.</p></section>
      <article className="career-bitlife-card"><h3>⚽ Player profile</h3><b>{game.footballCareer.club||'Without a club'}</b><p>{game.footballCareer.division} · {game.footballCareer.position}</p><div className="career-metrics"><span>Matches <b>{game.footballCareer.matches}</b></span><span>Goals <b>{game.footballCareer.goals}</b></span><span>Assists <b>{game.footballCareer.assists}</b></span></div><p>Contract: {game.footballCareer.contractWeeks} weeks · {game.footballCareer.fitnessStatus} · Injuries: {game.footballCareer.injuries}</p>{game.footballCareer.transferOffers.map((offer,i)=><small className="memory-line" key={i}>Transfer approach: {offer}</small>)}</article>
      {renderActions(['Football'], 'Choose your football activity', 'Develop, compete and pursue opportunities.')}
    </div>}

    {tab==='acting'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">SCREEN & STAGE</span><h2>Acting career</h2><p>Build experience through classes and auditions. Roles are competitive and reputation takes time to develop.</p></section>
      <article className="career-bitlife-card"><h3>🎬 Acting profile</h3><b>{game.actingCareer.currentProduction||'No current production'}</b><p>{game.actingCareer.auditions} auditions · {game.actingCareer.roles} roles · {game.actingCareer.classes} classes</p><p>Total earnings: K{game.actingCareer.totalEarnings}</p><small className="memory-line">Credits: {game.actingCareer.credits.join(', ')||'None yet'}</small></article>
      {renderActions(['Acting'], 'Take your next acting step', 'Train your skills, audition for roles or work on a production.')}
    </div>}

    {tab==='money'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">FINANCIAL LIFE</span><h2>Money & independence</h2><p>Income is not guaranteed. Watch your spending, handle debt and think carefully before taking financial risks.</p></section>
      <section className="money-summary"><span className="small-kicker">AVAILABLE MONEY</span><h2>K{cash.toLocaleString()}</h2><p>Cash and bank balance combined</p><div className="money-columns"><span>Cash <b>K{game.finances.cash.toLocaleString()}</b></span><span>Bank <b>K{game.finances.bank.toLocaleString()}</b></span><span>Debt <b>K{game.finances.debt.toLocaleString()}</b></span></div></section>
      <article className="career-bitlife-card"><h3>📊 This week</h3><div className="career-metrics"><span>Income <b>K{game.finances.incomeThisWeek}</b></span><span>Expenses <b>K{game.finances.expensesThisWeek}</b></span><span>Savings <b>K{game.finances.savings}</b></span></div><p>Investments: K{game.finances.investments}</p></article>
      <article className="career-bitlife-card"><h3>🏠 Assets & property</h3><p>{game.businesses.filter(x=>x.owned).length} businesses · {game.properties.filter(x=>x.owned).length} properties · {game.vehicles.filter(x=>x.owned).length} vehicles</p>{game.finances.assets.map((asset,i)=><small className="memory-line" key={i}>• {asset}</small>)}{game.properties.filter(x=>x.owned).map((asset,i)=><small className="memory-line" key={'p'+i}>• {asset.name} · K{asset.value}</small>)}{game.vehicles.filter(x=>x.owned).map((asset,i)=><small className="memory-line" key={'v'+i}>• {asset.name} · K{asset.value}</small>)}</article>
      <article className="career-bitlife-card"><h3>📱 Social media</h3><b>{game.followers.toLocaleString()} followers</b>{game.socialPosts.slice(0,5).map((post,i)=><p className="social-post-line" key={i}>“{post.text}” · {post.likes} likes · {post.comments} comments</p>)}</article>
      {renderActions(['Work','Business','Assets','Finance','Travel'], 'Make a financial or business move', 'Find income, build something, invest or spend on your lifestyle.')}
    </div>}

    {tab==='social'&&<div className="tab-content social-page phone-shell">
      {game.phoneCalls.some(call=>call.active&&call.incoming)&&<div className="incoming-call-banner"><div><small>INCOMING CALL</small><b>{game.phoneCalls.find(call=>call.active&&call.incoming)?.contact}</b><span>{game.phoneCalls.find(call=>call.active&&call.incoming)?.reason}</span></div><button onClick={()=>{const call=game.phoneCalls.find(item=>item.active&&item.incoming);if(call){setActiveContact(call.contact);setPhoneView('call')}}}>ANSWER</button><button onClick={()=>{const call=game.phoneCalls.find(item=>item.active&&item.incoming);if(call)void finishCall(call.id)}}>DECLINE</button></div>}<section className="phone-status"><span>● {game.character.city} · Week {game.week}, {game.year}</span><span>▮▮▮  Wi-Fi  ▰</span></section>
      <section className="phone-heading"><div><small>YOUR DEVICE</small><h2>{phoneView==='messages'?'Messages':phoneView==='call'?'Phone call':'Your phone'}</h2></div><span className="phone-clock">09:41</span></section>
      {phoneView==='apps'&&<>
        <div className="phone-profile-widget"><div><small>YOUR PUBLIC LIFE</small><b>{game.character.stageName||game.character.name}</b><span>{game.followers.toLocaleString()} people follow your journey</span></div><div className="phone-avatar">{(game.character.stageName||game.character.name).charAt(0)}</div></div>
        <div className="phone-app-grid">
          {[['messages','✉','Messages','#58a6ff'],['instagram','◎','Instagram','#e65c9c'],['x','𝕏','X / Twitter','#eef3f4'],['tiktok','♪','TikTok','#5eead4'],['youtube','▶','YouTube','#ff5555'],['facebook','f','Facebook','#5798ff'],['spotify','♫','Soundify','#25d879']].map(([id,icon,name,color])=><button type="button" key={id} className="phone-app" onClick={()=>id==='messages'?setPhoneView('messages'):setSocialApp(id as typeof socialApp)}><span style={{color}}>{icon}</span><b>{name}</b></button>)}
        </div>
        <div className="phone-world-preview"><div className="phone-block-head"><b>WORLD FEED</b><button onClick={()=>{void callContact(activeContact);setPhoneView('call')}}>CALL SOMEONE</button></div>
          {game.worldSocialPosts.slice(0,3).map(post=><article className="social-feed-post" key={post.id}><div className="social-post-author"><span className="mini-avatar world-avatar">{post.author[0]}</span><div><b>{post.author}</b><small>{post.handle} · {post.platform} · Week {post.week}</small></div></div><p>{post.text}</p><div className="social-post-reactions"><span>♡ {post.likes}</span><span>◯ {post.comments}</span><span>{post.topic}</span></div></article>)}
        </div>
      </>}
      {phoneView==='messages'&&<div className="phone-messages">
        <div className="phone-back-row"><button onClick={()=>setPhoneView('apps')}>‹ All apps</button><span>SMS · PRIVATE</span></div>
        <label>Conversation</label><select className="text-input" value={activeContact} onChange={e=>setActiveContact(e.target.value)}>{game.relationships.map(person=><option key={person.id} value={person.name}>{person.name} · {person.role}</option>)}</select>
        <div className="message-thread">{game.phoneMessages.filter(m=>m.from===activeContact||m.to===activeContact).slice(0,30).reverse().map(m=><div key={m.id} className={m.incoming?'message-bubble incoming':'message-bubble outgoing'}><small>{m.incoming?m.from:'You'} · {m.topic}</small><p>{m.text}</p><time>Week {m.week}, {m.year}</time></div>)}{!game.phoneMessages.some(m=>m.from===activeContact||m.to===activeContact)&&<p className="phone-empty">No messages yet. Start a conversation.</p>}</div>
        <label>Choose a topic</label><select className="text-input" value={messageTopic} onChange={e=>setMessageTopic(e.target.value)}>{['How are you?','Love & relationships','Music & dreams','School & work','Plans & hanging out','Apology & serious talk','Random conversation'].map(t=><option key={t}>{t}</option>)}</select>
        <textarea className="text-input" rows={3} value={messageDraft} onChange={e=>setMessageDraft(e.target.value)} placeholder="Write a message..."/>
        <button className="primary-button" disabled={!messageDraft.trim()} onClick={()=>{void sendMessage(activeContact,messageTopic,messageDraft);setMessageDraft('')}}>SEND MESSAGE ↗</button>
        <p className="phone-hint">Replies are generated from a large combination of topics, relationship context and conversation history. Characters may also contact you independently.</p>
        <button className="phone-call-button" onClick={()=>{void callContact(activeContact);setPhoneView('call')}}>☎ CALL {activeContact}</button>
      </div>}
      {phoneView==='call'&&<div className="phone-call-screen"><div className="call-avatar">{(activeContact[0]||'D').toUpperCase()}</div><small>IN-GAME PHONE</small><h3>{activeContact}</h3><p>Text-based call simulation</p>{game.phoneCalls.filter(c=>c.contact===activeContact).slice(0,1).map(call=><div className="call-transcript" key={call.id}>{call.transcript.map((line,i)=><p key={i}><b>{line.speaker}:</b> {line.text}</p>)}</div>)}<button className="primary-button" onClick={()=>{const call=game.phoneCalls.find(c=>c.contact===activeContact&&c.active);if(call)void finishCall(call.id);setPhoneView('messages')}}>ANSWER / CONTINUE CALL</button><button className="phone-decline" onClick={()=>setPhoneView('apps')}>END CALL</button></div>}
      {phoneView==='apps'&&<><div className="social-app-grid">{[['home','⌂','All social feeds'],['instagram','◎','Instagram'],['x','𝕏','X / Twitter'],['tiktok','♪','TikTok'],['youtube','▶','YouTube'],['facebook','f','Facebook']].map(([id,icon,name])=><button type="button" key={id} className={socialApp===id?'social-app selected':'social-app'} onClick={()=>setSocialApp(id as typeof socialApp)}><span>{icon}</span><b>{name}</b></button>)}</div><section className="social-network-panel"><div className="social-network-head"><div><span className="small-kicker">LIVE IN-GAME FEED</span><h3>{socialApp==='home'?'People are talking':socialApp.toUpperCase()}</h3></div></div>{game.worldSocialPosts.filter(p=>socialApp==='home'||p.platform.toLowerCase().includes(socialApp)).slice(0,20).map(post=><article className="social-feed-post" key={post.id}><div className="social-post-author"><span className="mini-avatar">{post.author[0]}</span><div><b>{post.author}</b><small>{post.handle} · Week {post.week}</small></div></div><p>{post.text}</p><div className="social-post-reactions"><span>♡ {post.likes}</span><span>◯ {post.comments}</span><span>{post.topic}</span></div></article>)}</section></>}
    </div>}
    <div className="next-week-dock"><div><b>WEEK {game.week} OF 52</b><small>{game.actionsThisWeek} of 3 decisions used · Your choices are saved automatically</small></div><button type="button" disabled={game.actionsThisWeek<1||!!game.pendingScenario} onClick={()=>{setCustom('');void nextWeek()}}>NEXT WEEK <span>→</span></button></div>
    <p className="autosave-note">● Your life saves automatically on this device.</p>
  </main>
}

export default function App() {
  const { game, startLife, refreshSaves, saves, continueLife, removeLife } = useGameStore()
  const [showCreator,setShowCreator] = useState(false)
  useEffect(()=>{void refreshSaves()},[refreshSaves])
  if(game) return <Dashboard/>
  return <div className="home-shell">{showCreator?<CharacterCreator onStart={setup=>void startLife(setup)}/>:<>
    <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
    <section className="hero"><p className="eyebrow">A REALISTIC LIFE SIMULATION RPG</p><h1>One life.<br/><em>No guaranteed endings.</em></h1><p>Live your life. Make decisions, build relationships, find work, chase dreams, face random events and discover where your story takes you.</p><button className="primary-button" onClick={()=>setShowCreator(true)}>START A NEW LIFE <span>→</span></button><div className="hero-foot">ZAMBIA · OFFLINE-FIRST · ONE TURN = ONE WEEK</div></section>
    {saves.length>0&&<section className="saved-list"><h2>Continue a life</h2>{saves.map(save=><div className="saved-row" key={save.id}><button onClick={()=>void continueLife(save.id)}><b>{save.character.name}</b><small>Age {save.character.age+Math.floor((save.ageWeeks??0)/52)} · Year {save.year}</small></button><button className="delete-button" onClick={()=>{if(confirm('Delete this life permanently?'))void removeLife(save.id)}}>×</button></div>)}</section>}
  </>}</div>
}

import { useEffect, useState } from 'react'
import { useGameStore } from './game/store'
import type { CharacterSetup, Difficulty, Housing } from './game/types'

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
      <p className="fine-print">Your starting background includes EET studies at Kabwe Institute of Technology, an independent music journey and existing relationships. No career or success is guaranteed.</p>
      <button className="primary-button" disabled={!name.trim()} onClick={()=>onStart({name:name.trim(),stageName:stageName.trim(),city,age,startingMoney:money,housing,difficulty,educationStatus:'eet_student',relationshipStatus:'dating'})}>START MY LIFE <span>→</span></button>
    </section>
  </main>
}

function Dashboard() {
  const { game, doAction, nextWeek, resolveScenario } = useGameStore()
  const [custom, setCustom] = useState('')
  const [tab, setTab] = useState<'life'|'people'|'career'|'money'>('life')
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
  const tabs = [{id:'life',label:'Life',icon:'📖'},{id:'people',label:'People',icon:'👥'},{id:'career',label:'Career',icon:'🎯'},{id:'money',label:'Money',icon:'💰'}] as const
  return <main className="bitlife-shell">
    <header className="bitlife-topbar">
      <div className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE SIMULATOR</small></div></div>
      <span className="year-chip">{game.year}</span>
    </header>

    <section className="life-identity">
      <div className="identity-kicker">{game.character.city.toUpperCase()}, ZAMBIA · {game.character.difficulty.toUpperCase()}</div>
      <div className="identity-main"><div className="avatar-circle">{game.character.name.trim().charAt(0).toUpperCase()}</div><div><h1>{game.character.name}</h1><p>Age {age} · {game.character.stageName || 'Finding your path'}</p></div></div>
      <div className="identity-facts"><span>📍 {game.character.city}</span><span>📅 {game.year}</span><span>💵 K{cash.toLocaleString()}</span></div>
    </section>

    <section className="life-stats">
      {stats.map(stat=><div className="life-stat" key={stat.label}><div className="life-stat-top"><span>{stat.icon} {stat.label}</span><b>{stat.value}</b></div><div className="life-meter"><i className={stat.reverse?'reverse':''} style={{width:`${stat.value}%`}}/></div></div>)}
    </section>

    <nav className="life-tabs" aria-label="Life sections">
      {tabs.map(item=><button type="button" key={item.id} className={tab===item.id?'life-tab active':'life-tab'} onClick={()=>setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}
    </nav>

    {tab==='life'&&<div className="tab-content">
      {game.pendingScenario&&<section className="scenario-card"><div className="story-label">A LIFE EVENT NEEDS YOUR RESPONSE</div><div className="story-category">{game.pendingScenario.source}</div><h2>{game.pendingScenario.title}</h2><p>{game.pendingScenario.description}</p><div className="scenario-options">{game.pendingScenario.choices.map(choice=><button type="button" key={choice.id} onClick={()=>void resolveScenario(choice.id)}><b>{choice.label}</b><small>{choice.detail}</small><span>›</span></button>)}</div></section>}
      <section className="year-choice-panel">
        <div className="year-choice-heading"><div><span className="small-kicker">YOUR STORY</span><h2>What will you do this year?</h2></div><span className="choice-count">{game.actionsThisWeek}/3</span></div>
        <div className="choice-progress"><i style={{width:`${game.actionsThisWeek/3*100}%`}}/></div>
        <p className="muted-copy">Make up to three important decisions before moving into the next year. Every choice has consequences.</p>
        <div className="bitlife-actions">{game.weeklyChoices.map(choice=><button type="button" key={choice.id} className="bitlife-action" disabled={game.actionsThisWeek>=3||!!game.pendingScenario} onClick={()=>void doAction(choice.id)}><span className="bitlife-action-icon">{choice.title.split(' ')[0]}</span><span className="bitlife-action-copy"><b>{choice.title.substring(choice.title.indexOf(' ')+1)}</b><small>{choice.description}</small></span><span className="action-chevron">›</span></button>)}</div>
        <div className="custom-action-bitlife"><label className="field-label">Or do something else</label><textarea className="text-input" rows={2} value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Tell the story what you want to do..."/><button type="button" className="secondary-button" disabled={game.actionsThisWeek>=3||!!game.pendingScenario||!custom.trim()} onClick={()=>{void doAction('custom',custom);setCustom('')}}>MAKE IT HAPPEN</button></div>
      </section>

      {latest&&<section className="latest-story"><div className="story-label">LATEST STORY</div><div className="story-category">{latest.category} · {latest.year}</div><h3>{latest.title}</h3><p>{latest.description}</p><small>{latest.impact}</small></section>}

      <section className="life-feed"><div className="feed-heading"><h2>Your life story</h2><span>RECENT EVENTS</span></div>
        {game.events.slice(0,12).map(event=><article className="feed-event" key={event.id}><div className="feed-dot"/><div className="feed-body"><div className="feed-meta">{event.category} <span>·</span> {event.year} · Week {event.week}</div><b>{event.title}</b><p>{event.description}</p><small>{event.impact}</small></div></article>)}
      </section>
      <button type="button" className="age-up-button" disabled={game.actionsThisWeek<1||!!game.pendingScenario} onClick={()=>{setCustom('');void nextWeek()}}><span><b>AGE UP</b><small>Move forward one year · 52 weeks pass</small></span><strong>→</strong></button>
      <p className="autosave-note">● Your life saves automatically on this device.</p>
    </div>}

    {tab==='people'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">YOUR CIRCLE</span><h2>People in your life</h2><p>Relationships change with time, attention, trust and the choices you make.</p></section>
      {game.relationships.map(person=><article className="person-bitlife-card" key={person.id}><div className="person-bitlife-head"><div className="person-avatar">{person.name.charAt(0)}</div><div><b>{person.name}</b><small>{person.role} · {person.status}</small></div></div><div className="relationship-bars"><div><span>Closeness</span><b>{person.closeness}%</b><i><em style={{width:`${person.closeness}%`}}/></i></div><div><span>Trust</span><b>{person.trust}%</b><i><em style={{width:`${person.trust}%`}}/></i></div></div><p>{person.notes}</p>{person.memories.slice(-3).map((memory,i)=><small className="memory-line" key={i}>• {memory}</small>)}</article>)}
      {game.npcMemoryLog.slice(0,8).map((memory,i)=><p className="memory-line" key={i}>📌 {memory}</p>)}
    </div>}

    {tab==='career'&&<div className="tab-content">
      <section className="tab-intro"><span className="small-kicker">YOUR FUTURE</span><h2>Career & education</h2><p>You are not locked into one path. Your skills, reputation and opportunities shape what becomes possible.</p></section>
      <article className="career-bitlife-card"><h3>🎓 Education</h3><b>{game.education.programme}</b><p>{game.education.institution} · {game.education.status.replace('_',' ')}</p><div className="career-metrics"><span>Attendance <b>{game.education.attendance}%</b></span><span>Grades <b>{game.education.gradeAverage}%</b></span><span>Exam readiness <b>{game.education.examReadiness}%</b></span></div></article>
      <article className="career-bitlife-card"><h3>🎤 Music</h3><b>{game.musicIndustry.label} · {game.character.stageName || game.character.name}</b><p>{game.musicIndustry.studioSkill} studio skill · {game.musicIndustry.industryReputation} industry reputation</p><p>{game.musicIndustry.demos.length} demos · {game.musicIndustry.catalogue.length} releases · {game.followers.toLocaleString()} followers</p>{game.musicIndustry.catalogue.slice(0,4).map((release,i)=><small className="memory-line" key={i}>{release.title} · {release.streams.toLocaleString()} streams · K{release.totalRoyalties} royalties</small>)}</article>
      <article className="career-bitlife-card"><h3>⚽ Football</h3><b>{game.footballCareer.club || 'No club yet'}</b><p>{game.footballCareer.division} · {game.footballCareer.position}</p><div className="career-metrics"><span>Matches <b>{game.footballCareer.matches}</b></span><span>Goals <b>{game.footballCareer.goals}</b></span><span>Assists <b>{game.footballCareer.assists}</b></span></div><small className="memory-line">Contract: {game.footballCareer.contractWeeks} weeks · {game.footballCareer.fitnessStatus}</small></article>
      <article className="career-bitlife-card"><h3>🎬 Acting</h3><b>{game.actingCareer.currentProduction || 'No current production'}</b><p>{game.actingCareer.auditions} auditions · {game.actingCareer.roles} roles · {game.actingCareer.classes} classes</p><small className="memory-line">Credits: {game.actingCareer.credits.join(', ') || 'None yet'}</small></article>
    </div>}

    {tab==='money'&&<div className="tab-content">
      <section className="money-summary"><span className="small-kicker">FINANCIAL LIFE</span><h2>K{cash.toLocaleString()}</h2><p>Total available money</p><div className="money-columns"><span>Cash <b>K{game.finances.cash.toLocaleString()}</b></span><span>Bank <b>K{game.finances.bank.toLocaleString()}</b></span><span>Debt <b>K{game.finances.debt.toLocaleString()}</b></span></div></section>
      <article className="career-bitlife-card"><h3>💳 This year so far</h3><div className="career-metrics"><span>Income <b>K{game.finances.incomeThisWeek}</b></span><span>Expenses <b>K{game.finances.expensesThisWeek}</b></span><span>Savings <b>K{game.finances.savings}</b></span></div><p>Investments: K{game.finances.investments}</p></article>
      <article className="career-bitlife-card"><h3>🏠 Assets & property</h3><p>{game.businesses.filter(x=>x.owned).length} businesses · {game.properties.filter(x=>x.owned).length} properties · {game.vehicles.filter(x=>x.owned).length} vehicles</p>{game.finances.assets.map((asset,i)=><small className="memory-line" key={i}>• {asset}</small>)}{game.properties.filter(x=>x.owned).map((asset,i)=><small className="memory-line" key={'p'+i}>• {asset.name} · K{asset.value}</small>)}{game.vehicles.filter(x=>x.owned).map((asset,i)=><small className="memory-line" key={'v'+i}>• {asset.name} · K{asset.value}</small>)}</article>
      <article className="career-bitlife-card"><h3>📱 Social media</h3><b>{game.followers.toLocaleString()} followers</b>{game.socialPosts.slice(0,5).map((post,i)=><p className="social-post-line" key={i}>“{post.text}” · {post.likes} likes · {post.comments} comments</p>)}</article>
    </div>}
  </main>
}

export default function App() {
  const { game, startLife, refreshSaves, saves, continueLife, removeLife } = useGameStore()
  const [showCreator,setShowCreator] = useState(false)
  useEffect(()=>{void refreshSaves()},[refreshSaves])
  if(game) return <Dashboard/>
  return <div className="home-shell">{showCreator?<CharacterCreator onStart={setup=>void startLife(setup)}/>:<>
    <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
    <section className="hero"><p className="eyebrow">A REALISTIC LIFE SIMULATION RPG</p><h1>One life.<br/><em>No guaranteed endings.</em></h1><p>Live your life. Make decisions, build relationships, find work, chase dreams, face random events and discover where your story takes you.</p><button className="primary-button" onClick={()=>setShowCreator(true)}>START A NEW LIFE <span>→</span></button><div className="hero-foot">ZAMBIA · OFFLINE-FIRST · ONE TURN = ONE YEAR</div></section>
    {saves.length>0&&<section className="saved-list"><h2>Continue a life</h2>{saves.map(save=><div className="saved-row" key={save.id}><button onClick={()=>void continueLife(save.id)}><b>{save.character.name}</b><small>Age {save.character.age+Math.floor((save.ageWeeks??0)/52)} · Year {save.year}</small></button><button className="delete-button" onClick={()=>{if(confirm('Delete this life permanently?'))void removeLife(save.id)}}>×</button></div>)}</section>}
  </>}</div>
}

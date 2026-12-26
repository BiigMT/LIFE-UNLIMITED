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
  const { game, doAction, nextWeek } = useGameStore()
  const [custom, setCustom] = useState('')
  if (!game) return null
  const age = game.character.age + Math.floor(game.ageWeeks/52)
  const totalMoney = game.finances.cash + game.finances.bank
  const latest = game.events[0]
  const statRows = [['Health',game.stats.health],['Energy',game.stats.energy],['Mood',game.stats.mood],['Fitness',game.stats.fitness],['Stress',game.stats.stress],['Education',game.stats.education],['Music',game.stats.music],['Football',game.stats.football],['Acting',game.stats.acting],['Social',game.stats.social]] as const
  return <main className="game-shell">
    <header className="game-header"><div className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>THE LONG GAME · ZAMBIA</small></div></div><span className="difficulty-tag">{game.character.difficulty.toUpperCase()}</span></header>
    <section className="welcome-panel"><div className="eyebrow">{game.character.city.toUpperCase()}, ZAMBIA · YEAR {game.year} · WEEK {game.week}</div><h1>{game.character.name}<span>, age {age}</span></h1>{game.character.stageName&&<p className="stage-name">Artist identity: {game.character.stageName}</p>}<p>One week at a time. Your future is not decided yet.</p><div className="money-line"><span>TOTAL AVAILABLE MONEY</span><strong>K{totalMoney.toLocaleString()}</strong></div><div className="sub-meta">Cash K{game.finances.cash.toLocaleString()} <span>•</span> Bank K{game.finances.bank.toLocaleString()} <span>•</span> Debt K{game.finances.debt.toLocaleString()}</div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Life status</h2><span>WEEKLY CHECK-IN</span></div><div className="stats-grid">{statRows.map(([label,value])=><div className="stat" key={label}><div><span>{label}</span><b>{value}</b></div><div className="meter"><i style={{width:`${value}%`}}/></div></div>)}</div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Education & direction</h2><span>NO CAREER LOCK-IN</span></div><div className="info-panel"><b>{game.education.programme}</b><p>{game.education.institution} · {game.education.status.replace('_',' ')}</p><small>Attendance {game.education.attendance}% · Grade average {game.education.gradeAverage}% · Exam readiness {game.education.examReadiness}%</small><div className="career-tags">{game.careers.map(c=><span key={c.field}>{c.field}: {c.level}</span>)}</div></div></section>
    <section className="stats-panel"><div className="section-heading"><h2>People in your life</h2><span>RELATIONSHIPS</span></div><div className="relationship-grid">{game.relationships.map(r=><article className="person-card" key={r.id}><b>{r.name}</b><small>{r.role} · {r.status}</small><div className="person-meters"><span>Closeness {r.closeness}/100</span><span>Trust {r.trust}/100</span></div></article>)}</div></section>

    <section className="stats-panel"><div className="section-heading"><h2>Music industry</h2><span>YOUNG MT · INDEPENDENT</span></div><div className="info-panel"><b>{game.musicIndustry.label}</b><p>Studio skill {game.musicIndustry.studioSkill}/100 · Industry reputation {game.musicIndustry.industryReputation}/100</p><small>{game.musicIndustry.demos.length} demo(s) ready · {game.musicIndustry.catalogue.length} release(s) · Rival: {game.musicIndustry.rival || 'No known rival'}</small>{game.musicIndustry.dealOffer && <p>Deal offer: {game.musicIndustry.dealOffer}</p>}<div className="career-tags">{game.musicIndustry.catalogue.slice(0,4).map((release,i)=><span key={i}>{release.title} · {release.streams} streams · K{release.totalRoyalties} royalties</span>)}</div></div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Football career</h2><span>PLAYER PATH</span></div><div className="info-panel"><b>{game.footballCareer.club || 'Unattached · no club'}</b><p>{game.footballCareer.division} · {game.footballCareer.position}</p><small>{game.footballCareer.matches} matches · {game.footballCareer.goals} goals · {game.footballCareer.assists} assists · {game.footballCareer.injuries} injuries</small><p>Contract: {game.footballCareer.contractWeeks} weeks · Wage: K{game.footballCareer.wage}/match · Fitness: {game.footballCareer.fitnessStatus}</p><small>Transfer approaches: {game.footballCareer.transferOffers.join(', ') || 'None'} · Previous clubs: {game.footballCareer.transferHistory.join(' / ') || 'None'}</small></div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Acting & film</h2><span>SCREEN CREDITS</span></div><div className="info-panel"><b>{game.actingCareer.currentProduction || 'No current production'}</b><p>{game.actingCareer.auditions} auditions · {game.actingCareer.roles} roles · {game.actingCareer.classes} practice sessions</p><small>Total acting earnings: K{game.actingCareer.totalEarnings}</small><div className="career-tags">{game.actingCareer.credits.map((credit,i)=><span key={i}>{credit}</span>)}</div></div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Business & assets</h2><span>OWNERSHIP</span></div><div className="info-panel"><b>{game.businesses.filter(b=>b.owned).length} active business(es)</b><p>{game.properties.filter(p=>p.owned).length} property asset(s) · {game.vehicles.filter(v=>v.owned).length} vehicle(s)</p><small>Businesses have operating costs. Vehicles incur weekly running costs. Property income depends on rental assets.</small><div className="career-tags">{game.businesses.filter(b=>b.owned).map((b,i)=><span key={i}>{b.name} · weekly costs K{b.weeklyCosts}</span>)}{game.properties.filter(p=>p.owned).map((p,i)=><span key={'p'+i}>{p.name} · K{p.value}</span>)}{game.vehicles.filter(v=>v.owned).map((v,i)=><span key={'v'+i}>{v.name} · running K{v.weeklyRunningCost}/week</span>)}</div></div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Social life & memories</h2><span>PEOPLE REMEMBER</span></div><div className="info-panel"><b>Recent social activity</b>{game.socialPosts.slice(0,3).map((post,i)=><p key={i}>“{post.text}” · {post.likes} likes · {post.comments} comments · +{post.followersGained} followers</p>)}<small>{game.travelHistory.length ? 'Recent travel: '+game.travelHistory.slice(0,4).join(', ') : 'No trips recorded yet.'}</small>{game.npcMemoryLog.slice(0,4).map((memory,i)=><p key={'m'+i}>{memory}</p>)}</div></section>
    <section className="actions-panel"><div className="section-heading"><h2>Choose this week's focus</h2><span>{game.actionsThisWeek ? 'DECISION MADE' : 'ONE MAIN ACTION'}</span></div><p className="section-hint">Choose one direction for this week. Results are uncertain and some consequences may take time to appear.</p><div className="action-grid">{game.weeklyChoices.map(choice=><button type="button" key={choice.id} className="action-card" disabled={game.actionsThisWeek>=1} onClick={()=>void doAction(choice.id)}><span className="action-icon">{choice.title.split(' ')[0]}</span><b>{choice.title.substring(choice.title.indexOf(' ')+1)}</b><small>{choice.description}</small></button>)}</div><div className="custom-action"><label className="field-label">Or describe your own action</label><textarea className="text-input" rows={2} value={custom} onChange={e=>setCustom(e.target.value)} placeholder="What do you want to do this week?"/><button type="button" className="secondary-button" disabled={game.actionsThisWeek>=1||!custom.trim()} onClick={()=>void doAction('custom',custom)}>DO CUSTOM ACTION</button></div>
      {latest&&<section className="outcome-panel" aria-live="polite"><div className="outcome-label">LATEST DEVELOPMENT</div><b>{latest.title}</b><p>{latest.description}</p><small>{latest.impact}</small></section>}
      <button type="button" className="next-day-button" disabled={game.actionsThisWeek<1} onClick={()=>{setCustom('');void nextWeek()}}>END WEEK & CONTINUE <span>→</span></button>
    </section>
    <section className="stats-panel"><div className="section-heading"><h2>Money & possessions</h2><span>FINANCIAL RECORD</span></div><div className="info-panel finance-grid"><span>Income this week <b>K{game.finances.incomeThisWeek}</b></span><span>Expenses this week <b>K{game.finances.expensesThisWeek}</b></span><span>Savings <b>K{game.finances.savings}</b></span><span>Investments <b>K{game.finances.investments}</b></span><span>Followers <b>{game.followers.toLocaleString()}</b></span><span>Achievements <b>{game.achievements.length}</b></span></div><p className="asset-line">Assets: {game.finances.assets.join(' · ')}</p></section>
    <section className="journal-panel"><div className="section-heading"><h2>Life journal</h2><span>RECENT HISTORY</span></div>{game.events.slice(0,10).map(event=><article className="journal-entry" key={event.id}><div className="journal-date">W{event.week} · {event.year}</div><div><b>{event.title}</b><p>{event.description}</p><small>{event.impact}</small></div></article>)}</section>
    <p className="save-note"><span className="save-dot"/> Progress saves automatically on this device. One turn equals one week.</p>
  </main>
}

export default function App() {
  const { game, startLife, refreshSaves, saves, continueLife, removeLife } = useGameStore()
  const [showCreator,setShowCreator] = useState(false)
  useEffect(()=>{void refreshSaves()},[refreshSaves])
  if(game) return <Dashboard/>
  return <div className="home-shell">{showCreator?<CharacterCreator onStart={setup=>void startLife(setup)}/>:<>
    <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
    <section className="hero"><p className="eyebrow">A REALISTIC LIFE SIMULATION RPG</p><h1>One life.<br/><em>No guaranteed endings.</em></h1><p>Build your future through education, work, music, football, acting, relationships and difficult choices. The world does not revolve around you.</p><button className="primary-button" onClick={()=>setShowCreator(true)}>START A NEW LIFE <span>→</span></button><div className="hero-foot">ZAMBIA · OFFLINE-FIRST · ONE TURN = ONE WEEK</div></section>
    {saves.length>0&&<section className="saved-list"><h2>Continue a life</h2>{saves.map(save=><div className="saved-row" key={save.id}><button onClick={()=>void continueLife(save.id)}><b>{save.character.name}</b><small>Age {save.character.age+Math.floor((save.ageWeeks??0)/52)} · {save.year} Week {save.week??1}</small></button><button className="delete-button" onClick={()=>{if(confirm('Delete this life permanently?'))void removeLife(save.id)}}>×</button></div>)}</section>}
  </>}</div>
}

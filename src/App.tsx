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
  const [tab, setTab] = useState<'life'|'education'|'people'|'music'|'football'|'acting'|'money'|'social'>('life')
  const [socialApp, setSocialApp] = useState<'home'|'instagram'|'x'|'tiktok'|'youtube'|'facebook'|'spotify'>('home')
  const [socialDraft, setSocialDraft] = useState('')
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
    {id:'education',label:'Education',icon:'🎓'},
    {id:'people',label:'People',icon:'👥'},
    {id:'music',label:'Music',icon:'🎤'},
    {id:'football',label:'Football',icon:'⚽'},
    {id:'acting',label:'Acting',icon:'🎬'},
    {id:'money',label:'Money',icon:'💰'},
    {id:'social',label:'Social',icon:'📱'},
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
      <span className="year-chip">WEEK {game.week} / 52</span>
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

    {tab==='social'&&<div className="tab-content social-page">
      <section className="tab-intro"><span className="small-kicker">YOUR DIGITAL LIFE</span><h2>Social world</h2><p>Check your public image, see what people are talking about, follow your music journey and share updates. The world keeps posting even when you are offline.</p></section>
      <section className="social-profile-strip"><div className="social-profile-avatar">{(game.character.stageName||game.character.name).charAt(0).toUpperCase()}</div><div><b>{game.character.stageName||game.character.name}</b><small>@{(game.character.stageName||game.character.name).toLowerCase().replace(/[^a-z0-9]/g,'')}</small><span>{game.followers.toLocaleString()} total audience · {game.socialPosts.length} posts</span></div></section>
      <div className="social-app-grid">
        {[['instagram','◎','Instagram','#e65c9c'],['x','𝕏','X / Twitter','#e7edf1'],['tiktok','♪','TikTok','#53e5db'],['youtube','▶','YouTube','#ff5555'],['facebook','f','Facebook','#5798ff'],['spotify','≋','Spotify','#25d879']].map(([id,icon,name,color])=><button type="button" key={id} className={socialApp===id?'social-app selected':'social-app'} onClick={()=>setSocialApp(id as typeof socialApp)}><span style={{color}}>{icon}</span><b>{name}</b></button>)}
      </div>
      <section className="social-network-panel">
        <div className="social-network-head"><div><span className="small-kicker">{socialApp==='home'?'YOUR SOCIAL FEED':socialApp.toUpperCase()}</span><h3>{socialApp==='home'?'What is happening?':socialApp==='x'?'Latest posts':socialApp==='spotify'?'Music & listening':'Your feed'}</h3></div><button type="button" onClick={()=>setSocialApp('home')}>HOME</button></div>
        {socialApp==='home'&&<div className="social-network-stats"><div><b>{game.followers.toLocaleString()}</b><small>Combined followers</small></div><div><b>{game.musicIndustry.catalogue.reduce((sum,item)=>sum+item.streams,0).toLocaleString()}</b><small>Music streams</small></div><div><b>{game.socialPosts.reduce((sum,item)=>sum+item.likes,0).toLocaleString()}</b><small>Total likes</small></div></div>}
        {socialApp==='spotify'&&<article className="social-feed-post"><div className="social-post-author">♫ SOUNDIFY <small>Music profile</small></div><b>Your artist catalogue</b><p>{game.musicIndustry.catalogue.length?game.musicIndustry.catalogue.map(track=>track.title+' · '+track.streams.toLocaleString()+' streams').join(' / '):'You have not released music yet. Record and release tracks to build your catalogue.'}</p></article>}
        {game.socialPosts.filter(post=>socialApp==='home'||socialApp==='instagram'||socialApp==='x'||socialApp==='tiktok'||socialApp==='youtube'||socialApp==='facebook').map((post,i)=><article className="social-feed-post own-post" key={i}><div className="social-post-author"><span className="mini-avatar">{(game.character.stageName||game.character.name).charAt(0)}</span><div><b>{game.character.stageName||game.character.name}</b><small>@{socialApp==='x'?'': '· '}Week {post.week}, {post.year}</small></div><span className="own-tag">YOU</span></div><p>{post.text}</p><div className="social-post-reactions"><span>♡ {post.likes.toLocaleString()}</span><span>▢ {post.comments.toLocaleString()} comments</span><span>↗ {post.followersGained} new</span></div></article>)}
        {socialApp!=='spotify'&&<><div className="social-section-label">AROUND YOU</div>
        {game.events.slice(0,5).map((event,i)=><article className="social-feed-post world-post" key={event.id}><div className="social-post-author"><span className="mini-avatar world-avatar">{event.category.charAt(0)}</span><div><b>{i===0?'Kabwe Updates':event.category==='Music'?'Zed Music Watch':event.category==='Football'?'Local Football Hub':'Your community'}</b><small>Community update · {event.week}/{event.year}</small></div></div><b>{event.title}</b><p>{event.description}</p><div className="social-post-reactions"><span>♡ {12+i*17}</span><span>◯ {2+i*3} comments</span><span>↗ Share</span></div></article>)}</>}
        {socialApp!=='spotify'&&<div className="social-compose"><label>Share something with your audience</label><textarea className="text-input" rows={3} value={socialDraft} onChange={e=>setSocialDraft(e.target.value)} placeholder="What's happening in your life? A new song, a thought, a moment..."/><button type="button" className="primary-button" disabled={!socialDraft.trim()||game.actionsThisWeek>=3||!!game.pendingScenario} onClick={()=>{void doAction('social_post',socialDraft);setSocialDraft('')}}>PUBLISH POST <span>↗</span></button><small>Publishing uses one of your three weekly activity slots. Reactions are simulated and not guaranteed.</small></div>}
      </section>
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

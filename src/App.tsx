import { useEffect, useState } from 'react'
import { useGameStore } from './game/store'
import type { Aspiration, CharacterSetup, Difficulty, Housing, LifeAction } from './game/types'

const zambianCities = ['Lusaka', 'Kitwe', 'Ndola', 'Kabwe', 'Livingstone', 'Chipata', 'Solwezi', 'Mansa', 'Kasama', 'Chingola']

const moneyOptions = [
  { label: 'Starting from zero', value: 0 },
  { label: 'K500 — barely getting by', value: 500 },
  { label: 'K2,500 — a little breathing room', value: 2500 },
  { label: 'K10,000 — family support or savings', value: 10000 },
]

const actions: { id: LifeAction; title: string; detail: string; icon: string }[] = [
  { id: 'college_search', title: 'Explore education', detail: 'Research colleges, programmes and bursaries.', icon: '🎓' },
  { id: 'casual_work', title: 'Look for casual work', detail: 'Try to earn money. Work is not guaranteed.', icon: '💼' },
  { id: 'music_practice', title: 'Develop music', detail: 'Practise and build your craft.', icon: '🎧' },
  { id: 'football_training', title: 'Train football', detail: 'Improve fitness and football ability.', icon: '⚽' },
  { id: 'network', title: 'Meet people', detail: 'Build contacts and social confidence.', icon: '🤝' },
  { id: 'rest', title: 'Rest and recover', detail: 'Restore energy and improve your mood.', icon: '🛌' },
]

function CharacterCreator({ onStart }: { onStart: (setup: CharacterSetup) => void }) {
  const [name, setName] = useState('')
  const [age, setAge] = useState(18)
  const [city, setCity] = useState('Lusaka')
  const [money, setMoney] = useState(0)
  const [housing, setHousing] = useState<Housing>('family_home')
  const [aspiration, setAspiration] = useState<Aspiration>('stability')
  const [difficulty, setDifficulty] = useState<Difficulty>('realistic')

  return <main className="creator-shell">
    <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
    <section className="creator-card">
      <p className="eyebrow">CHAPTER 01 · THE BEGINNING</p>
      <h1>Your story starts<br /><em>after Grade 12.</em></h1>
      <p className="intro">The exams are behind you. The future is uncertain. No admission, job, money or success is waiting for you automatically.</p>
      <label className="field-label">What is your character's name?</label>
      <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a name" maxLength={24} />
      <label className="field-label">Where in Zambia does your story begin?</label>
      <select className="text-input" value={city} onChange={(e) => setCity(e.target.value)}>{zambianCities.map((place) => <option key={place} value={place}>{place}</option>)}</select>
      <div className="two-fields">
        <div><label className="field-label">Starting age</label><select className="text-input" value={age} onChange={(e) => setAge(Number(e.target.value))}>{[17,18,19,20,21,22,23,24,25].map((n) => <option key={n} value={n}>{n} years old</option>)}</select></div>
        <div><label className="field-label">Difficulty</label><select className="text-input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}><option value="relaxed">Relaxed</option><option value="realistic">Realistic</option><option value="hardcore">Hardcore</option></select></div>
      </div>
      <label className="field-label">Starting finances</label>
      <select className="text-input" value={money} onChange={(e) => setMoney(Number(e.target.value))}>{moneyOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      <label className="field-label">Where are you staying?</label>
      <div className="choice-grid">
        <button className={housing === 'family_home' ? 'choice selected' : 'choice'} onClick={() => setHousing('family_home')}><b>Family home</b><small>No rent, but less independence</small></button>
        <button className={housing === 'shared_room' ? 'choice selected' : 'choice'} onClick={() => setHousing('shared_room')}><b>Shared room</b><small>Lower rent, shared space</small></button>
        <button className={housing === 'own_room' ? 'choice selected' : 'choice'} onClick={() => setHousing('own_room')}><b>Own room</b><small>More privacy, higher costs</small></button>
      </div>
      <label className="field-label">What are you hoping to build?</label>
      <select className="text-input" value={aspiration} onChange={(e) => setAspiration(e.target.value as Aspiration)}>
        <option value="stability">A stable life</option><option value="education">Education and qualifications</option><option value="music">A music career</option><option value="football">A football career</option><option value="business">Business and wealth</option><option value="creative">A creative career</option>
      </select>
      <button className="primary-button" disabled={!name.trim()} onClick={() => onStart({ name: name.trim(), city, age, startingMoney: money, housing, aspiration, difficulty })}>CREATE MY LIFE <span>→</span></button>
      <p className="fine-print">Zambia · January 2027 · Offline-first · Your choices shape what happens next</p>
    </section>
  </main>
}

function Dashboard() {
  const { game, doAction, nextDay } = useGameStore()
  if (!game) return null
  const housingLabel = game.character.housing === 'family_home' ? 'Family home' : game.character.housing === 'shared_room' ? 'Shared room' : 'Own room'
  const statRows = [
    ['Health', game.stats.health], ['Energy', game.stats.energy], ['Mood', game.stats.mood],
    ['Education', game.stats.education], ['Music', game.stats.music], ['Football', game.stats.football],
    ['Social', game.stats.social], ['Reputation', game.stats.reputation],
  ]
  return <main className="game-shell">
    <header className="game-header"><div className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>THE LONG GAME</small></div></div><span className="difficulty-tag">{game.character.difficulty.toUpperCase()}</span></header>
    <section className="welcome-panel"><div className="eyebrow">{game.character.city.toUpperCase()}, ZAMBIA · {new Date(game.year, game.month - 1, game.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div><h1>{game.character.name}<span>, age {game.character.age + Math.floor((game.year - 2027) + (game.month - 1) / 12)}</span></h1><p>Grade 12 is behind you. Your next chapter is still unwritten.</p><div className="money-line"><span>AVAILABLE CASH</span><strong>K{game.money.toLocaleString('en-US')}</strong></div><div className="sub-meta">{housingLabel} <span>•</span> {game.character.aspiration.replace('_', ' ')}</div></section>
    <section className="stats-panel"><div className="section-heading"><h2>Your condition</h2><span>LIVE STATUS</span></div><div className="stats-grid">{statRows.map(([label, value]) => <div className="stat" key={label as string}><div><span>{label}</span><b>{value as number}</b></div><div className="meter"><i style={{ width: `${value}%` }} /></div></div>)}</div></section>
    <section className="actions-panel"><div className="section-heading"><h2>What will you do today?</h2><span>{game.actionsToday}/2 ACTIONS</span></div><div className="action-grid">{actions.map((action) => <button type="button" key={action.id} className="action-card" disabled={game.actionsToday >= 2 || (action.id !== 'rest' && game.stats.energy < 8)} onClick={() => { void doAction(action.id) }}><span className="action-icon">{action.icon}</span><b>{action.title}</b><small>{action.detail}</small></button>)}</div><section className="outcome-panel" aria-live="polite"><div className="outcome-label">LATEST RESULT</div>{game.events[0] && <><b>{game.events[0].title}</b><p>{game.events[0].description}</p><small>{game.events[0].impact}</small></>}{game.actionsToday >= 2 && <strong className="day-limit">You've used both actions today. End the day to continue.</strong>}</section><button type="button" className="next-day-button" onClick={() => { void nextDay() }}>END DAY & CONTINUE <span>→</span></button></section>
    <section className="journal-panel"><div className="section-heading"><h2>Life journal</h2><span>RECENT EVENTS</span></div>{game.events.slice(0, 6).map((event) => <article className="journal-entry" key={event.id}><div className="journal-date">DAY {event.day}</div><div><b>{event.title}</b><p>{event.description}</p><small>{event.impact}</small></div></article>)}</section>
    <p className="save-note"> <span className="save-dot" /> Progress saves automatically on this device.</p>
  </main>
}

export default function App() {
  const { game, startLife, refreshSaves, saves, continueLife, removeLife } = useGameStore()
  const [showCreator, setShowCreator] = useState(false)
  useEffect(() => { void refreshSaves() }, [refreshSaves])
  if (game) return <Dashboard />
  return <div className="home-shell">
    {showCreator ? <CharacterCreator onStart={(setup) => void startLife(setup)} /> : <>
      <header className="brand"><span className="brand-mark">LU</span><div><b>LIFE UNLIMITED</b><small>YOUR LIFE. YOUR CONSEQUENCES.</small></div></header>
      <section className="hero"><p className="eyebrow">A LIFE SIMULATION RPG</p><h1>There are no<br /><em>guaranteed endings.</em></h1><p>Build a life from the ground up. Make decisions, face setbacks, find opportunities and live with the consequences.</p><button className="primary-button" onClick={() => setShowCreator(true)}>START A NEW LIFE <span>→</span></button><div className="hero-foot">SET IN ZAMBIA · BUILT FOR THE LONG RUN</div></section>
      {saves.length > 0 && <section className="saved-list"><h2>Continue a life</h2>{saves.map((save) => <div className="saved-row" key={save.id}><button onClick={() => void continueLife(save.id)}><b>{save.character.name}</b><small>Age {save.character.age} · K{save.money.toLocaleString()} · {save.year}-{String(save.month).padStart(2, '0')}-{String(save.day).padStart(2, '0')}</small></button><button className="delete-button" onClick={() => { if (confirm('Delete this life permanently?')) void removeLife(save.id) }}>×</button></div>)}</section>}
    </>}
  </div>
}

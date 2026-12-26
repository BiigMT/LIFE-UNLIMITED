import { useMemo, useState } from 'react'
import type { GameState } from './types'

export type TransportMode = 'bus' | 'plane'
export type ZambiaRoute = { from:string; to:string; mode:TransportMode; fare:number; travelMinutes:number; label:string; duration:string; source:string; sourceUrl:string; note?:string }

export const ZAMBIA_CITIES = [
  {name:'Mwinilunga',x:15,y:23},{name:'Solwezi',x:27,y:34},{name:'Kasama',x:77,y:17},
  {name:'Mpulungu',x:82,y:8},{name:'Mansa',x:68,y:31},{name:'Nakonde',x:92,y:21},
  {name:'Chipata',x:87,y:50},{name:'Lundazi',x:96,y:42},{name:'Petauke',x:83,y:58},
  {name:'Mongu',x:15,y:57},{name:'Lusaka',x:54,y:63},{name:'Kabwe',x:53,y:49},
  {name:'Kapiri Mposhi',x:55,y:39},{name:'Ndola',x:68,y:43},{name:'Kitwe',x:65,y:37},
  {name:'Chingola',x:59,y:31},{name:'Livingstone',x:50,y:91},{name:'Choma',x:53,y:79},
  {name:'Mazabuka',x:52,y:72},{name:'Kafue',x:55,y:68},{name:'Kalumbila',x:22,y:29},
  {name:'Mfuwe',x:93,y:58},{name:'Mufulira',x:70,y:33},{name:'Luanshya',x:70,y:39},
] as const

// Fare snapshots, not a live quote. Bus fares are one-way; Proflight published air fares
// are return fares. Flight ZMW conversions use Bank of Zambia's 24 Dec 2026 mid-rate: 22.7279.
export const ZAMBIA_ROUTES: ZambiaRoute[] = [
  {from:'Kabwe',to:'Lusaka',mode:'bus',fare:250,travelMinutes:120,label:'PostBus',duration:'30 min–3 hr',source:'Tiyeni',sourceUrl:'https://tiyeni.co.zm/bus-tickets/lusaka-to-kabwe',note:'Published Lusaka–Kabwe fare; same corridor, direction-normalised for gameplay.'},
  {from:'Lusaka',to:'Kabwe',mode:'bus',fare:250,travelMinutes:120,label:'PostBus',duration:'30 min–3 hr',source:'Tiyeni',sourceUrl:'https://tiyeni.co.zm/bus-tickets/lusaka-to-kabwe'},
  {from:'Lusaka',to:'Kitwe',mode:'bus',fare:370.80,travelMinutes:377,label:'Isuwilo (lowest listed, service fee included)',duration:'about 6 hr 17 min',source:'Pamwela · 26 Dec 2026',sourceUrl:'https://www.pamwela.co.zm/guest-search.php?from=Lusaka&to=Kitwe'},
  {from:'Kitwe',to:'Lusaka',mode:'bus',fare:370.80,travelMinutes:377,label:'Isuwilo (lowest listed, service fee included)',duration:'about 6 hr 17 min',source:'Pamwela · 26 Dec 2026',sourceUrl:'https://www.pamwela.co.zm/guest-search.php?from=Lusaka&to=Kitwe'},
  {from:'Lusaka',to:'Livingstone',mode:'bus',fare:442.90,travelMinutes:450,label:'Power Tools (from)',duration:'about 7–8 hr',source:'Pamwela',sourceUrl:'https://pamwela.co.zm/guest-search.php?from=Lusaka&to=Livingstone'},
  {from:'Livingstone',to:'Lusaka',mode:'bus',fare:442.90,travelMinutes:450,label:'Power Tools (from)',duration:'about 7–8 hr',source:'Pamwela',sourceUrl:'https://pamwela.co.zm/guest-search.php?from=Lusaka&to=Livingstone'},
  {from:'Lusaka',to:'Solwezi',mode:'bus',fare:504.70,travelMinutes:600,label:'Isuwilo (from)',duration:'about 9–10 hr',source:'Pamwela',sourceUrl:'https://pamwela.co.zm/guest-search.php?from=Lusaka&to=Solwezi'},
  {from:'Solwezi',to:'Lusaka',mode:'bus',fare:504.70,travelMinutes:600,label:'Isuwilo (from)',duration:'about 9–10 hr',source:'Pamwela',sourceUrl:'https://pamwela.co.zm/guest-search.php?from=Lusaka&to=Solwezi'},
  {from:'Ndola',to:'Lusaka',mode:'bus',fare:330,travelMinutes:300,label:'Indicative fare',duration:'about 4–5 hr',source:'Kuheta · current indicative fare',sourceUrl:'https://www.pamwela.co.zm/guest-search.php?from=Ndola&sort=price&to=Lusaka'},
  {from:'Lusaka',to:'Ndola',mode:'bus',fare:330,travelMinutes:300,label:'Indicative fare',duration:'about 4–5 hr',source:'Kuheta · current indicative fare',sourceUrl:'https://www.pamwela.co.zm/guest-search.php?from=Ndola&sort=price&to=Lusaka'},
  {from:'Kitwe',to:'Ndola',mode:'bus',fare:50,travelMinutes:135,label:'Bus (indicative)',duration:'about 2 hr 15 min',source:'TraZam',sourceUrl:'https://trazam.com/',note:'Indicative fare shown by route listing.'},
  {from:'Ndola',to:'Kitwe',mode:'bus',fare:50,travelMinutes:135,label:'Bus (indicative)',duration:'about 2 hr 15 min',source:'TraZam',sourceUrl:'https://trazam.com/',note:'Indicative fare shown by route listing.'},
  {from:'Lusaka',to:'Ndola',mode:'plane',fare:7341,travelMinutes:45,label:'Proflight Zambia · return (sample fare)',duration:'flight',source:'Proflight + BoZ · 24 Dec 2026',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$323 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Ndola',to:'Lusaka',mode:'plane',fare:7341,travelMinutes:45,label:'Proflight Zambia · return',duration:'flight',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-ndola-nla/',note:'US$323 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Lusaka',to:'Livingstone',mode:'plane',fare:8228,travelMinutes:70,label:'Proflight Zambia · return (sample fare)',duration:'flight',source:'Proflight + BoZ · 24 Dec 2026',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$362 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Livingstone',to:'Lusaka',mode:'plane',fare:8228,travelMinutes:70,label:'Proflight Zambia · return',duration:'flight',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$362 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Lusaka',to:'Solwezi',mode:'plane',fare:12069,travelMinutes:75,label:'Proflight Zambia · return (sample fare)',duration:'flight',source:'Proflight + BoZ · 24 Dec 2026',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$531 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Solwezi',to:'Lusaka',mode:'plane',fare:12069,travelMinutes:75,label:'Proflight Zambia · return',duration:'flight',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/',note:'US$297 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Lusaka',to:'Mansa',mode:'plane',fare:11091,travelMinutes:75,label:'Proflight Zambia · return (sample fare)',duration:'via Ndola / selected days',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/',note:'US$488 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Mansa',to:'Lusaka',mode:'plane',fare:11091,travelMinutes:75,label:'Proflight Zambia · return',duration:'via Ndola / selected days',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/',note:'US$488 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Lusaka',to:'Kasama',mode:'plane',fare:7682,travelMinutes:90,label:'Proflight Zambia · return (sample fare)',duration:'selected days',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$338 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Kasama',to:'Lusaka',mode:'plane',fare:7682,travelMinutes:90,label:'Proflight Zambia · return',duration:'selected days',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$338 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Lusaka',to:'Mfuwe',mode:'plane',fare:12703,travelMinutes:90,label:'Proflight Zambia · return (sample fare)',duration:'flight',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$559 return × ZMW22.7279/USD; published sample fare.'},
  {from:'Mfuwe',to:'Lusaka',mode:'plane',fare:12703,travelMinutes:90,label:'Proflight Zambia · return',duration:'flight',source:'Proflight + BoZ',sourceUrl:'https://proflight-zambia.com/flights/flights-from-lusaka/',note:'US$559 return × ZMW22.7279/USD; published sample fare.'},
]

export function buyZambiaTicket(state:GameState, route:ZambiaRoute):GameState {
  if (state.character.city!==route.from || state.worldTravel || state.worldActivity) return state
  const hasReturn=route.mode==='plane' && state.returnTicketTo===route.to
  const fare=hasReturn?0:route.fare
  const total=state.finances.cash+state.finances.bank
  if(total<fare)return state
  const cashSpent=Math.min(state.finances.cash,fare)
  const bankSpent=fare-cashSpent
  const next={...state,
    returnTicketTo:route.mode==='plane'&&!hasReturn?route.from:undefined,
    worldTravel:{destination:route.to,remainingMinutes:route.travelMinutes,paidFare:0},
    finances:{...state.finances,cash:state.finances.cash-cashSpent,bank:state.finances.bank-bankSpent,expensesThisWeek:state.finances.expensesThisWeek+fare},
    travelHistory:[`${route.mode.toUpperCase()} ${route.from} → ${route.to} · ${fare===0?'RETURN TICKET':`K${fare.toLocaleString()}`}`,...(state.travelHistory||[])].slice(0,100),
    updatedAt:Date.now()}
  return next
}

export default function ZambiaTravel({game,onBuy}:{game:GameState;onBuy:(route:ZambiaRoute)=>void}) {
  const [destination,setDestination]=useState('')
  const [mode,setMode]=useState<TransportMode>('bus')
  const options=useMemo(()=>ZAMBIA_ROUTES.filter(r=>r.from===game.character.city&&r.mode===mode),[game.character.city,mode])
  const selected=options.find(r=>r.to===destination)
  const hasReturn=!!selected&&selected.mode==='plane'&&game.returnTicketTo===selected.to
  const payable=selected?(hasReturn?0:selected.fare):0
  const current=ZAMBIA_CITIES.find(c=>c.name===game.character.city)
  const points=ZAMBIA_CITIES.map(c=>({...c,x:20+c.x*2.65,y:20+c.y*4.7}))
  const outline='20,20 160,20 190,55 230,45 270,75 280,130 260,180 280,235 245,285 220,360 175,440 115,470 80,440 60,380 30,350 40,300 15,250 25,190 10,135'
  return <section className="zambia-travel">
    <div className="feed-heading"><h2>Travel across Zambia</h2><span>INTERCITY NETWORK</span></div>
    <div className="zambia-map-wrap"><svg viewBox="0 0 310 490" role="img" aria-label="Stylised map of Zambia with major towns">
      <polygon points={outline} fill="#536f56" stroke="#a4bd91" strokeWidth="3" />
      <path d="M28 200 L120 275 L175 235 L205 290 L235 365 M120 275 L155 340 L175 405 M120 275 L100 180 L185 125 L220 190 M155 340 L95 390" fill="none" stroke="#d7c89a" strokeWidth="2" strokeDasharray="5 5" opacity=".65"/>
      {points.map(p=><g key={p.name} transform={`translate(${p.x} ${p.y})`}><circle r={p.name===game.character.city?7:4.5} fill={p.name===game.character.city?'#ffdb72':'#e9eee0'} stroke="#17252d" strokeWidth="2"/><text x="7" y="-6" fill="#f5f5e8" fontSize="8" fontWeight={p.name===game.character.city?'bold':'normal'}>{p.name}</text></g>)}
      {current&&<text x="12" y="480" fill="#eaf2df" fontSize="9">YOU ARE IN {game.character.city.toUpperCase()}</text>}
    </svg><div className="zambia-map-legend"><span>● Your current town</span><span>● Major towns & cities</span><small>Stylised game map; town positions are approximate.</small></div></div>
    <div className="zambia-trip-controls">
      <div className="zambia-mode"><button className={mode==='bus'?'active':''} onClick={()=>{setMode('bus');setDestination('')}}>🚌 Bus · one way</button><button className={mode==='plane'?'active':''} onClick={()=>{setMode('plane');setDestination('')}}>✈️ Plane · return fare</button></div>
      <p className="muted-copy">Departing from <b>{game.character.city}</b>. Only routes with published fare references are bookable in this version.</p>
      <label className="field-label">Destination</label><select className="text-input" value={destination} onChange={e=>setDestination(e.target.value)}><option value="">Choose a destination</option>{options.map(r=><option key={r.to} value={r.to}>{r.to} · K{r.fare.toLocaleString()}</option>)}</select>
      {selected&&<article className="career-bitlife-card zambia-fare-card"><div className="fare-top"><b>{mode==='bus'?'🚌':'✈️'} {selected.from} → {selected.to}</b><strong>{hasReturn?'RETURN TICKET':`K${selected.fare.toLocaleString()}`}</strong></div><p>{selected.label} · {selected.duration}</p><small>Fare snapshot · {selected.source}. {selected.note||''}</small><a href={selected.sourceUrl} target="_blank" rel="noreferrer">Check current fare with source ↗</a><button className="primary-button" disabled={game.finances.cash+game.finances.bank<payable} onClick={()=>onBuy(selected)}>{game.finances.cash+game.finances.bank<payable?'NOT ENOUGH MONEY':hasReturn?'USE RETURN TICKET':`BUY TICKET · K${selected.fare.toLocaleString()}`}</button></article>}
      {!options.length&&<p className="muted-copy">No verified {mode==='bus'?'bus':'flight'} fare has been added for travel from {game.character.city} yet. More routes will be added as published fares are checked.</p>}
    </div>
    <small className="zambia-price-note">Prices are dated snapshots (26 Dec 2026 for bus; 24 Dec 2026 for FX/air sample fares), not live checkout quotes. Bus fares are one-way; airline fares shown are return fares. Prices can change by operator, date and availability.</small>
  </section>
}

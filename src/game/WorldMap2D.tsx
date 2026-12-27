import { useEffect, useRef } from 'react'
import Phaser from 'phaser'

type Place = { name:string; district:string; x:number; y:number; w:number; h:number; color:number; icon:string; description:string }
const places:Place[]=[
 {name:'Home',district:'OLD KITARA',x:72,y:88,w:126,h:76,color:0x657b69,icon:'HOME',description:'Your family home and starting point.'},
 {name:'MT Technical College',district:'CAMPUS QUARTER',x:330,y:62,w:190,h:105,color:0x9a8054,icon:'COLLEGE',description:'Classes, library, workshops and student life.'},
 {name:'Market Row',district:'MARKET ROW',x:650,y:86,w:170,h:86,color:0x987044,icon:'MARKET',description:'Food stalls, shops, phone repair and the taxi rank.'},
 {name:'Studio Lane',district:'STUDIO LANE',x:80,y:330,w:155,h:86,color:0x80618e,icon:'STUDIO',description:'Recording rooms, artists and a small label office.'},
 {name:'Kitala United Ground',district:'OLD KITARA',x:350,y:345,w:190,h:105,color:0x477b5c,icon:'FOOTBALL',description:'Local football, training and weekend fixtures.'},
 {name:'Kitala Coach & Taxi Rank',district:'MARKET ROW',x:665,y:340,w:160,h:82,color:0x8b7654,icon:'TRANSIT',description:'Local transport and future intercity departures.'},
 {name:'Industrial Workshops',district:'INDUSTRIAL EDGE',x:70,y:210,w:150,h:76,color:0x65717a,icon:'WORK',description:'Garages, workshops and casual jobs.'},
 {name:'Community Hall',district:'OLD KITARA',x:650,y:215,w:150,h:76,color:0x765b65,icon:'HALL',description:'Community meetings, events and gatherings.'},
 {name:'Kitara Clinic',district:'CAMPUS QUARTER',x:350,y:210,w:145,h:76,color:0x6b8b83,icon:'CLINIC',description:'Nurses, basic treatment and health advice.'},
]
class KitaraMapScene extends Phaser.Scene {
 private player!:Phaser.GameObjects.Container
 private target={x:270,y:290}
 private enterPlace:(name:string)=>void
 private selected:string
 private walking=false
 constructor(enterPlace:(name:string)=>void,selected:string){super('KitaraMap');this.enterPlace=enterPlace;this.selected=selected}
 create(){
  const g=this.add.graphics()
  g.fillStyle(0x526d55,1).fillRect(0,0,900,540)
  for(let y=0;y<540;y+=24)for(let x=0;x<900;x+=24){const n=(x*17+y*31)%11;if(n<3)g.fillStyle(0x829b65,1).fillRect(x+5,y+7,5,4);if(n===7)g.fillStyle(0x5f7b4d,1).fillRect(x+15,y+15,3,3)}
  g.fillStyle(0x68815b,1).fillRoundedRect(270,185,310,130,22)
  g.fillStyle(0x343d40,1).fillRect(0,180,900,42).fillRect(0,310,900,36).fillRect(0,465,900,30).fillRect(245,0,38,540).fillRect(590,0,38,540)
  g.lineStyle(2,0xc8b98a,.65);for(let x=8;x<900;x+=42){g.lineBetween(x,201,x+20,201);g.lineBetween(x,328,x+20,328);g.lineBetween(x,480,x+18,480)}
  const trees=[[30,42],[300,40],[550,45],[860,45],[300,270],[560,270],[30,400],[860,400],[320,510],[610,510],[875,510]]
  trees.forEach(([x,y])=>{g.fillStyle(0x76583c,1).fillRect(x-3,y+8,7,13);g.fillStyle(0x344d37,1).fillRect(x-12,y-7,24,17);g.fillStyle(0x83a56b,1).fillRect(x-8,y-13,17,12);g.fillStyle(0x9bb978,1).fillRect(x-4,y-17,8,5)})
  places.forEach(p=>{const active=p.name===this.selected;g.fillStyle(0x394337,1).fillRect(p.x+5,p.y+7,p.w,p.h);g.fillStyle(active?0xe0c56f:0x604638,1).fillRect(p.x-3,p.y-5,p.w+6,17);g.fillStyle(active?0xd3bd83:p.color,1).fillRect(p.x,p.y+10,p.w,p.h-10);g.fillStyle(0xf0d99b,1).fillRect(p.x+8,p.y+17,p.w-16,5);for(let wx=p.x+12;wx<p.x+p.w-12;wx+=34){g.fillStyle(0x385c69,1).fillRect(wx,p.y+31,17,17);g.fillStyle(0x9db7ad,1).fillRect(wx+7,p.y+31,3,17)}g.fillStyle(0x604737,1).fillRect(p.x+p.w/2-7,p.y+p.h-25,14,25);this.add.text(p.x+p.w/2,p.y+27,p.icon,{fontFamily:'Arial',fontSize:'13px',color:'#fff',fontStyle:'bold'}).setOrigin(.5);this.add.text(p.x+p.w/2,p.y+p.h-13,p.name,{fontFamily:'Arial',fontSize:'12px',color:'#fff',fontStyle:'bold',align:'center',wordWrap:{width:p.w-8}}).setOrigin(.5)})
  this.add.text(18,14,'MT NATION · KITARA',{fontFamily:'Arial',fontSize:'14px',color:'#f1f4df',fontStyle:'bold'})
  this.add.text(18,34,'TAP A PLACE · YOUR CHARACTER WALKS THERE',{fontFamily:'Arial',fontSize:'11px',color:'#e0e8d5'})
  this.player=this.add.container(270,290)
  const px=(x:number,y:number,w:number,h:number,c:number)=>this.add.rectangle(x,y,w,h,c).setOrigin(0)
  this.player.add([px(-9,17,18,5,0x39412f),px(-7,13,14,5,0x252f40),px(-7,-2,14,17,0x287e83),px(-11,0,4,12,0xd5a276),px(7,0,4,12,0xd5a276),px(-6,-15,12,12,0xd7a77e),px(-7,-18,14,5,0x28231f)])
  this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{const p=places.find(v=>pointer.x>=v.x-10&&pointer.x<=v.x+v.w+10&&pointer.y>=v.y-10&&pointer.y<=v.y+v.h+10);if(p){this.target={x:p.x+p.w/2,y:p.y+p.h+23};this.walking=true;this.enterPlace(p.name)}})
 }
 update(_time:number,delta:number){if(!this.walking)return;const dx=this.target.x-this.player.x,dy=this.target.y-this.player.y,d=Math.hypot(dx,dy);if(d>3){const step=Math.min(d,95*delta/1000);this.player.x=Math.round(this.player.x+dx/d*step);this.player.y=Math.round(this.player.y+dy/d*step)}else this.walking=false}
}
export default function WorldMap2D({selectedPlace,onEnterPlace}:{selectedPlace:string;onEnterPlace:(name:string)=>void}){
 const host=useRef<HTMLDivElement>(null),enter=useRef(onEnterPlace);enter.current=onEnterPlace
 useEffect(()=>{if(!host.current)return;const scene=new KitaraMapScene(name=>enter.current(name),selectedPlace);const game=new Phaser.Game({type:Phaser.AUTO,parent:host.current,width:900,height:540,backgroundColor:'#526d55',transparent:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:false,pixelArt:true,roundPixels:true},scene:[scene]});return()=>game.destroy(true)},[])
 return <div className="world-map-frame"><div className="world-map-canvas" ref={host}/><div className="world-map-caption"><span>🧍 YOU ARE HERE</span><span>MT NATION · 2D TEXT-LED WORLD</span></div></div>
}

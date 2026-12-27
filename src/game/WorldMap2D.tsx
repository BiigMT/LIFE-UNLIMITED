import { useEffect, useRef } from 'react'
import Phaser from 'phaser'

type Place = { name: string; x: number; y: number; w: number; h: number; color: number; icon: string }
const places: Place[] = [
  { name: 'Home', x: 115, y: 105, w: 112, h: 76, color: 0x526b70, icon: '⌂' },
  { name: 'KIT Campus', x: 355, y: 90, w: 150, h: 92, color: 0x8b704d, icon: 'KIT' },
  { name: 'Town centre', x: 650, y: 105, w: 145, h: 86, color: 0x536e83, icon: 'SHOP' },
  { name: 'Recording studio', x: 130, y: 345, w: 145, h: 82, color: 0x725a83, icon: 'REC' },
  { name: 'Football ground', x: 385, y: 350, w: 178, h: 105, color: 0x477b5c, icon: 'FC' },
  { name: 'Bus station', x: 690, y: 350, w: 130, h: 82, color: 0x806c4e, icon: 'BUS' },
  { name: 'Repair shop', x: 70, y: 220, w: 104, h: 66, color: 0x65717a, icon: 'FIX' },
  { name: 'Drama hall', x: 600, y: 220, w: 120, h: 68, color: 0x765b65, icon: 'ART' },
  { name: 'Clinic', x: 385, y: 220, w: 110, h: 68, color: 0x6b7771, icon: '+' },
]

class KabweMapScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Container
  private target = { x: 300, y: 290 }
  private enterPlace: (name: string) => void
  private selected: string
  private walking = false
  constructor(enterPlace: (name: string) => void, selected: string) {
    super('KabweMap')
    this.enterPlace = enterPlace
    this.selected = selected
  }
  create() {
    const g = this.add.graphics()
    g.fillStyle(0x526d55, 1).fillRect(0, 0, 900, 540)
    // Pixel-art grass tiles and blocky streets
    for (let y = 0; y < 540; y += 24) for (let x = 0; x < 900; x += 24) { const n = (x * 17 + y * 31) % 11; if (n < 3) g.fillStyle(0x829b65, 1).fillRect(x + 5, y + 7, 5, 4); if (n === 7) g.fillStyle(0x5f7b4d, 1).fillRect(x + 15, y + 15, 3, 3) }
    // Park and grass patches
    g.fillStyle(0x66815b, 1).fillRoundedRect(285, 195, 285, 125, 24)
    g.fillStyle(0x789064, 1).fillRoundedRect(20, 455, 260, 65, 18)
    g.fillStyle(0x789064, 1).fillRoundedRect(620, 455, 250, 65, 18)
    // Roads
    g.fillStyle(0x343d40, 1).fillRect(0, 185, 900, 38)
    g.fillStyle(0x343d40, 1).fillRect(0, 305, 900, 36)
    g.fillStyle(0x343d40, 1).fillRect(0, 455, 900, 30)
    g.fillStyle(0x343d40, 1).fillRect(235, 0, 38, 540)
    g.fillStyle(0x343d40, 1).fillRect(570, 0, 38, 540)
    g.lineStyle(2, 0xc8b98a, 0.65)
    for (let x = 8; x < 900; x += 42) {
      g.lineBetween(x, 204, x + 20, 204)
      g.lineBetween(x, 323, x + 20, 323)
      g.lineBetween(x, 470, x + 18, 470)
    }
    // Trees and small street details
    const trees = [[35,45],[300,45],[545,45],[850,45],[315,265],[545,265],[35,390],[850,390],[320,500],[590,500],[875,500]]
    trees.forEach(([x,y]) => {
      g.fillStyle(0x76583c, 1).fillRect(x - 3, y + 8, 7, 13)
      g.fillStyle(0x344d37, 1).fillRect(x - 12, y - 7, 24, 17)
      g.fillStyle(0x83a56b, 1).fillRect(x - 8, y - 13, 17, 12)
      g.fillStyle(0x9bb978, 1).fillRect(x - 4, y - 17, 8, 5)
    })
    places.forEach(place => {
      const active = place.name === this.selected
      g.fillStyle(0x394337, 1).fillRect(place.x + 5, place.y + 7, place.w, place.h)
      g.fillStyle(active ? 0xe0c56f : 0x604638, 1).fillRect(place.x - 3, place.y - 5, place.w + 6, 17)
      g.fillStyle(active ? 0xd3bd83 : place.color, 1).fillRect(place.x, place.y + 10, place.w, place.h - 10)
      g.fillStyle(0xf0d99b, 1).fillRect(place.x + 8, place.y + 17, place.w - 16, 5)
      for (let wx = place.x + 12; wx < place.x + place.w - 12; wx += 34) { g.fillStyle(0x385c69, 1).fillRect(wx, place.y + 31, 17, 17); g.fillStyle(0x9db7ad, 1).fillRect(wx + 7, place.y + 31, 3, 17) }
      g.fillStyle(0x604737, 1).fillRect(place.x + place.w / 2 - 7, place.y + place.h - 25, 14, 25)
      this.add.text(place.x + place.w / 2, place.y + 27, place.icon, { fontFamily: 'Arial', fontSize: '15px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5)
      this.add.text(place.x + place.w / 2, place.y + place.h - 13, place.name, { fontFamily: 'Arial', fontSize: '12px', color: '#ffffff', fontStyle: 'bold', align: 'center', wordWrap: { width: place.w - 8 } }).setOrigin(0.5)
    })
    this.add.text(18, 15, 'KABWE · CENTRAL DISTRICT', { fontFamily: 'Arial', fontSize: '13px', color: '#f1f4df', fontStyle: 'bold' })
    this.add.text(18, 34, 'CLICK A PLACE TO VISIT', { fontFamily: 'Arial', fontSize: '11px', color: '#e0e8d5' })
    this.player = this.add.container(300, 270)
    const px = (x:number,y:number,w:number,h:number,c:number) => this.add.rectangle(x,y,w,h,c).setOrigin(0)
    this.player.add([px(-9,17,18,5,0x39412f),px(-7,13,14,5,0x252f40),px(-7,-2,14,17,0x287e83),px(-11,0,4,12,0xd5a276),px(7,0,4,12,0xd5a276),px(-6,-15,12,12,0xd7a77e),px(-7,-18,14,5,0x28231f),px(-8,-13,3,3,0x28231f),px(5,-13,3,3,0x28231f)])
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const x = pointer.x
      const y = pointer.y
      const place = places.find(p => x >= p.x - 10 && x <= p.x + p.w + 10 && y >= p.y - 10 && y <= p.y + p.h + 10)
      if (place) {
        this.target = { x: place.x + place.w / 2, y: place.y + place.h + 23 }
        this.walking = true
        this.enterPlace(place.name)
      }
    })
  }
  update(_time: number, delta: number) {
    if (!this.walking) return
    const dx = this.target.x - this.player.x
    const dy = this.target.y - this.player.y
    const distance = Math.hypot(dx, dy)
    if (distance > 3) {
      const step = Math.min(distance, 95 * delta / 1000)
      this.player.x = Math.round(this.player.x + dx / distance * step)
      this.player.y = Math.round(this.player.y + dy / distance * step)
    } else this.walking = false
  }
}

export default function WorldMap2D({ selectedPlace, onEnterPlace }: { selectedPlace: string; onEnterPlace: (name: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const enter = useRef(onEnterPlace)
  enter.current = onEnterPlace
  useEffect(() => {
    if (!host.current) return
    const scene = new KabweMapScene(name => enter.current(name), selectedPlace)
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      width: 900,
      height: 540,
      backgroundColor: '#526d55',
      transparent: false,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: false, pixelArt: true, roundPixels: true },
      scene: [scene],
    })
    return () => game.destroy(true)
  }, [])
  return <div className="world-map-frame"><div className="world-map-canvas" ref={host} /><div className="world-map-caption"><span>🧍 YOU ARE HERE</span><span>2D CITY MAP · OFFLINE</span></div></div>
}

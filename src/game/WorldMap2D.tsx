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
  constructor(enterPlace: (name: string) => void, selected: string) {
    super('KabweMap')
    this.enterPlace = enterPlace
    this.selected = selected
  }
  create() {
    const g = this.add.graphics()
    g.fillStyle(0x526d55, 1).fillRect(0, 0, 900, 540)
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
      g.fillStyle(0x344d37, 1).fillCircle(x, y + 7, 13)
      g.fillStyle(0x83a56b, 1).fillCircle(x, y, 12)
      g.fillStyle(0x76583c, 1).fillRect(x - 2, y + 8, 4, 9)
    })
    places.forEach(place => {
      const active = place.name === this.selected
      g.fillStyle(0x263331, 0.45).fillRoundedRect(place.x + 5, place.y + 8, place.w, place.h, 9)
      g.fillStyle(active ? 0x35b7a4 : place.color, 1).fillRoundedRect(place.x, place.y, place.w, place.h, 9)
      g.lineStyle(active ? 3 : 2, active ? 0xd4fff6 : 0xc3c8b8, 0.9).strokeRoundedRect(place.x, place.y, place.w, place.h, 9)
      g.fillStyle(0xe8e6d7, 0.17).fillRoundedRect(place.x + 8, place.y + 8, place.w - 16, 15, 4)
      this.add.text(place.x + place.w / 2, place.y + 27, place.icon, { fontFamily: 'Arial', fontSize: '15px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5)
      this.add.text(place.x + place.w / 2, place.y + place.h - 13, place.name, { fontFamily: 'Arial', fontSize: '12px', color: '#ffffff', fontStyle: 'bold', align: 'center', wordWrap: { width: place.w - 8 } }).setOrigin(0.5)
    })
    this.add.text(18, 15, 'KABWE · CENTRAL DISTRICT', { fontFamily: 'Arial', fontSize: '13px', color: '#f1f4df', fontStyle: 'bold' })
    this.add.text(18, 34, 'Tap a building to visit · tap a road to walk', { fontFamily: 'Arial', fontSize: '11px', color: '#e0e8d5' })
    this.player = this.add.container(300, 270)
    const shadow = this.add.ellipse(0, 12, 24, 10, 0x1d2924, 0.35)
    const body = this.add.ellipse(0, 1, 17, 21, 0x20c5b0, 1)
    const head = this.add.circle(0, -12, 8, 0xd9a77f, 1)
    const hair = this.add.ellipse(0, -17, 15, 7, 0x292521, 1)
    const marker = this.add.circle(0, -29, 3, 0xf6f1cf, 1)
    this.player.add([shadow, body, head, hair, marker])
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const x = pointer.x
      const y = pointer.y
      const place = places.find(p => x >= p.x - 10 && x <= p.x + p.w + 10 && y >= p.y - 10 && y <= p.y + p.h + 10)
      if (place) {
        this.target = { x: place.x + place.w / 2, y: place.y + place.h + 25 }
        this.enterPlace(place.name)
      } else {
        this.target = { x, y }
      }
    })
  }
  update(_time: number, delta: number) {
    const dx = this.target.x - this.player.x
    const dy = this.target.y - this.player.y
    const distance = Math.hypot(dx, dy)
    if (distance > 3) {
      const step = Math.min(distance, 115 * delta / 1000)
      this.player.x += dx / distance * step
      this.player.y += dy / distance * step
    }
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
      render: { antialias: true, pixelArt: false },
      scene: [scene],
    })
    return () => game.destroy(true)
  }, [])
  return <div className="world-map-frame"><div className="world-map-canvas" ref={host} /><div className="world-map-caption"><span>🧍 YOU ARE HERE</span><span>2D CITY MAP · OFFLINE</span></div></div>
}

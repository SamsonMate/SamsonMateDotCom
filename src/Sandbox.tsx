// The secret page (retro.html), linked from the bottom of the main one
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import '@fontsource/silkscreen/latin-400.css'
import './App.css'
import './Sandbox.css'
import { RADIUS } from './utils/drift'
import { addFrame, animate, drawScene, fitCanvas, FPS, type Scene, type ShapeStyle } from './utils/drawShapes'
import { keepInside, moveToys, type Toy } from './utils/toyPhysics'
import { useMotion } from './utils/useMotion'

type Sample = { x: number; y: number; time: number }
// share is the size as a fraction of the play area's smaller side; grab is from the pointer to the shape's centre;
// press is where the pointer went down, and dragged is whether it has moved away from there since
type SandboxToy = Toy & { share: number; grabX: number; grabY: number; pressX: number; pressY: number; dragged: boolean; path: Sample[] }

const DRAG_DISTANCE = 5 // pixels; less than this is a click with an unsteady hand
const MAX_SHAPES = 10 // more than this can't always fit without overlapping
const LOOKS: { value: ShapeStyle; label: string }[] = [
  { value: 'pixel', label: 'Pixel art' },
  { value: 'vector', label: 'Vector' },
  { value: 'modern', label: 'Modern' },
]
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** The same seed always gives the same starting angle, tilt, speed and direction of spin */
function rotationFrom(seed: number) {
  const random = (n: number) => {
    const value = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453
    return value - Math.floor(value)
  }
  return {
    angle: random(1) * Math.PI * 2,
    tilt: random(2) * Math.PI * 2,
    spin: (random(3) < 0.5 ? -1 : 1) * (0.5 + random(4) * 2.5),
  }
}

const newToy = (x: number, y: number, share: number, seed: number): SandboxToy => ({
  x, y, share, ...rotationFrom(seed), size: 0, vx: 0, vy: 0, kick: 0,
  held: false, fromX: x, fromY: y, grabX: 0, grabY: 0, pressX: 0, pressY: 0, dragged: false, path: [],
  squash: 0, squashX: 0, squashY: 0, hitAge: 0, hitStrength: 0,
})

/** Speed over the last tenth of a second, so it drops to nothing if the pointer stops before letting go */
function setSpeedFromPointer(toy: SandboxToy) {
  const now = performance.now()
  toy.path = toy.path.filter(({ time }) => now - time < 100)
  const [first, last] = [toy.path[0], toy.path.at(-1)]
  const frames = first ? Math.max(1, (now - first.time) * 0.06) : 1
  toy.vx = first && last ? (last.x - first.x) / frames : 0
  toy.vy = first && last ? (last.y - first.y) / frames : 0
}

function Sandbox() {
  const [paused, toggleMotion] = useMotion()
  const [look, setLook] = useState<ShapeStyle>('pixel')
  const [ids, setIds] = useState([1, 2])
  const [selected, setSelected] = useState<number | null>(null)
  const [overBin, setOverBin] = useState(false)
  const [percent, setPercent] = useState(30)
  const [seed, setSeed] = useState('1')

  const areaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const binRef = useRef<HTMLButtonElement>(null)
  const nextId = useRef(3)
  // Positions change every frame, so they live outside React. The area starts as 1 by 1 and is scaled up to fit.
  const area = useRef({ width: 1, height: 1 })
  const toys = useRef(new Map([[1, newToy(0.3, 0.4, 0.45, 1)], [2, newToy(0.75, 0.6, 0.3, 2)]]))
  const scene = useRef<Scene>({ trail: [], strength: 3 })

  const render = () => {
    addFrame(scene.current, [...toys.current.values()])
    drawScene(canvasRef.current!, scene.current, look)
    for (const [id, toy] of toys.current) {
      // Invisible round buttons on top of the drawing, so shapes can be grabbed, focused and read out
      const button = areaRef.current!.querySelector<HTMLElement>(`[data-id="${id}"]`)
      if (!button) continue
      const width = toy.size * RADIUS * 2
      button.style.width = button.style.height = `${width}px`
      button.style.transform = `translate(${toy.x - width / 2}px, ${toy.y - width / 2}px)`
    }
  }

  const step = (frames: number) => {
    const all = [...toys.current.values()]
    for (const toy of all) if (toy.held) setSpeedFromPointer(toy)
    moveToys(all, area.current.width, area.current.height, frames)
    render()
  }

  useEffect(() => {
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = areaRef.current!
      for (const toy of toys.current.values()) {
        toy.x *= width / area.current.width
        toy.y *= height / area.current.height
        toy.size = Math.min(width, height) * toy.share
      }
      area.current = { width, height }
      fitCanvas(canvasRef.current!, width, height)
      scene.current.trail = []
      step(0)
    }
    resize()
    const watcher = new ResizeObserver(resize)
    watcher.observe(areaRef.current!)
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)')
    systemTheme.addEventListener('change', resize)
    const stop = paused ? undefined : animate(FPS[look], step)
    return () => {
      stop?.()
      watcher.disconnect()
      systemTheme.removeEventListener('change', resize)
    }
    // ids, so a new shape gets its button placed even while paused
    // eslint-disable-next-line react-hooks/exhaustive-deps -- step only depends on look
  }, [paused, look, ids])

  const create = () => {
    const { width, height } = area.current
    // Of a few random spots, take the one furthest from the other shapes
    const clearance = (x: number, y: number) =>
      Math.min(...[...toys.current.values()].map((t) => Math.hypot(t.x - x, t.y - y) - t.size * RADIUS))
    const [x, y] = Array.from({ length: 30 }, () => [(0.2 + Math.random() * 0.6) * width, (0.2 + Math.random() * 0.6) * height])
      .reduce((best, spot) => (clearance(spot[0], spot[1]) > clearance(best[0], best[1]) ? spot : best))
    const id = nextId.current++
    toys.current.set(id, newToy(x, y, percent / 100, Number(seed)))
    setIds([...ids, id])
    setSelected(id)
  }

  const remove = (id: number) => {
    toys.current.delete(id)
    setIds((current) => current.filter((other) => other !== id))
    setSelected(null)
    setOverBin(false)
  }

  const isOverBin = (toy: Toy, event: PointerEvent) => {
    const bin = binRef.current!.getBoundingClientRect()
    const box = areaRef.current!.getBoundingClientRect()
    const pointerInside = event.clientX > bin.left && event.clientX < bin.right && event.clientY > bin.top && event.clientY < bin.bottom
    const distance = Math.hypot(toy.x + box.left - (bin.left + bin.right) / 2, toy.y + box.top - (bin.top + bin.bottom) / 2)
    return pointerInside || distance < toy.size * RADIUS
  }

  const grab = (event: PointerEvent, id: number) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const toy = toys.current.get(id)!
    toy.held = true
    toy.grabX = toy.x - event.clientX
    toy.grabY = toy.y - event.clientY
    toy.pressX = event.clientX
    toy.pressY = event.clientY
    toy.dragged = false
    toy.fromX = toy.x
    toy.fromY = toy.y
    toy.path = []
    setSelected(id)
  }

  const drag = (event: PointerEvent, id: number) => {
    const toy = toys.current.get(id)!
    if (!toy.held) return
    toy.dragged ||= Math.hypot(event.clientX - toy.pressX, event.clientY - toy.pressY) > DRAG_DISTANCE
    toy.x = event.clientX + toy.grabX
    toy.y = event.clientY + toy.grabY
    keepInside(toy, area.current.width, area.current.height)
    toy.path.push({ x: event.clientX, y: event.clientY, time: performance.now() })
    // While playing, the next frame moves the others out of the way
    if (paused) step(0)
    else render()
    setOverBin(toy.dragged && isOverBin(toy, event))
  }

  const drop = (event: PointerEvent, id: number) => {
    const toy = toys.current.get(id)!
    if (!toy.held) return
    setSpeedFromPointer(toy)
    toy.held = false
    if (paused) toy.vx = toy.vy = 0
    setOverBin(false)
    // A click, or a drag cancelled by something like an incoming call, shouldn't delete anything
    if (event.type === 'pointerup' && toy.dragged && isOverBin(toy, event)) remove(id)
  }

  const pressKey = (event: KeyboardEvent, id: number) => {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      binRef.current!.focus() // the shape's own button is about to disappear
      return remove(id)
    }
    const arrow = ARROWS[event.key]
    if (!arrow) return
    event.preventDefault()
    const toy = toys.current.get(id)!
    toy.x += arrow[0] * 20
    toy.y += arrow[1] * 20
    step(0)
  }

  const full = ids.length >= MAX_SHAPES

  return (
    <main className="sandbox" aria-label="Secret Cool Shape Sandbox">
      <div className="play-area" ref={areaRef}>
        <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
        <a className="pixel-button back-button" href="/">&lt; Back</a>
        {ids.map((id) => (
          <button
            key={id}
            data-id={id}
            className="shape-handle"
            aria-label={`Icosahedron ${id}. Arrow keys move it, Delete removes it`}
            aria-pressed={selected === id}
            onClick={() => setSelected(id)}
            onKeyDown={(event) => pressKey(event, id)}
            onPointerDown={(event) => grab(event, id)}
            onPointerMove={(event) => drag(event, id)}
            onPointerUp={(event) => drop(event, id)}
            onPointerCancel={(event) => drop(event, id)}
          />
        ))}
        <button
          ref={binRef}
          className={overBin ? 'pixel-button bin open' : 'pixel-button bin'}
          aria-label="Recycle bin: delete the selected shape"
          aria-describedby="bin-tip"
          onClick={() => { if (selected !== null) remove(selected) }}
        >
          <svg viewBox="0 0 12 14" width="36" height="42" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
            <path className="bin-lid" d="M4 1h4v1h4v2H0V2h4z" />
            <path fillRule="evenodd" d="M1 5h10v9H1zM3 7v5h1V7zM5.5 7v5h1V7zM8 7v5h1V7z" />
          </svg>
        </button>
        <span id="bin-tip" className="bin-tip" role="tooltip">Drag here to delete</span>
      </div>

      <div className="controls">
        <div className="segments" role="radiogroup" aria-label="Style">
          {LOOKS.map(({ value, label }) => (
            <label key={value}>
              <input type="radio" name="look" checked={look === value} onChange={() => setLook(value)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <button className="pixel-button" onClick={toggleMotion}>{paused ? 'Play' : 'Pause'}</button>
        <label className="field">Size
          <input type="range" min="20" max="50" value={percent} onChange={(event) => setPercent(Number(event.target.value))} />
        </label>
        <label className="field">Rotation seed
          <input type="text" inputMode="numeric" maxLength={4} value={seed} onChange={(event) => setSeed(event.target.value.replace(/\D/g, ''))} />
        </label>
        <button className="pixel-button" onClick={() => setSeed(String(Math.floor(Math.random() * 10000)))}>Random Seed</button>
        <button className="pixel-button create" disabled={full} onClick={create}>{full ? `Full: ${MAX_SHAPES} shapes` : 'Create icosahedron'}</button>
      </div>
    </main>
  )
}

export default Sandbox

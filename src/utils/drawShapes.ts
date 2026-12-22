import { createIcosahedronPoints, project, rotateX, rotateY } from './geometry'

export type ShapeStyle = 'pixel' | 'vector' | 'modern'
/** squash flattens the shape along squashX/squashY, from 0 (not at all) to 1 */
type Drawable = { x: number; y: number; size: number; angle: number; tilt?: number; squash?: number; squashX?: number; squashY?: number }
type Point = [number, number]
export type Scene = {
  trail: Point[][][] // the corners of each shape on screen, for the last few frames, newest first
  strength: number // 1 is faint enough to sit behind text
  glow?: number[][] // how bright each corner is, from 0 to 1
}

export const FPS = { pixel: 24, vector: 24, modern: 60 }
const TRAIL = 13 // frames the vector style remembers
// The geometry is laid out for a 600px square and scaled to fit
const BASE_SIZE = 600

export const points = createIcosahedronPoints()
const edges = points.flatMap((p, from) => p.connections.filter((to) => to > from).map((to) => [from, to]))

const corners = (shapes: Drawable[]) => shapes.map(({ x, y, size, angle, tilt = 0, squash = 0, squashX = 0, squashY = 0 }) => points.map((p): Point => {
  const [px, py] = project(rotateX(rotateY(p, angle), angle + tilt), BASE_SIZE, BASE_SIZE)
  const [dx, dy] = [(px / BASE_SIZE - 0.5) * size, (py / BASE_SIZE - 0.5) * size]
  const flatten = (dx * squashX + dy * squashY) * squash
  return [x + dx - squashX * flatten, y + dy - squashY * flatten]
}))

export function addFrame(scene: Scene, shapes: Drawable[]) {
  scene.trail = [corners(shapes), ...scene.trail].slice(0, TRAIL)
}

/** Sizes the canvas in CSS pixels, but sharp on high-density screens */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = window.devicePixelRatio || 1
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
}

/** Calls step at an even rate, with the time passed in 60fps frames. Returns a function that stops it. */
export function animate(fps: number, step: (frames: number) => void) {
  let last = performance.now()
  let next = last
  let frame = 0
  const tick = () => {
    frame = requestAnimationFrame(tick)
    const now = performance.now()
    if (now < next) return
    // Don't try to catch up after a hidden tab
    next = Math.max(next + 1000 / fps, now - 1000 / fps)
    step(Math.min((now - last) * 0.06, 6))
    last = now
  }
  tick()
  return () => cancelAnimationFrame(frame)
}

function strokeEdges(ctx: CanvasRenderingContext2D, shapes: Point[][], opacity: number, thickness: number) {
  ctx.globalAlpha = Math.min(1, opacity)
  ctx.lineWidth = thickness
  ctx.beginPath()
  for (const shape of shapes) for (const [from, to] of edges) {
    ctx.moveTo(...shape[from])
    ctx.lineTo(...shape[to])
  }
  ctx.stroke()
}

function eachDot({ trail, strength, glow }: Scene, ctx: CanvasRenderingContext2D, opacity: number, draw: (x: number, y: number) => void) {
  trail[0].forEach((shape, i) => shape.forEach(([x, y], dot) => {
    ctx.globalAlpha = Math.min(1, opacity * strength) * (glow?.[i][dot] ?? 1)
    draw(x, y)
  }))
}

function roundDots(ctx: CanvasRenderingContext2D, scene: Scene, opacity: number, radius: number) {
  eachDot(scene, ctx, opacity, (x, y) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** An old vector monitor: thin glowing lines that leave a fading trail */
function drawVector(ctx: CanvasRenderingContext2D, scene: Scene) {
  const { trail, strength } = scene
  strokeEdges(ctx, trail[0], 0.04 * strength, 6)
  for (let age = 0; age < trail.length; age += 3) strokeEdges(ctx, trail[age], 0.2 * strength * 0.55 ** (age / 3), 1)
  roundDots(ctx, scene, 0.08, 6)
  roundDots(ctx, scene, 0.6, 2)
}

/** Thin, plain and smooth */
function drawModern(ctx: CanvasRenderingContext2D, scene: Scene) {
  strokeEdges(ctx, scene.trail[0], 0.13 * scene.strength, 0.7)
  roundDots(ctx, scene, 0.5, 1.8)
}

/** Big square pixels without smoothing, like an early 3D game */
function drawPixels(ctx: CanvasRenderingContext2D, scene: Scene) {
  const size = window.innerWidth < 560 ? 3 : 4
  const snap = (value: number) => Math.floor(value / size)
  const cells = new Map<string, Point>() // so crossing lines don't get brighter
  for (const shape of scene.trail[0]) for (const [from, to] of edges) {
    const [x, y] = shape[from].map(snap)
    const [dx, dy] = [snap(shape[to][0]) - x, snap(shape[to][1]) - y]
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1)
    for (let i = 0; i <= steps; i++) {
      const cell: Point = [Math.round(x + (dx * i) / steps), Math.round(y + (dy * i) / steps)]
      cells.set(cell.join(), cell)
    }
  }
  ctx.globalAlpha = Math.min(1, 0.14 * scene.strength)
  for (const [x, y] of cells.values()) ctx.fillRect(x * size, y * size, size, size)
  eachDot(scene, ctx, 0.5, (x, y) => ctx.fillRect((snap(x) - 1) * size, (snap(y) - 1) * size, size * 2, size * 2))
}

const DRAW = { pixel: drawPixels, vector: drawVector, modern: drawModern }

export function drawScene(canvas: HTMLCanvasElement, scene: Scene, look: ShapeStyle) {
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  // Set in CSS, so it follows the theme
  ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color
  DRAW[look](ctx, scene)
}

// Physics of the sandbox. The main page's background uses drift.ts instead.
import { RADIUS } from './drift.ts'

// x/y is the centre, size the width of the square it is drawn in, and vx/vy the speed in pixels per 60fps frame
export type Toy = {
  x: number; y: number; size: number; vx: number; vy: number;
  angle: number; tilt: number; spin: number; kick: number;
  held: boolean; fromX: number; fromY: number; // a held toy follows the pointer; from is where it was last frame
  squash: number; squashX: number; squashY: number; hitAge: number; // how flat it is now, in which direction, and time since the hit
  hitStrength: number;
}

const ROTATION_SPEED = 0.002
const BOUNCE = 0.7 // 1 would lose no speed in a collision, 0 would make them stick
const DRAG = 0.994 // per frame, until a flung toy is back to its normal drift
// As a fraction of the play area's smaller side, per frame
const DRIFT_SPEED = 0.0008
const TOP_SPEED = 0.06

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export function keepInside(toy: Toy, width: number, height: number) {
  const radius = toy.size * RADIUS
  toy.x = clamp(toy.x, radius, width - radius)
  toy.y = clamp(toy.y, radius, height - radius)
}

/** frames is the time passed, in 60fps frames. With 0, toys only make room for each other. */
export function moveToys(toys: Toy[], width: number, height: number, frames: number) {
  const small = Math.min(width, height)
  // Small steps, so fast toys can't pass through each other
  const swing = Math.max(0, ...toys.map((toy) => (toy.held ? Math.hypot(toy.x - toy.fromX, toy.y - toy.fromY) : 0)))
  const steps = Math.max(1, Math.ceil(frames * 2), Math.ceil(swing / (small * 0.05)))
  const time = frames / steps
  const targets = toys.map(({ x, y }) => ({ x, y }))

  for (let step = 1; step <= steps; step++) {
    toys.forEach((toy, i) => {
      toy.angle += ROTATION_SPEED * toy.spin * (1 + toy.kick) * time
      toy.kick *= 0.98 ** time
      toy.hitAge += time
      // A quick wobble that dies out
      toy.squash = toy.hitStrength * 0.92 ** toy.hitAge * Math.cos(toy.hitAge * 0.35)
      if (toy.held) {
        toy.x = toy.fromX + ((targets[i].x - toy.fromX) * step) / steps
        toy.y = toy.fromY + ((targets[i].y - toy.fromY) * step) / steps
        return
      }
      steadySpeed(toy, small, time)
      toy.x += toy.vx * time
      toy.y += toy.vy * time
      if (frames > 0) hitWalls(toy, width, height, small)
    })
    toys.forEach((a, i) => toys.slice(i + 1).forEach((b) => collide(a, b, small, frames > 0)))
    for (const toy of toys) keepInside(toy, width, height)
  }
  for (const toy of toys) {
    toy.fromX = toy.x
    toy.fromY = toy.y
  }
}

/** Slows a flung toy gently, and gets a stopped one drifting again */
function steadySpeed(toy: Toy, small: number, time: number) {
  const speed = Math.hypot(toy.vx, toy.vy)
  const drift = small * DRIFT_SPEED
  const direction = speed > 0.001 ? Math.atan2(toy.vy, toy.vx) : toy.angle
  const next = Math.min(small * TOP_SPEED, drift + (speed - drift) * (speed > drift ? DRAG : 0.98) ** time)
  toy.vx = Math.cos(direction) * next
  toy.vy = Math.sin(direction) * next
}

function boink(toy: Toy, nx: number, ny: number, impact: number, small: number) {
  toy.kick = Math.min(12, toy.kick + 2 + (impact / small) * 400)
  toy.hitStrength = Math.min(0.4, 0.12 + (impact / small) * 12)
  toy.hitAge = 0
  toy.squash = toy.hitStrength
  toy.squashX = nx
  toy.squashY = ny
}

function hitWalls(toy: Toy, width: number, height: number, small: number) {
  const radius = toy.size * RADIUS
  if ((toy.x < radius && toy.vx < 0) || (toy.x > width - radius && toy.vx > 0)) {
    boink(toy, 1, 0, Math.abs(toy.vx), small)
    toy.vx *= -BOUNCE
  }
  if ((toy.y < radius && toy.vy < 0) || (toy.y > height - radius && toy.vy > 0)) {
    boink(toy, 0, 1, Math.abs(toy.vy), small)
    toy.vy *= -BOUNCE
  }
}

function collide(a: Toy, b: Toy, small: number, moving: boolean) {
  const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const overlap = (a.size + b.size) * RADIUS - distance
  // Bigger toys are heavier, and nothing can push the one in your hand
  const [lightA, lightB] = [a, b].map((toy) => (toy.held ? 0 : 1 / toy.size ** 2))
  const total = lightA + lightB
  if (overlap <= 0 || total === 0) return
  const nx = (b.x - a.x) / distance || 0
  const ny = (b.y - a.y) / distance || 0
  a.x -= nx * overlap * (lightA / total)
  a.y -= ny * overlap * (lightA / total)
  b.x += nx * overlap * (lightB / total)
  b.y += ny * overlap * (lightB / total)

  const impact = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (!moving || impact <= 0) return // already moving apart
  const push = ((1 + BOUNCE) * impact) / total
  a.vx -= push * lightA * nx
  a.vy -= push * lightA * ny
  b.vx += push * lightB * nx
  b.vy += push * lightB * ny
  boink(a, nx, ny, impact, small)
  boink(b, nx, ny, impact, small)
}

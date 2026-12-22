// Movement of the background shapes. x/y is the centre, size is the width of the square it is drawn in.
export type Shape = { x: number; y: number; size: number; heading: number; angle: number; kick: number };

const ROTATION_SPEED = 0.002;
const DRIFT_SPEED = 0.0008; // per 60fps frame, as a fraction of the smaller screen dimension
export const RADIUS = 0.343; // of the drawn shape, as a fraction of its size
const HIT_KICK = 2; // extra spin after a collision, as a multiple of the normal speed

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Drift, turn smoothly near the screen edges, and bounce off each other. frames is the time passed, in 60fps frames. */
export function moveShapes(shapes: Shape[], width: number, height: number, frames: number) {
    const step = Math.min(width, height) * DRIFT_SPEED * frames;
    for (const s of shapes) {
        s.angle += ROTATION_SPEED * (1 + s.kick) * frames;
        s.kick *= 0.98 ** frames;

        const half = s.size / 2;
        const margin = Math.min(width - s.size, height - s.size) * 0.36;
        if (s.x - half < margin || s.x + half > width - margin || s.y - half < margin || s.y + half > height - margin) {
            const toMiddle = Math.atan2(height / 2 - s.y, width / 2 - s.x) - s.heading;
            const shortestTurn = Math.atan2(Math.sin(toMiddle), Math.cos(toMiddle));
            // A U-turn is at most two turning radii deep, so half the margin always fits on screen
            const maxTurn = step / (margin / 2);
            s.heading += clamp(shortestTurn, -maxTurn, maxTurn);
        }
        s.x += Math.cos(s.heading) * step;
        s.y += Math.sin(s.heading) * step;
    }

    bounce(shapes[0], shapes[1]);
    for (const s of shapes) {
        s.x = clamp(s.x, s.size / 2, width - s.size / 2);
        s.y = clamp(s.y, s.size / 2, height - s.size / 2);
    }
}

function bounce(a: Shape, b: Shape) {
    const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const overlap = (a.size + b.size) * RADIUS - distance;
    if (overlap <= 0) return;
    const nx = (b.x - a.x) / distance;
    const ny = (b.y - a.y) / distance;
    for (const [s, side] of [[a, -1], [b, 1]] as const) {
        s.kick = HIT_KICK;
        s.x += side * nx * (overlap / 2);
        s.y += side * ny * (overlap / 2);
        const away = (Math.cos(s.heading) * nx + Math.sin(s.heading) * ny) * side;
        if (away < 0) {
            // Mirror the part of the movement that points at the other shape
            s.heading = Math.atan2(Math.sin(s.heading) - 2 * away * side * ny, Math.cos(s.heading) - 2 * away * side * nx);
        }
    }
}

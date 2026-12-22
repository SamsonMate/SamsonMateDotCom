// Checks the sandbox physics. Run with: npm test
import { RADIUS } from './drift.ts';
import { moveToys, type Toy } from './toyPhysics.ts';

const toy = (x: number, y: number, size: number, vx = 0, vy = 0): Toy => ({
    x, y, size, vx, vy, angle: 1, tilt: 0, spin: 1, kick: 0, held: false, fromX: x, fromY: y,
    squash: 0, squashX: 0, squashY: 0, hitAge: 0, hitStrength: 0,
});
const check = (ok: boolean, message: string) => { if (!ok) throw new Error(message); };
const momentum = (toys: Toy[]) => toys.reduce((sum, t) => sum + t.size ** 2 * t.vx, 0);
const energy = (toys: Toy[]) => toys.reduce((sum, t) => sum + t.size ** 2 * (t.vx ** 2 + t.vy ** 2), 0);

// One hit: momentum is kept (apart from a little drag), some energy is lost, and both are affected
{
    const toys = [toy(300, 400, 200, 20), toy(500, 400, 300)];
    const before = [momentum(toys), energy(toys)];
    for (let i = 0; i < 20 && toys[1].hitStrength === 0; i++) moveToys(toys, 2000, 800, 1);
    check(Math.abs(momentum(toys) / before[0] - 1) < 0.05, `momentum went from ${before[0]} to ${momentum(toys)}`);
    check(energy(toys) < before[1] * 0.8, 'the collision lost no energy');
    check(toys[1].vx > 3 && toys[0].vx < 10, 'one of the toys was not affected');
    check(toys.every((t) => t.squash > 0.1), 'no visible squash');
}

// A flung toy keeps going, then settles back to a slow drift
{
    const flung = [toy(300, 400, 150, 30)];
    moveToys(flung, 5000, 800, 6);
    check(flung[0].x > 450, 'the fling was lost');
    for (let i = 0; i < 3000; i++) moveToys(flung, 5000, 800, 1);
    const speed = Math.hypot(flung[0].vx, flung[0].vy);
    check(speed > 0.3 && speed < 1, `settled at speed ${speed}`);
}

// Swinging a held toy fast through another hits it instead of skipping past
{
    const toys = [{ ...toy(100, 400, 150, 60), held: true }, toy(500, 400, 150)];
    toys[0].x = 900;
    moveToys(toys, 2000, 800, 2.5);
    check(toys[1].x > 900 && toys[1].vx > 30, 'the held toy passed through');
    check(toys[0].x === 900, 'the held toy was pushed');
}

// 5 minutes of chaos with 10 of the biggest toys, thrown again every few seconds
for (const [width, height] of [[1280, 640], [375, 500], [320, 224]]) {
    const small = Math.min(width, height);
    const toys = Array.from({ length: 10 }, (_, i) => toy(width * (0.1 + 0.2 * (i % 5)), height * (i < 5 ? 0.3 : 0.7), small * 0.5));
    for (let frame = 0; frame < 5 * 60 * 24; frame++) {
        if (frame % 100 === 0) toys[(frame / 100) % 10].vx = small * (frame % 200 ? 1 : -1);
        moveToys(toys, width, height, 2.5);
        for (const t of toys) {
            const edge = t.size * RADIUS - 0.001;
            check(t.x >= edge && t.x <= width - edge && t.y >= edge && t.y <= height - edge, `a toy left the ${width}x${height} sandbox, frame ${frame}`);
            check(Math.hypot(t.vx, t.vy) <= small * 0.2, `a toy got too fast on ${width}x${height}, frame ${frame}`);
        }
    }
}
console.log('toy physics ok');

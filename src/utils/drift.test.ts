// Simulates 20 minutes of drifting on several screens. Run with: npm test
import { moveShapes, RADIUS, type Shape } from './drift.ts';

for (const [width, height] of [[1910, 954], [1024, 768], [375, 812], [320, 568], [740, 340]]) {
    const small = Math.min(width, height);
    const shapes: Shape[] = [
        { x: width * 0.3, y: height * 0.35, size: small * 0.5, heading: 0.6, angle: 0, kick: 0 },
        { x: width * 0.75, y: height * 0.7, size: small * 0.33, heading: 3.6, angle: 1, kick: 0 },
    ];
    let hits = 0;
    for (let frame = 0; frame < 20 * 60 * 60; frame++) {
        const before = shapes[0].kick;
        moveShapes(shapes, width, height, 1);
        if (shapes[0].kick > before) hits++;
        const [a, b] = shapes;
        const gap = Math.hypot(a.x - b.x, a.y - b.y) - (a.size + b.size) * RADIUS;
        if (!(gap > -small * 0.02)) throw new Error(`shapes overlap by ${-gap} on ${width}x${height}, frame ${frame}`);
        for (const s of shapes) {
            const inside = s.x >= s.size / 2 && s.x <= width - s.size / 2 && s.y >= s.size / 2 && s.y <= height - s.size / 2;
            if (!inside) throw new Error(`a shape left the ${width}x${height} screen, frame ${frame}`);
        }
    }
    if (hits < 5) throw new Error(`only ${hits} collisions in 20 minutes on ${width}x${height}`);
    console.log(`${width}x${height}: ${hits} collisions`);
}
console.log('drift ok');

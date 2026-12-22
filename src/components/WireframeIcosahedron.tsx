import React, { useRef, useEffect } from "react";
import {
    createIcosahedronPoints,
    rotateX,
    rotateY,
    project
} from "../utils/geometry";
import type { Point3D } from "../utils/geometry";

// 🔁 Rotation speed constant (adjust this value)
const ROTATION_SPEED = 0.002;
// Drift per 60fps frame, and graphic size, both as a fraction of the smaller screen dimension
const DRIFT_SPEED = 0.0008;
const SCREEN_FRACTION = 0.6;
// The geometry is laid out for a 600px square and scaled to fit
const BASE_SIZE = 600;

interface WireframeIcosahedronProps {
    className?: string;
}

const WireframeIcosahedron: React.FC<WireframeIcosahedronProps> = ({ className }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pointsRef = useRef<Point3D[]>(createIcosahedronPoints());
    const angleRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const width = BASE_SIZE;
        const height = BASE_SIZE;

        let size = 0;
        let maxX = 0;
        let maxY = 0;
        let x = 0;
        let y = 0;
        let heading = 0.6; // radians
        let frame = 0;
        let last = performance.now();

        const resize = () => {
            // Keep the same relative spot on screen when the window changes size
            const relX = maxX ? x / maxX : 0.5;
            const relY = maxY ? y / maxY : 0.5;
            size = Math.min(window.innerWidth, window.innerHeight) * SCREEN_FRACTION;
            maxX = window.innerWidth - size;
            maxY = window.innerHeight - size;
            x = relX * maxX;
            y = relY * maxY;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = canvas.height = Math.round(size * dpr);
            canvas.style.width = canvas.style.height = `${size}px`;
        };

        const animate = () => {
            // 60fps frames elapsed, so speed is the same on any monitor; capped after a hidden tab
            const now = performance.now();
            const frames = Math.min((now - last) * 0.06, 6);
            last = now;
            angleRef.current += ROTATION_SPEED * frames;

            // Drift, curving back toward the middle when near an edge
            const step = (size / SCREEN_FRACTION) * DRIFT_SPEED * frames;
            const margin = Math.min(maxX, maxY) * 0.36;
            if (x < margin || x > maxX - margin || y < margin || y > maxY - margin) {
                const toMiddle = Math.atan2(maxY / 2 - y, maxX / 2 - x) - heading;
                const shortestTurn = Math.atan2(Math.sin(toMiddle), Math.cos(toMiddle));
                // A U-turn is at most two turning radii deep, so half the margin always fits on screen
                const maxTurn = step / (margin / 2);
                heading += Math.max(-maxTurn, Math.min(maxTurn, shortestTurn));
            }
            x += Math.cos(heading) * step;
            y += Math.sin(heading) * step;
            canvas.style.transform = `translate(${x}px, ${y}px)`;

            const scale = canvas.width / BASE_SIZE;
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.clearRect(0, 0, width, height);
            // Set in CSS, so it follows the theme
            ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color;

            // Apply 3D rotation to all points using the current angle
            const rotated = pointsRef.current.map((p) => {
                let rotatedPoint = rotateY(p, angleRef.current);
                rotatedPoint = rotateX(rotatedPoint, angleRef.current);
                return rotatedPoint;
            });

            // Draw connections (edges)
            ctx.globalAlpha = 0.25;
            rotated.forEach((point) => {
                const [x1, y1] = project(point, width, height);
                point.connections.forEach((connIdx) => {
                    const connected = rotated[connIdx];
                    const [x2, y2] = project(connected, width, height);

                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.lineWidth = 1;
                    ctx.stroke();
                });
            });

            // Draw vertices
            ctx.globalAlpha = 1;
            rotated.forEach((point) => {
                const [x, y] = project(point, width, height);
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();
            });

            frame = requestAnimationFrame(animate);
        };

        resize();
        window.addEventListener("resize", resize);
        animate();
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className={className}
            aria-hidden="true"
        />
    );
};

export default WireframeIcosahedron;

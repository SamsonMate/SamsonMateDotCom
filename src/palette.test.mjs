// Checks the contrast rules at the top of palette.css, in both themes. Run with: npm test
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./palette.css', import.meta.url), 'utf8');
const shades = Object.fromEntries([...css.matchAll(/--([a-z]+-\d+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const roles = Object.fromEntries(
    [...css.matchAll(/--([\w-]+):\s+light-dark\(var\(--([\w-]+)\),\s*var\(--([\w-]+)\)\)/g)]
        .map((m) => [m[1], { light: shades[m[2]], dark: shades[m[3]] }]),
);

// Contrast ratio as defined by WCAG
const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
};

const TEXT = 4.5;
const LARGE_TEXT_OR_OUTLINE = 3;
const pairs = [
    ['text', 'background', TEXT], ['text', 'surface', TEXT],
    ['text-strong', 'background', TEXT], ['text-strong', 'surface', TEXT], ['text-strong', 'control', TEXT],
    ['text-muted', 'surface', TEXT], ['text-faint', 'background', TEXT],
    ['link', 'background', TEXT], ['link', 'surface', TEXT],
    ['on-accent', 'accent-fill', TEXT],
    ['accent', 'background', TEXT], ['accent', 'surface', TEXT],
    ['border', 'background', LARGE_TEXT_OR_OUTLINE], ['border', 'surface', LARGE_TEXT_OR_OUTLINE],
];

for (const [front, behind, minimum] of pairs) {
    for (const theme of ['light', 'dark']) {
        const ratio = contrast(roles[front][theme], roles[behind][theme]);
        if (!(ratio >= minimum)) throw new Error(`${theme}: ${front} on ${behind} is ${ratio.toFixed(2)}, needs ${minimum}`);
    }
}
console.log('palette ok');

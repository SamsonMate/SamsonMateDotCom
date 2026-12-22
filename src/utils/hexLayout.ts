export const GAP = 12;
const MIN_CELL_WIDTH = 170;
const MAX_COLUMNS = 3;
// While a cell is open, all the others shrink by this much to make room beside it
const CLOSED_SCALE = 0.72;
// On pages narrower than this (phones) the cells form a small centred block, and an open one takes the whole width
const NARROW_PAGE = 432;
const NARROW_CELL = 0.355;
const HOVER_SCALE = 1.08;
const SQRT3 = Math.sqrt(3);

// Pointy-top hexagon: x/y is the centre, cap is the height of the slanted part at each end
export type Hex = { x: number; y: number; width: number; height: number; cap: number };

/** Space between two hexagons, measured straight across their facing edges */
export const gapBetween = (a: Hex, b: Hex) => {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    return Math.max(
        dx - (a.width + b.width) / 2,
        dx / 2 + dy * (SQRT3 / 2) - (a.height + b.height) * (SQRT3 / 4),
    );
};

/**
 * How many cells go in each row. Rows are filled to the column count, and no row may hold a single cell:
 * a leftover one takes a neighbour from the row above (7 cells: 3, 2, 2).
 * With 2 columns and an odd count there is nothing to take, so the last row stays at 1.
 */
export function rowSizes(count: number, columns: number) {
    const rows: number[] = [];
    for (let left = count; left > 0; left -= columns) rows.push(Math.min(left, columns));
    const last = rows.length - 1;
    if (last > 0 && rows[last] === 1 && columns > 2) {
        rows[last - 1]--;
        rows[last]++;
    }
    return rows;
}

/** Column count and cell width that fit the page */
function gridColumns(width: number) {
    // The shifted rows need half a cell (and half a gap) more than the columns themselves
    const cellWidth = (columns: number) => (width - (columns - 0.5) * GAP) / (columns + 0.5);
    let columns = MAX_COLUMNS;
    while (columns > 2 && cellWidth(columns) < MIN_CELL_WIDTH) columns--;
    return { columns, w: width < NARROW_PAGE ? width * NARROW_CELL : cellWidth(columns) };
}

/** Width of the open cell and of the others while it is open. Depends only on the page width, so every project opens to the same size. */
export function openSizes(width: number) {
    const { columns, w } = gridColumns(width);
    if (width < NARROW_PAGE) return { big: width, small: w };
    const small = w * CLOSED_SCALE;
    return { big: width - (columns - 1) * (small + GAP), small };
}

/** Space to reserve for the grid: enough for any of `total` cells, or of any search result, to be open */
export function gridHeight(total: number, width: number, contentHeight: number) {
    let height = 0;
    for (let n = 1; n <= total; n++) {
        for (let i = 0; i < n; i++) {
            const [top, bottom] = extent(openInPlace(restingCells(n, width), i, width, contentHeight));
            height = Math.max(height, bottom - top);
        }
    }
    return height;
}

/**
 * Honeycomb with every second row shifted half a cell, and the same GAP along every edge.
 * open/hover are cell indexes, or -1 for none. Hover is ignored while a cell is open.
 */
export function hexLayout(count: number, open: number, hover: number, width: number, contentHeight: number, height: number) {
    let cells = restingCells(count, width);
    // The closed grid sits in the middle of the reserved space, leaving room to grow both ways
    const [restTop, restBottom] = extent(cells);
    let shift = (height - restTop - restBottom) / 2;
    if (open >= 0) {
        cells = openInPlace(cells, open, width, contentHeight);
        // Everything moves together, and only as far as needed to stay clear of the sections above and below
        const [top, bottom] = extent(cells);
        shift = Math.max(-top, Math.min(height - bottom, shift));
    } else if (hover >= 0) {
        growOnHover(cells, hover);
    }
    return cells.map((c) => ({ ...c, y: c.y + shift }));
}

/** Top and bottom of a group of cells */
const extent = (cells: Hex[]) => cells.length === 0 ? [0, 0] : [
    Math.min(...cells.map((c) => c.y - c.height / 2)),
    Math.max(...cells.map((c) => c.y + c.height / 2)),
];

function restingCells(count: number, width: number): Hex[] {
    const { columns, w } = gridColumns(width);
    const cap = w / (2 * SQRT3);
    const margin = (width - (columns + 0.5) * w - (columns - 0.5) * GAP) / 2;
    return rowSizes(count, columns).flatMap((size, row) =>
        Array.from({ length: size }, (_, column) => ({
            x: margin + w / 2 + (column + (row % 2) / 2) * (w + GAP),
            y: row * (w + GAP) * (SQRT3 / 2),
            width: w,
            height: 4 * cap,
            cap,
        })),
    );
}

/** Grow one cell a little and slide every other cell outward by the same amount, so no gap gets smaller */
function growOnHover(cells: Hex[], hover: number) {
    const { x, y, width, height, cap } = cells[hover];
    const push = (width * (HOVER_SCALE - 1)) / 2;
    cells.forEach((c, i) => {
        if (i === hover) return;
        // Direction of the hovered cell's edge that faces this cell
        const edge = Math.round(Math.atan2(c.y - y, c.x - x) / (Math.PI / 3)) * (Math.PI / 3);
        c.x += Math.cos(edge) * push;
        c.y += Math.sin(edge) * push;
    });
    cells[hover] = { x, y, width: width * HOVER_SCALE, height: height * HOVER_SCALE, cap: cap * HOVER_SCALE };
}

const regular = (x: number, y: number, width: number): Hex =>
    ({ x, y, width, height: (2 * width) / SQRT3, cap: width / (2 * SQRT3) });

/**
 * Grow one cell around its own centre and slot the others, all the same smaller size, back together around it.
 * Cells beside it stay beside it, on the same side. Rows above stay above and rows below stay below.
 */
function openInPlace(cells: Hex[], open: number, width: number, contentHeight: number) {
    const { x, y } = cells[open];
    const { big: bigWidth, small } = openSizes(width);
    const step = small + GAP;
    const rowStep = step * (SQRT3 / 2);
    const rows = [...new Set(cells.map((c) => c.y))].map((rowY) => cells.flatMap((c, i) => (c.y === rowY ? [i] : [])));
    const openRow = rows.findIndex((row) => row.includes(open));
    const left = rows[openRow].filter((i) => i < open);
    const right = rows[openRow].filter((i) => i > open);
    const above = rows.slice(0, openRow).reverse();
    const below = rows.slice(openRow + 1);

    const cap = bigWidth / (2 * SQRT3);
    const big = {
        x: Math.max(bigWidth / 2, Math.min(width - bigWidth / 2, x)),
        y,
        width: bigWidth,
        // Regular hexagon, stretched only when the text needs more room
        height: Math.max(2 * cap, contentHeight) + 2 * cap,
        cap,
    };
    const placed = new Map([[open, big]]);

    if (bigWidth < width) {
        // Moves sideways only as far as needed to leave room for the cells on each side
        big.x = Math.max(bigWidth / 2 + left.length * step, Math.min(width - bigWidth / 2 - right.length * step, x));
        // In an outer row, the cells beside it make way for the next row to share its side
        const lift = (Number(below.length === 0) - Number(above.length === 0)) * (rowStep / 2);
        for (const i of [...left, ...right]) {
            const side = Math.sign(i - open);
            placed.set(i, regular(big.x + side * ((bigWidth - small) / 2) + (i - open) * step, y + lift, small));
        }
    } else {
        // No room beside it: earlier cells go above and later ones below
        if (left.length > 0) above.unshift(left);
        if (right.length > 0) below.unshift(right);
    }

    // direction: 1 fills downward from the open row, -1 upward
    const fill = (groups: number[][], direction: number) => {
        const beside = bigWidth < width ? [...left, ...right] : [];
        const startY = beside.length > 0 ? placed.get(beside[0])!.y : y;
        groups.forEach((group, depth) => {
            const previous = depth === 0 ? beside : groups[depth - 1];
            // Outermost first, so the cells nearest the tip slot in against them
            const order = [...group].sort((a, b) => Math.abs(cells[b].x - big.x) - Math.abs(cells[a].x - big.x));
            for (const i of order) {
                const target = { x: cells[i].x, y: startY + direction * (depth + 1) * rowStep };
                // Leaves at least half a cell on each side for the rest of its row
                const room = (cellsBeside: number) => small / 2 + (cellsBeside * step) / 2 - 0.001;
                const position = group.indexOf(i);
                const inOrder = (spot: { x: number; y: number }) =>
                    spot.x >= room(position) && spot.x <= width - room(group.length - 1 - position)
                    && group.every((j) => !placed.has(j) || (spot.x - placed.get(j)!.x) * (i - j) > 0)
                    && previous.every((j) => Math.abs(cells[j].x - cells[i].x) > cells[i].width || (spot.y - placed.get(j)!.y) * direction > 0)
                    && (spot.y - y) * direction > 0;
                placed.set(i, { ...regular(0, 0, small), ...nearestSnugSpot(target, small, [...placed.values()], big, width, inOrder) });
            }
        });
    };
    fill(below, 1);
    fill(above, -1);
    return cells.map((_, i) => placed.get(i)!);
}

/** The free spot closest to the target where a cell of this width touches two things: other cells or the page edge */
function nearestSnugSpot(
    target: { x: number; y: number }, width: number, placed: Hex[], big: Hex, pageWidth: number,
    allowed: (spot: { x: number; y: number }) => boolean,
) {
    // Every line (ax + by = c) the centre can rest on: GAP away from each placed cell, the page edges,
    // and half a cell either side of the open cell's tip, so the tip points between two cells
    const half = (width + GAP) / 2;
    const lines = [[1, 0, width / 2], [1, 0, pageWidth - width / 2], [1, 0, big.x - half], [1, 0, big.x + half]];
    for (const o of placed) {
        const across = (width + o.width) / 2 + GAP;
        const slanted = ((2 * width) / SQRT3 + o.height) * (SQRT3 / 4) + GAP;
        for (const sx of [-1, 1]) {
            lines.push([1, 0, o.x + sx * across]);
            for (const sy of [-SQRT3 / 2, SQRT3 / 2]) lines.push([sx / 2, sy, (sx / 2) * o.x + sy * o.y + slanted]);
        }
    }
    let best = { ...target, distance: Infinity };
    lines.forEach(([a1, b1, c1], i) => lines.slice(i + 1).forEach(([a2, b2, c2]) => {
        const det = a1 * b2 - a2 * b1;
        if (Math.abs(det) < 1e-9) return; // parallel
        const spot = { x: (c1 * b2 - c2 * b1) / det, y: (a1 * c2 - a2 * c1) / det };
        const distance = Math.hypot(spot.x - target.x, spot.y - target.y);
        if (distance >= best.distance || spot.x < width / 2 - 0.001 || spot.x > pageWidth - width / 2 + 0.001 || !allowed(spot)) return;
        const cell = regular(spot.x, spot.y, width);
        // Exactly GAP from the nearest one: no overlap, and not floating loose
        if (Math.abs(Math.min(...placed.map((o) => gapBetween(cell, o))) - GAP) < 0.001) best = { ...spot, distance };
    }));
    return { x: best.x, y: best.y };
}

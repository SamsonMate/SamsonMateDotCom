export const GAP = 12;
const MIN_CELL_WIDTH = 170;
const MAX_COLUMNS = 3;
// The honeycomb stops growing here; an open row still takes the whole width
const MAX_HONEYCOMB = 832;
// Height of the slanted corners of an open row
const ROW_CAP = 32;
// On pages narrower than this (phones) the cells form a small centred block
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

/**
 * Honeycomb with every second row shifted half a cell, and the same GAP along every edge. Also returns its total height.
 * open/hover are cell indexes, or -1 for none. Hover is ignored while a cell is open.
 */
export function hexLayout(count: number, open: number, hover: number, width: number, rowHeight: number) {
    const cells = restingCells(count, width);
    if (open >= 0) openAsRow(cells, open, width, rowHeight);
    const height = bottomOf(cells);
    if (open < 0 && hover >= 0) growOnHover(cells, hover);
    return { cells, height };
}

const bottomOf = (cells: Hex[]) => Math.max(0, ...cells.map((c) => c.y + c.height / 2));

/** Stretch one cell across the page. Cells before it stay where they are, and the ones after it move straight down to make room. */
function openAsRow(cells: Hex[], open: number, width: number, rowHeight: number) {
    const top = open > 0 ? bottomOf(cells.slice(0, open)) + GAP : 0;
    const after = cells.slice(open + 1);
    if (after.length > 0) {
        const down = top + rowHeight + GAP - (after[0].y - after[0].height / 2);
        for (const c of after) c.y += down;
    }
    cells[open] = { x: width / 2, y: top + rowHeight / 2, width, height: rowHeight, cap: Math.min(ROW_CAP, width * 0.06) };
}

function restingCells(count: number, pageWidth: number): Hex[] {
    const width = Math.min(pageWidth, MAX_HONEYCOMB);
    const { columns, w } = gridColumns(width);
    const cap = w / (2 * SQRT3);
    const margin = (width - (columns + 0.5) * w - (columns - 0.5) * GAP) / 2;
    return rowSizes(count, columns).flatMap((size, row) =>
        Array.from({ length: size }, (_, column) => ({
            x: margin + w / 2 + (column + (row % 2) / 2) * (w + GAP),
            y: 2 * cap + row * (w + GAP) * (SQRT3 / 2),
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

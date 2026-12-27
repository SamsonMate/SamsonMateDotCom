// Run with: npm test
import { GAP, gapBetween, hexLayout, rowSizes } from './hexLayout.ts';

const near = (a: number, b: number) => Math.abs(a - b) < 0.01;

const expectedRows: [number, number, string][] = [
    [1, 3, '1'], [2, 3, '2'], [3, 3, '3'], [4, 3, '2,2'], [5, 3, '3,2'], [6, 3, '3,3'], [7, 3, '3,2,2'],
    [10, 3, '3,3,2,2'], [6, 2, '2,2,2'], [5, 2, '2,2,1'],
];
for (const [count, columns, rows] of expectedRows) {
    const got = rowSizes(count, columns).join();
    if (got !== rows) throw new Error(`${count} cells in ${columns} columns gave rows ${got}, expected ${rows}`);
}

for (const width of [320, 356, 460, 623, 624, 715, 832, 1200]) {
    for (let count = 1; count <= 9; count++) {
        const rest = hexLayout(count, -1, -1, width, 0);
        for (let active = -1; active < count; active++) {
            const check = (ok: boolean, problem: string) => {
                if (!ok) throw new Error(`${problem}: width ${width}, count ${count}, active ${active}`);
            };

            // Closed, with or without one hovered: every cell is exactly GAP from its nearest neighbour or, beside a hovered one, no closer
            const hovered = hexLayout(count, -1, active, width, 0);
            check(hovered.height === rest.height, 'hovering changed the height');
            hovered.cells.forEach((a, i) => {
                const nearest = Math.min(...hovered.cells.filter((b) => b !== a).map((b) => gapBetween(a, b)));
                check(nearest > GAP - 0.01, `cell ${i} is too close (${nearest})`);
                if (count > 1 && (active === -1 || i === active)) check(near(nearest, GAP), `cell ${i} gap is ${nearest}`);
            });
            if (active === -1) continue;

            for (const rowHeight of [120, 400, 900]) {
                const { cells, height } = hexLayout(count, active, -1, width, rowHeight);
                const row = cells[active];
                const top = (i: number) => cells[i].y - cells[i].height / 2;
                const bottom = (i: number) => cells[i].y + cells[i].height / 2;
                check(near(row.x, width / 2) && near(row.width, width) && near(row.height, rowHeight), 'the row does not fill the page');
                check(near(Math.min(...cells.map((_, i) => top(i))), 0), 'does not start at the top');
                check(near(Math.max(...cells.map((_, i) => bottom(i))), height), 'the height is wrong');

                // The others keep their size, column and order, with the same gap above and below the row
                const before = cells.map((_, i) => i).slice(0, active);
                const after = cells.map((_, i) => i).slice(active + 1);
                if (before.length > 0) check(near(top(active) - Math.max(...before.map(bottom)), GAP), 'wrong gap above the row');
                if (after.length > 0) check(near(Math.min(...after.map(top)) - bottom(active), GAP), 'wrong gap below the row');
                for (const group of [before, after]) for (const i of group) {
                    check(near(cells[i].x, rest.cells[i].x) && cells[i].width === rest.cells[i].width, `cell ${i} moved sideways or changed size`);
                    check(near(cells[i].y - rest.cells[i].y, cells[group[0]].y - rest.cells[group[0]].y), `cell ${i} left its group`);
                }
                check(before.every((i) => near(cells[i].y, rest.cells[i].y)), 'a cell before the row moved');
            }
        }
    }
}
console.log('hexLayout ok');

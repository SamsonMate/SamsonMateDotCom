// Run with: npm test
import { GAP, gapBetween, gridHeight, hexLayout, openSizes, rowSizes } from './hexLayout.ts';

const near = (a: number, b: number) => Math.abs(a - b) < 0.01;

const expectedRows: [number, number, string][] = [
    [1, 3, '1'], [2, 3, '2'], [3, 3, '3'], [4, 3, '2,2'], [5, 3, '3,2'], [6, 3, '3,3'], [7, 3, '3,2,2'],
    [10, 3, '3,3,2,2'], [6, 2, '2,2,2'], [5, 2, '2,2,1'],
];
for (const [count, columns, rows] of expectedRows) {
    const got = rowSizes(count, columns).join();
    if (got !== rows) throw new Error(`${count} cells in ${columns} columns gave rows ${got}, expected ${rows}`);
}

const TOTAL = 9;
for (const width of [320, 356, 460, 623, 624, 715, 832]) {
    const { big, small } = openSizes(width);
    for (const contentHeight of [0, 300, 700]) {
        const height = gridHeight(TOTAL, width, contentHeight);
        for (let count = 1; count <= TOTAL; count++) {
            const rest = hexLayout(count, -1, -1, width, contentHeight, height);
            for (let active = -1; active < count; active++) {
                for (const mode of ['open', 'hover']) {
                    const isOpen = mode === 'open' && active >= 0;
                    const cells = hexLayout(count, isOpen ? active : -1, isOpen ? -1 : active, width, contentHeight, height);
                    const check = (ok: boolean, problem: string) => {
                        if (!ok) throw new Error(`${problem}: width ${width}, content ${contentHeight}, count ${count}, ${mode} ${active}`);
                    };
                    cells.forEach((a, i) => {
                        const nearest = Math.min(...cells.filter((b) => b !== a).map((b) => gapBetween(a, b)));
                        check(nearest > GAP - 0.01, `cell ${i} is too close (${nearest})`);
                        if (count > 1 && (active === -1 || (!isOpen && i === active))) check(near(nearest, GAP), `cell ${i} gap is ${nearest}`);
                        if (!isOpen) return;
                        check(a.x - a.width / 2 > -0.01 && a.x + a.width / 2 < width + 0.01, `cell ${i} is off the page`);
                        check(a.y - a.height / 2 > -0.01 && a.y + a.height / 2 < height + 0.01, `cell ${i} is outside the grid`);
                        check(near(a.width, i === active ? big : small), `cell ${i} is the wrong size`);
                        if (i === active) return;

                        // Neighbours stay neighbours
                        check(near(nearest, GAP), `cell ${i} is not slotted in (${nearest})`);
                        const sameRow = near(rest[i].y, rest[active].y);
                        if (sameRow && big < width) check((a.x - cells[active].x) * (i - active) > 0, `cell ${i} swapped sides`);
                        else check((a.y - cells[active].y) * (i - active) > 0, `cell ${i} is on the wrong side of the open row`);
                        rest.forEach((r, j) => {
                            if (j > i && j !== active && near(r.y, rest[i].y)) check(cells[j].x > a.x, `cells ${i} and ${j} swapped places`);
                        });
                    });
                }
            }
        }
    }
}
console.log('hexLayout ok');

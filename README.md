# SamsonMate.com

My personal website: a single scrolling page with my experience, projects, my tech skills and how to contact me.

Built with **React 19**, **TypeScript** and **Vite**, with plain CSS. The honeycomb, background animation, search and theming are written from scratch, with no UI, animation or layout library.

## Features

- [Honeycomb of projects](#hexagon-tiling) that grow in place when opened and push their neighbours aside
- [Live project search](#project-search)
- [Two drifting 3D wireframes](#moving-background) in the style of an old vector monitor, with a pause button
- A [secret sandbox](#secret-sandbox), linked from the bottom of the page
- [Light and dark themes](#colours-and-themes) from one colour palette
- [Navigation](#navigation) that highlights the section you're reading
- Layouts for desktop and phones

## Getting started

You need [Node.js](https://nodejs.org) 22.18 or newer, because the tests run TypeScript directly.

```sh
git clone https://github.com/SamsonMate/SamsonMateDotCom.git
cd SamsonMateDotCom
npm install
npm run dev
```

Then open <http://localhost:5173>.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server and reloads on save |
| `npm run build` | Runs the tests and type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Checks the hexagon layout, movement, physics and colour contrast |

`overrides` in `package.json` keeps `minimatch`, a package ESLint uses, on version 6. Newer versions pull in `@isaacs/nonrecursive-glob-match`, which is left out on purpose.

## Project structure

```text
index.html             Page shell, description and link preview tags
retro.html             Page shell of the secret sandbox
public/
  _headers             Security and caching headers, read by Cloudflare
  preview.png          Picture shown when the site is shared
  theme.js             Applies the saved theme before the first paint
src/
  App.tsx              Section list, navigation and scroll highlighting
  Sandbox.tsx          The secret sandbox
  palette.css          Every colour on the site
  palette.test.mjs     Contrast checks for those colours
  index.css, App.css   Base styles and page layout
  components/          Background, theme switch, pause button and icons
  sections/            One file per section of the page
  utils/
    projects.ts        Project data
    skills.ts          Skill data
    hexLayout.ts       Hexagon positions
    hexLayout.test.ts  Checks for those positions
    drawShapes.ts      Drawing the 3D shapes in each style
    drift.ts           Movement of the background shapes
    drift.test.ts      Checks for that movement
    toyPhysics.ts      Flinging and collisions in the sandbox
    toyPhysics.test.ts Checks for those physics
    icons.ts           Shared icon paths
    geometry.ts        3D points, rotation and projection
    useMotion.ts       Whether animations are paused
```

## Editing the content

| To change | Edit |
|---|---|
| Projects | `src/utils/projects.ts` |
| Tech Skills | `src/utils/skills.ts` |
| About, experience, contact | The matching file in `src/sections/` |
| Resume PDF | Overwrite `public/resume.pdf`, without a phone number |
| Section order or names | The `sections` list in `src/App.tsx` |
| Colours | `src/palette.css` |

Projects need a `name`, `tech` and `bullets` (which can be empty); `dates`, `link` and `image` are optional. The honeycomb and search pick up new ones automatically.

To show a picture or GIF inside a project's hexagon, put the file in `public/projects/` and add this to the project:

```ts
image: { src: "/projects/fog-world.gif", alt: "The player grappling across the fog" },
```

It's shown at 320 × 180, so 640 × 360 looks sharp. Other shapes are fitted in without cropping. It only loads when the hexagon is opened, and GIFs hold still while animations are paused.

## How it works

### Hexagon tiling

CSS has no honeycomb layout, so `hexLayout.ts` calculates the centre and size of every hexagon. React passes those to CSS, which draws the shapes with `clip-path` and animates between positions.

**Resting grid.** Every second row is shifted by half a hexagon. With hexagon width `w` and gap `g`, centres are `w + g` apart across and `(w + g) × √3/2` apart down. That makes the gap the same 12px along all six edges.

**Rows.** There are 3 hexagons per row, or 2 on narrow screens. On phones they're smaller and sit in a centred block. A row can't hold just one: a leftover takes a neighbour from the row above, so 7 projects become 3, 2, 2. The exception is an odd number in the 2-column layout, where the last row keeps one.

**Hover.** The hexagon grows by 8%. Each of the others slides away in the direction of the edge facing it, so no gap gets smaller.

**Opening.** The hexagon grows around its own centre, and the rest shrink to one smaller size and slot back together around it:

1. Hexagons in the same row stay on their side of it. In the top or bottom row they also slide half a row, so the next row can share the space beside it.
2. The other rows fill in from the outside. For each hexagon, the code works out every line it could rest against: the page edges, 12px from each hexagon already placed, and half a hexagon either side of the open one's tip.
3. Where two of those lines cross is a snug spot. The free one closest to the hexagon's place in the honeycomb wins, as long as its row stays in order and on the same side of the open one.
4. On phones there's no room beside it, so earlier hexagons go above it and later ones below.
5. If the result would reach the search bar or the next section, everything moves together to stay clear.

**Reserved space.** The section is always tall enough for any project to be open, so opening one never moves the rest of the page. That height comes from the longest description, measured from hidden copies.

`hexLayout.test.ts` tries many combinations of page width, project count, text height and open or hovered hexagon. It checks that nothing overlaps, leaves the reserved space or swaps places, that every hexagon is slotted against another, and that the row rule holds.

### Project search

The search box filters as you type. It splits the query into words, ignores capitals, and keeps a project only if **every** word appears somewhere in its name, tech, dates or description. Word order doesn't matter, so `python network` and `network python` give the same results.

It matches parts of words (`java` finds JavaScript) but doesn't correct typos. The remaining hexagons then slide together into a new honeycomb.

### Moving background

Both shapes are icosahedrons: 12 points joined by 30 edges, drawn on a `<canvas>` without a 3D library. For each frame, the code:

1. Rotates every point around the Y and X axes.
2. Projects it to 2D, so nearer points spread out more than distant ones.
3. Draws the edges faintly, then the points on top. The last few frames are drawn again, fainter each time, which leaves the trail of an old vector monitor. Points behind text fade further, so they don't get in the way of reading.

The drift is separate from the spin. Each shape travels in a straight line until it nears an edge, then steers gradually back toward the middle. When the two touch, each one's movement is mirrored away from the other, and both spin faster for a moment. `drift.test.ts` simulates 20 minutes on five screen sizes to check that they never overlap or leave the screen.

Size and speed scale with the screen, and movement is based on elapsed time, so it looks the same on a 60Hz or 144Hz monitor. The background redraws only 24 times a second, which suits the look and saves battery.

The pause button stops the background and every other animation, and the choice is remembered. Visitors whose device is set to reduce motion start with it paused.

### Secret sandbox

The grey link at the bottom of the page opens a page for playing with the shapes. You can fling them around, drop them in the recycle bin, create new ones (up to 10), and switch between pixel art, vector and modern styles.

The pixel art style works out which squares of a coarse grid each line passes through and fills them in without smoothing.

The shapes have their own physics here, in `toyPhysics.ts`. Letting go of one keeps the speed your pointer had. Bigger shapes are heavier, and a collision keeps the total momentum but loses some energy, so both shapes are knocked away, spin faster and wobble for a moment. Flung shapes slow down gradually until they're drifting again.

The rotation seed is turned into a starting angle, tilt, speed and direction of spin, so the same number always gives the same rotation.

A canvas is just a picture to the browser, so every shape has an invisible round button on top of it. That's what you grab, and it also makes the shapes work with a keyboard: arrow keys move the selected one and Delete removes it.

### Colours and themes

`palette.css` has two layers:

- **Shades** are the raw blues and greys, numbered from light (50) to dark (950 and up).
- **Roles** say what a colour is for, such as `--text`, `--surface` or `--accent`. Each picks one shade for light mode and one for dark, using CSS `light-dark()`.

Styles use roles only, never raw colours, so a change in one place applies everywhere. Blue always means "interactive or selected". `palette.test.mjs` checks that text and outlines meet the WCAG contrast minimums in both themes.

The site follows the visitor's system theme until they use the switch, then remembers their choice in `localStorage`. The build uses Lightning CSS to rewrite `light-dark()` for older browsers.

### Navigation

Sections are only as tall as their content, so a short one near the end may never reach the top of the screen. To highlight it anyway, the code uses an invisible marker that slides from the top of the screen to the bottom as you scroll through the page. The section under the marker is highlighted.

### Email prompt

A plain `mailto:` link does nothing for visitors without an email app set up. The email button opens a small prompt instead, with the choice of an email app, Gmail or copying the address.

## Deployment

`npm run build` produces a static site in `dist/` that any static host can serve. `wrangler.jsonc` sets it up for Cloudflare Workers, and `public/_headers` allows only the site's own scripts and styles, plus Cloudflare Web Analytics for visitor statistics. Anything else loaded from another site has to be added there.

The build runs the tests first, so a change that fails them never goes live.

To deploy on every push, import this repo in the Cloudflare dashboard under **Workers & Pages** with:

| Setting | Value |
|---|---|
| Project name | `samsonmate-dot-com` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

To deploy by hand, run those two commands locally.

## Credits and licence

This site was developed with the assistance of Claude Opus 5.5 and 5.6, AI models by Anthropic, under human oversight and verification.

Icons are from [Bootstrap Icons](https://icons.getbootstrap.com) (MIT). The font is [IBM Plex Mono](https://github.com/IBM/plex), and the sandbox uses [Silkscreen](https://fonts.google.com/specimen/Silkscreen) (both SIL Open Font License).

The code is licensed under the [GNU General Public License v3.0](LICENSE).

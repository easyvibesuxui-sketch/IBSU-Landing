# IBSU F · paper-cut parallax landing

One long scroll story in four cut-paper scenes (AIL-207, plan AIL-203):

1. The first page: a boy and a girl read a book; the IBSU snitch flies out of it.
2. Memories: four memory boxes open one by one.
3. "What will I study?": the label, and the school pennants (desktop) or paper tags (narrow screens), each a link to its IBSU school page (same pages as D).
4. They walk to the laptop; the view pushes into the screen, the screen tears open and the IBSU site (`/d/ibsu/`) takes over.

Every picture is a Kling layer from `/opt/projects/knowledge/artifacts/ibsu/f/assets/` (desktop set in `public/media/f/d`, phone set in `public/media/f/p`, snitch sprite, logo and memory photos in `public/media/f/x`). The laptop screen and the rip use a photo of the live IBSU home page at each size (`site-shot.webp` in `d/` at 1440 px wide, `p/` at 390 px, both from scroll 0 down), so the torn halves show the same page that opens. Code only places and moves them, and draws the real text on 9-slice Kling paper.

## Run

    npm ci
    npm run dev        # http://localhost:5173
    npm run build      # dist/ (relative base, works under /IBSU-Landing/f/)
    npx vite preview

## Code

- `src/engine.js`: sticky stages, depth planes P0-P5 (scroll speed, pointer depth, paper hinge), per-scene lazy loading, one rAF loop (transform and opacity only), reduced-motion still scenes.
- `src/scenes.js`: the four scenes, their layers, interactions and the snitch paths.
- `src/main.js`: Lenis, the snitch layer, the site frame at the end, keyboard focus, skip and replay.
- `src/styles/f.css`, `src/content/{en,ka}.json`, `src/i18n.js` (EN / GE toggle, as in D).

For checks, `window.F.go('memories', 0.5)` scrolls the story to a scene and its progress.

# IBSU F · paper-cut story (v2: calm)

One long scroll story in four steps (AIL-207; v2 for AIL-203 from Aurelia's spec on AIL-213):

1. The first page: a boy and a girl read a book; the IBSU snitch flies out of it.
2. Memories: four memory boxes open one by one.
3. "What will I study?": the label and five navy school pennants (desktop) or navy paper tags (narrow screens), each a link to its IBSU school page (same pages as D).
4. They walk to the laptop; the view pushes into the screen, the background stops and fades, the photo on the screen cross-fades to the IBSU site (`/d/ibsu/`), which takes over.

v2 puts all four steps on one quiet Kling background: a paper landscape loop (`public/media/f/bg/`, AIL-214), fixed behind every step. It plays 5 s on load, then only while the visitor scrolls, and eases to a stop about 3 s after the scroll ends; it pauses when the tab is hidden and when the site takes over. Reduced motion or Save-Data shows the still. Each step shows only its subjects; between steps the subjects fade out and rise 24 px, and the next ones fade in from below, scrubbed by the scroll. Text sits straight on the paper in navy (no plates); gold is only the snitch and the focus ring.

Every picture is a Kling layer from `/opt/projects/knowledge/artifacts/ibsu/f/assets/` (desktop set in `public/media/f/d`, phone set in `public/media/f/p`, snitch sprite, logo and memory photos in `public/media/f/x`, background in `public/media/f/bg`). `s2-box` and `s3-tag-navy(-lit)` are pixel recolours of the v1 Kling layers to navy (`assets/v2/tools/recolor_box.py`, `recolor_tag.py`). The laptop screen shows a photo of the live IBSU home page at each size (`site-shot.webp`, 1440 px and 390 px wide). Code only places and moves the art and draws the real text.

## Run

    npm ci
    npm run dev        # http://localhost:5173
    npm run build      # dist/ (relative base, works under /IBSU-Landing/f/)
    npx vite preview

## Code

- `src/engine.js`: fixed stages over tall scroll sections, the scroll-scrubbed step cross-fade, per-step lazy loading, one rAF loop (transform and opacity only), reduced-motion still steps.
- `src/scenes.js`: the four steps, their layers, interactions and the snitch paths.
- `src/main.js`: Lenis, the background loop and its playback rules, the snitch layer, the site frame at the end, keyboard focus, skip and replay.
- `src/styles/f.css`, `src/content/{en,ka}.json`, `src/i18n.js` (EN / GE toggle, as in D).

For checks, `window.F.go('memories', 0.5)` scrolls the story to a scene and its progress.

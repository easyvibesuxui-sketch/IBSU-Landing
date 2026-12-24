// The gold frame's opening on the stage (AIL-304 fixes). All four storybook steps share one Kling frame and fit it
// the same way: landscape = the 2400 x 1355 frame canvas covers the stage (at least 80 % of its width shows), portrait
// = the phone frame as a 9-slice border scaled to the screen width. The nav sits just inside the opening, clear of the
// frame's band and its corner ornaments, and the story lines start below the nav.

const D = { size: [2400, 1355], band: [178, 109], minShow: 0.8 }; // side and top band of media/f/sb/d/frame (px)
// phone frame: top band 171 px; sideways the nav keeps clear of the corner ornament, which reaches 206 px in (the plain
// side band is 141 px)
const P = { width: 1536, band: [206, 171], side: 141 };
export const frameTall = matchMedia('(max-aspect-ratio: 1/1)');

let clear = 88; // the lowest y the nav covers on the stage, plus a gap (set by placeNav)

// the frame's inner edge on the stage: { t, x } in px (top band, side band; never below 0)
export function frameInset(vw, vh) {
  if (frameTall.matches) {
    const k = vw / P.width;
    return { t: P.band[1] * k, x: P.band[0] * k };
  }
  const ar = D.size[0] / D.size[1];
  const W = Math.min(Math.max(vw, vh * ar), vw / D.minShow), H = W / ar, k = W / D.size[0];
  return { t: Math.max(0, (vh - H) / 2 + D.band[1] * k), x: Math.max(0, (vw - W) / 2 + D.band[0] * k) };
}

// Puts the nav inside the opening (CSS reads --fr-t / --fr-x while the story runs) and notes where it ends
export function placeNav(nav, vw, vh) {
  if (!nav) return;
  const { t, x } = frameInset(vw, vh);
  nav.style.setProperty('--fr-t', `${t.toFixed(1)}px`);
  nav.style.setProperty('--fr-x', `${x.toFixed(1)}px`);
  // portrait: the plain side band, so the story lines start inside the picture, not on the frame's mat
  document.documentElement.style.setProperty('--fr-side', frameTall.matches ? `${((P.side * vw) / P.width).toFixed(1)}px` : '0px');
  if (nav.dataset.phase === 'site') return;
  const b = nav.getBoundingClientRect().bottom;
  clear = Math.round(b + (vw <= 720 ? 18 : 22));
  document.documentElement.style.setProperty('--nav-clear', `${clear}px`);
}

// the top a story line may start at (below the nav)
export const navClear = () => clear;

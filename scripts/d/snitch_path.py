"""D: the snitch path (code layer that covers the Kling firefly).

Input: assets-src/d/snitch-path-raw.json — per video frame (24 fps, 605 frames) [x, y, size, opacity] in 16:9 frame
fractions. Built in AIL-184 from a bright-blob tracker over the whole film, anchored by hand in the library and hall
(where the tracker locked onto the trail's tail or the window glow).
This script adds the laptop shot (frames 546-604), which the raw path left empty:
  546-549  the hall shot ends: the snitch flies on toward the laptop and out of frame
  550-562  cut to the laptop: the snitch drops in from the top and hovers while the girl opens the laptop
  563-576  it dives onto the screen where the firefly's light appears (measured on the frames)
  577-604  it settles on the screen centre (measured: 0.509, 0.542), the point the ending zooms into
and writes public/media/snitch-path.json: {fps, frames: [[x, y, size, opacity, vx, vy]]} where (vx, vy) is the
smoothed velocity (frame fractions per frame), used to bank the snitch and stretch its trail."""
import json, math, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
raw = json.load(open(os.path.join(ROOT, 'assets-src', 'd', 'snitch-path-raw.json')))
fr = [list(f) for f in raw['frames']]
N = len(fr)


def interp(keys, i):
    ks = sorted(keys)
    if i <= ks[0][0]:
        return list(ks[0][1:])
    for (a, *pa), (b, *pb) in zip(ks, ks[1:]):
        if a <= i <= b:
            t = (i - a) / (b - a)
            t = t * t * (3 - 2 * t)  # ease between anchors
            return [pa[k] + (pb[k] - pa[k]) * t for k in range(len(pa))]
    return list(ks[-1][1:])


# hall exit, then the laptop shot: (frame, x, y, size, opacity)
LAPTOP = [
    (540, 0.5615, 0.412, 0.022, 1), (546, 0.60, 0.30, 0.024, 1), (549, 0.64, 0.16, 0.026, 0),
    (550, 0.60, -0.06, 0.03, 0), (551, 0.585, 0.02, 0.03, 1), (555, 0.55, 0.22, 0.03, 1),
    (558, 0.535, 0.30, 0.028, 1), (561, 0.53, 0.33, 0.028, 1), (563, 0.515, 0.42, 0.026, 1),
    (566, 0.497, 0.615, 0.022, 1), (570, 0.50, 0.60, 0.021, 1), (576, 0.509, 0.573, 0.02, 1),
    (586, 0.509, 0.545, 0.02, 1), (604, 0.509, 0.542, 0.02, 1),
]
for i in range(540, N):
    fr[i] = interp(LAPTOP, i)

# gentle hover wobble while waiting above the laptop (the wings are doing the work)
for i in range(553, 563):
    w = math.sin((i - 553) / 10 * math.pi)
    fr[i][0] += 0.006 * math.sin(i * 0.9) * w
    fr[i][1] += 0.008 * math.cos(i * 0.7) * w

# velocity, smoothed over +-2 frames; zero across hidden frames and the camera cut
out = []
for i in range(N):
    lo, hi = max(0, i - 2), min(N - 1, i + 2)
    if (lo < 550 <= hi) or fr[lo][3] == 0 or fr[hi][3] == 0:
        vx = vy = 0.0
    else:
        vx, vy = (fr[hi][0] - fr[lo][0]) / (hi - lo), (fr[hi][1] - fr[lo][1]) / (hi - lo)
    x, y, s, o = fr[i]
    out.append([round(x, 4), round(y, 4), round(s, 4), round(o, 3), round(vx, 4), round(vy, 4)])

dst = os.path.join(ROOT, 'public', 'media', 'snitch-path.json')
json.dump({'fps': 24, 'frames': out}, open(dst, 'w'), separators=(',', ':'))
print('frames', len(out), '->', dst)

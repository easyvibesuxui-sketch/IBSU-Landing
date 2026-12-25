"""D 4-step (AIL-202): the snitch's flight through the new film, designed by hand (the film has no firefly to follow
except briefly in the hall, where the snitch sits on it).

Keys are film frames (five Kling clips of 122 frames, joined by scripts/encode.mjs): [frame, x, y, size, opacity]
in fractions of the 16:9 frame. A Catmull-Rom spline runs through them; the velocity (vx, vy, per frame) lets
story.js bank the snitch into its turns.

  python3 scripts/d/snitch_path4.py      # writes public/media/snitch-path.json
"""
import json, math, os

CLIP = 122
FRAMES = 5 * CLIP
KEYS = [
    # C1 reading: the snitch is still inside the book
    [0, 0.43, 0.74, 0.020, 0], [CLIP + 8, 0.46, 0.76, 0.020, 0],
    # C2 memories: it slips out of the book's light under the girl's chin, out past her and up her far side (never
    # across a face, AIL-322), loops up past the shelves and hovers over the memory cards
    [CLIP + 18, 0.52, 0.765, 0.024, 1], [CLIP + 30, 0.66, 0.71, 0.028, 1], [CLIP + 42, 0.77, 0.54, 0.032, 1],
    [CLIP + 58, 0.79, 0.33, 0.035, 1], [CLIP + 78, 0.73, 0.21, 0.036, 1], [CLIP + 98, 0.67, 0.16, 0.036, 1],
    [CLIP + 112, 0.69, 0.175, 0.036, 1], [2 * CLIP - 1, 0.70, 0.18, 0.036, 1],
    # C3 what will I study: it rides the swirl of light down the girl's far side, over the top of her head and
    # settles on the film's firefly between them (AIL-322: the old dive through the swirl crossed her face)
    [2 * CLIP + 18, 0.67, 0.24, 0.034, 1], [2 * CLIP + 40, 0.75, 0.40, 0.031, 1], [2 * CLIP + 62, 0.63, 0.12, 0.028, 1],
    [2 * CLIP + 82, 0.535, 0.11, 0.025, 1], [2 * CLIP + 102, 0.52, 0.18, 0.024, 1], [3 * CLIP - 1, 0.515, 0.19, 0.024, 1],
    # C4 to the laptop: it waits for them, then leads the way to the table
    [3 * CLIP + 6, 0.517, 0.19, 0.024, 1], [3 * CLIP + 34, 0.60, 0.14, 0.024, 1], [3 * CLIP + 64, 0.66, 0.22, 0.023, 1],
    [3 * CLIP + 94, 0.58, 0.28, 0.022, 1], [4 * CLIP - 1, 0.52, 0.32, 0.022, 1],
    # C5 scrolling: it drifts down onto the middle of the laptop screen, where it lands (the push-in aims here)
    [4 * CLIP + 14, 0.50, 0.34, 0.022, 1], [4 * CLIP + 52, 0.47, 0.41, 0.021, 1], [4 * CLIP + 88, 0.505, 0.50, 0.020, 1],
    [4 * CLIP + 110, 0.509, 0.542, 0.020, 1], [FRAMES - 1, 0.509, 0.542, 0.020, 1],
]


def at(f):
    i = max(1, next((k for k, key in enumerate(KEYS) if key[0] >= f), len(KEYS) - 1))
    p0, p1, p2, p3 = KEYS[max(0, i - 2)], KEYS[i - 1], KEYS[i], KEYS[min(len(KEYS) - 1, i + 1)]
    t = min(1, max(0, (f - p1[0]) / (p2[0] - p1[0])))
    out = []
    for n in range(1, 4):  # Catmull-Rom for x, y, size
        a, b, c, d = p0[n], p1[n], p2[n], p3[n]
        out.append(0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    s = t * t * (3 - 2 * t)  # opacity eases
    out.append(p1[4] + (p2[4] - p1[4]) * s)
    return out


rows = [at(f) for f in range(FRAMES)]
for f, r in enumerate(rows):  # a light hover while it flies, still once it has landed
    if f < FRAMES - 30:
        r[1] += 0.004 * math.sin(f / 5.5) * r[3]
frames = []
for f, (x, y, size, op) in enumerate(rows):
    a, b = rows[max(0, f - 1)], rows[min(FRAMES - 1, f + 1)]
    vx, vy = (b[0] - a[0]) / 2, (b[1] - a[1]) / 2
    frames.append([round(x, 4), round(y, 4), round(size, 4), round(op, 3), round(vx, 4), round(vy, 4)])
out = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'media', 'snitch-path.json')
json.dump({'fps': 24, 'frames': frames}, open(out, 'w'), separators=(',', ':'))
print('wrote', os.path.normpath(out), len(frames), 'frames')

# Clearance from the friends' heads (AIL-322), on a full 16:9 view. The logo box follows story.js: body (globe)
# = size * 1.3 frame widths, sprite cell = body / 0.5468 wide and 0.55 as tall, pinned at its globe centre
# (0.496, 0.292 of the cell), lifted FIREFLY_LIFT (0.42) body widths. A phone draws it smaller around the same point.
heads = json.load(open(os.path.join(os.path.dirname(__file__), 'heads-c2c3.json')))
def head(keys, f):
    if f <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if f <= b[0]:
            t = (f - a[0]) / (b[0] - a[0]); return [u + (v - u) * t for u, v in zip(a[1:], b[1:])]
    return keys[-1][1:]
worst = (9, None)
for f in range(heads['boy'][0][0], heads['boy'][-1][0] + 1):
    x, y, size, op = frames[f][:4]
    if op < 0.05: continue
    w = size * 1.3 / 0.5468; hh = w * 0.55 * 16 / 9; cy = y - 0.42 * size * 1.3 * 16 / 9
    box = (x - 0.496 * w, cy - 0.292 * hh, x + 0.504 * w, cy + 0.708 * hh)
    for who in ('boy', 'girl'):
        hb = head(heads[who], f)
        gap = max(hb[0] - box[2], box[0] - hb[2], (hb[1] - box[3]) * 9 / 16, (box[1] - hb[3]) * 9 / 16)
        if gap < worst[0]: worst = (gap, f'{who} @ f{f}')
print(f'closest to a head: {worst[0] * 100:.1f}% of the frame width ({worst[1]})' + ('  OVERLAP' if worst[0] < 0 else ''))

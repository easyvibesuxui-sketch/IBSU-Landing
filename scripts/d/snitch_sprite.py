"""Kling snitch -> keyed sprite sheet for the D intro (AIL-187; since AIL-201 the logo's own stripes are its wings).

Input: assets-src/d/snitch-kling.mp4 (Kling v2.5 image-to-video of the golden IBSU logo on black, 960x960, 24 fps:
       the four gold stripes on each side flap up and down like a paper toy bird; nothing is added to the logo)
       assets-src/d/logo-gold.png (the Kling restyle of the official logo, keyed; shapes and texts checked)
Output: public/media/snitch-sprite.webp (seamless wing-beat loop, real alpha), public/media/snitch-logo.webp
        (the same logo, used when the snitch settles on the laptop screen), public/media/snitch-sprite.json

Per loop frame: find the logo's centre (template match on the oval and lettering, not on the moving stripes), shift
the frame so the centre sits still in the cell (the path supplies the motion), paste the original centre (oval with
its ring, both lettering arcs, 1995, IBSU) over Kling's copy so every shape and letter is exactly right, keep Kling's
moving stripes, then key the black background out (luma -> alpha, colours un-premultiplied so the glow keeps its gold).
Frames are streamed one at a time (the server has 7 GB RAM).
usage: python3 scripts/d/snitch_sprite.py [ffmpeg]   (needs numpy + opencv-python-headless)
"""
import json, subprocess, sys, pathlib
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
FF = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
SRC = ROOT / 'assets-src/d/snitch-kling.mp4'
LOOP = (36, 76)           # frames 36..75: one wing beat (frame 76 matches 36: 0.70/255 apart, neighbours ≈1.3)
SIZE = 960
LOGO_W = 562              # logo width in the Kling frames (600 px of the 1024 px start image)
CELL_W = 400              # sprite cell width in px
COLS = 6

lg = cv2.imread(str(ROOT / 'assets-src/d/logo-gold.png'), cv2.IMREAD_UNCHANGED)
ys, xs = np.where(lg[:, :, 3] > 20)
lg = lg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
LOGO_H = round(lg.shape[0] * LOGO_W / lg.shape[1])
logo = cv2.resize(lg, (LOGO_W, LOGO_H), interpolation=cv2.INTER_AREA).astype(np.float32)

# The globe (dark blue ellipse) inside the logo: the snitch's body, centred on the film's firefly
blue = (lg[:, :, 0].astype(int) > lg[:, :, 2].astype(int) + 30) & (lg[:, :, 3] > 200)
by, bx = np.where(blue)
globe = [float(bx.mean() / lg.shape[1]), float(by.mean() / lg.shape[0]), float((bx.max() - bx.min()) / lg.shape[1])]

# The fixed centre of the logo (everything except the stripes): the oval with its gold ring, the lettering arc above
# and below the stripe rows (the lower arc, IBSU, the glow). Soft edge, so Kling's stripes meet the ring without a seam.
k = LOGO_W / lg.shape[1]
ecx, ecy = (bx.min() + bx.max()) / 2 * k, (by.min() + by.max()) / 2 * k
eax, eay = (bx.max() - bx.min()) / 2 * k + 12, (by.max() - by.min()) / 2 * k + 12
yy, xx = np.mgrid[0:LOGO_H, 0:LOGO_W]
inside = ((xx - ecx) / eax) ** 2 + ((yy - ecy) / eay) ** 2 <= 1
stripes = (yy >= by.min() * k - 4) & (yy <= by.max() * k + 6) & ~inside   # left and right of the oval
centre = ~stripes
centre = cv2.GaussianBlur(centre.astype(np.float32), (0, 0), 2.0)[:, :, None]
la = logo[:, :, 3:4] / 255 * centre
tmpl = (logo[:, :, :3] * la).astype(np.uint8)
mx0, mx1 = int(ecx - eax), int(ecx + eax)   # match on the centre columns only (the stripes move)
tmpl_c = tmpl[:, mx0:mx1]


def frames():
    p = subprocess.Popen([FF, '-v', 'error', '-i', str(SRC), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    i = 0
    while True:
        buf = p.stdout.read(SIZE * SIZE * 3)
        if len(buf) < SIZE * SIZE * 3:
            break
        if LOOP[0] <= i < LOOP[1]:
            yield i, np.frombuffer(buf, np.uint8).reshape(SIZE, SIZE, 3)
        i += 1
    p.stdout.close(); p.wait()


FIX = (199, 333)          # where the logo is pinned in the aligned frame (its box in the start image, at 960 px)
cells, pos = [], None
for i, f in frames():
    # search near the last position (the logo only bobs a few px)
    x0, y0 = (FIX if pos is None else pos)
    sx, sy = max(0, x0 + mx0 - 40), max(0, y0 - 40)
    win = f[sy:sy + LOGO_H + 80, sx:sx + (mx1 - mx0) + 80]
    r = cv2.matchTemplate(win, tmpl_c, cv2.TM_CCOEFF_NORMED)
    _, score, _, ml = cv2.minMaxLoc(r)
    pos = (sx + ml[0] - mx0, sy + ml[1])
    assert score > 0.7, (i, score)
    M = np.float32([[1, 0, FIX[0] - pos[0]], [0, 1, FIX[1] - pos[1]]])
    g = cv2.warpAffine(f, M, (SIZE, SIZE), borderValue=(0, 0, 0)).astype(np.float32)
    # luma key: black -> transparent, glow -> partly transparent, then un-premultiply
    lum = g.max(axis=2, keepdims=True)
    a = np.clip((lum - 10) / 110, 0, 1) ** 0.85
    col = np.where(a > 0.004, g / np.maximum(a, 1e-3), 0)
    col = np.clip(col, 0, 255)
    # the exact logo centre on top, fully opaque inside its outline; Kling's stripes stay as they move
    ys_, xs_ = slice(FIX[1], FIX[1] + LOGO_H), slice(FIX[0], FIX[0] + LOGO_W)
    col[ys_, xs_] = logo[:, :, :3] * la + col[ys_, xs_] * (1 - la)
    a[ys_, xs_] = la + a[ys_, xs_] * (1 - la)
    cells.append(np.dstack([col, a * 255]).astype(np.uint8))
    print(i, pos, round(score, 3))

# Crop every cell to the union of what is visible, keeping the logo centred horizontally
alpha = np.max([c[:, :, 3] for c in cells], axis=0)
yy, xx = np.where(alpha > 6)
cx = FIX[0] + LOGO_W / 2
half = max(cx - xx.min(), xx.max() - cx) + 8
x0, x1 = int(cx - half), int(cx + half)
y0, y1 = max(0, yy.min() - 8), min(SIZE, yy.max() + 8)
w, h = x1 - x0, y1 - y0
CELL_H = round(CELL_W * h / w)
rows = -(-len(cells) // COLS)
sheet = np.zeros((rows * CELL_H, COLS * CELL_W, 4), np.uint8)
for n, c in enumerate(cells):
    c = c[y0:y1, max(0, x0):x1]
    if x0 < 0:
        c = np.pad(c, ((0, 0), (-x0, 0), (0, 0)))
    c = cv2.resize(c, (CELL_W, CELL_H), interpolation=cv2.INTER_AREA)
    r, q = divmod(n, COLS)
    sheet[r * CELL_H:(r + 1) * CELL_H, q * CELL_W:(q + 1) * CELL_W] = c
out = ROOT / 'public/media'
cv2.imwrite(str(out / 'snitch-sprite.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 85])
big = cv2.resize(lg, (1000, round(lg.shape[0] * 1000 / lg.shape[1])), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(out / 'snitch-logo.webp'), big, [cv2.IMWRITE_WEBP_QUALITY, 88])
meta = {
    'frames': len(cells), 'cols': COLS, 'rows': rows, 'cell': [CELL_W, CELL_H], 'fps': 24,
    # logo box inside a cell, as fractions of the cell
    'logo': [round((FIX[0] - x0) / w, 4), round((FIX[1] - y0) / h, 4), round(LOGO_W / w, 4), round(LOGO_H / h, 4)],
    # globe centre and width, as fractions of the logo box
    'globe': [round(v, 4) for v in globe],
}
(out / 'snitch-sprite.json').write_text(json.dumps(meta))
print(meta, sheet.shape)

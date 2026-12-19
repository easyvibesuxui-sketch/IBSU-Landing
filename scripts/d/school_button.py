"""Kling school button -> keyed rest + hover images for the D "What will I study?" school buttons (AIL-200).

Input: assets-src/d/school-button-kling.png (Kling Image 3.0 Omni image-to-image with the thought bubble as the
       style reference: two felt capsule buttons with a gold rim on a dark background, the top one at rest, the
       bottom one lit up; 1360x768)
Output: public/media/school-button.webp        the button at rest
        public/media/school-button-hover.webp  the lit button (hover, keyboard focus)
Both are cut to the same size around the button's solid body (plus a margin for the glow), so CSS can swap them
and 9-slice them with one border-image setting (the round ends stay round, the felt middle stretches with the text).
usage: python3 scripts/d/school_button.py   (needs numpy + opencv-python-headless)
"""
import pathlib
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
src = cv2.imread(str(ROOT / 'assets-src/d/school-button-kling.png'))
f = src.astype(np.float32)
bg = f[:20, :20].reshape(-1, 3).mean(axis=0)          # BGR, the dark corner
lum = f.max(axis=2)

# soft luma key for the glow; the body itself (rim, the dark seam inside the rim and the felt) is made fully opaque
a = np.clip((lum - 30) / 60, 0, 1)
solid = (lum > 90).astype(np.uint8) * 255
solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
H, W = solid.shape
mid = H // 2
MARGIN = 14
OUT = (620, 228)                                     # final w, h of both images


def cut(rows, name):
    part = np.zeros_like(solid)
    part[rows] = solid[rows]
    n, lab, stats, _ = cv2.connectedComponentsWithStats(part)
    k = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    x, y, w, h = stats[k, :4]
    body = np.zeros_like(solid)
    cnts, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(body, cnts, -1, 255, -1)        # fill: the seam inside the rim must not go see-through
    # the glow outside the body fades out before the cut edge, so no box edge shows on the cream cloud
    dist = cv2.distanceTransform(255 - body, cv2.DIST_L2, 5)
    glow = a * np.clip(1 - dist / (MARGIN - 2), 0, 1) ** 2
    alpha = np.maximum(glow, cv2.GaussianBlur(body, (3, 3), 0) / 255.0)
    col = np.clip(np.where(alpha[..., None] > 0.004, (f - bg * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 1e-3), 0), 0, 255)
    img = np.dstack([col, alpha * 255])
    y0, y1, x0, x1 = y - MARGIN, y + h + MARGIN, x - MARGIN, x + w + MARGIN
    crop = img[max(y0, 0):y1, max(x0, 0):x1]
    crop = cv2.resize(crop, OUT, interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(ROOT / 'public/media' / name), crop.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(name, 'body', (int(x), int(y), int(w), int(h)), '->', OUT)


cut(np.s_[:mid], 'school-button.webp')
cut(np.s_[mid:], 'school-button-hover.webp')

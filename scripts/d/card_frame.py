"""Kling card frame -> 9-slice border image + top crest for the D memory cards (AIL-187).

Input: assets-src/d/card-frame-kling.png (Kling Image 3.0 text-to-image: ornate warm-gold frame on black, 880x1168)
Output: public/media/card-frame.webp  keyed frame whose four edges are plain moulding, for CSS border-image with
                                      slice 230 (each corner ornament fits inside one 230 px corner slice)
        public/media/card-crest.webp  the scroll ornament from the top centre, laid over the top edge at its own
                                      aspect ratio (a stretched edge would distort it)
The top edge between the corners is rebuilt from the plain bottom edge, mirrored, so the edge slice can stretch.
usage: python3 scripts/d/card_frame.py   (needs numpy + opencv-python-headless)
"""
import pathlib
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
f = cv2.imread(str(ROOT / 'assets-src/d/card-frame-kling.png')).astype(np.float32)
H, W = f.shape[:2]
SLICE = 230
IN_T, IN_B = 139, 1020          # inner opening, top and bottom edge rows (measured on the plain moulding)

# luma key and un-premultiply (gold on black)
lum = f.max(axis=2, keepdims=True)
a = np.clip((lum - 18) / 70, 0, 1)
col = np.clip(np.where(a > 0.004, f / np.maximum(a, 1e-3), 0), 0, 255)
img = np.dstack([col, a * 255])
# nothing inside the opening (the render left a faint speck in the middle)
img[IN_T + 6:IN_B - 6, 112:748, 3] = 0

crest = img[0:IN_T + 4, 300:590].copy()

# top edge between the corner slices := the bottom edge mirrored about the opening
top = img.copy()
x0, x1 = SLICE, W - SLICE
band = img[IN_B:H, x0:x1][::-1]                     # rows IN_B.. -> mirrored
n = min(IN_T, band.shape[0])
new = np.zeros((IN_T, x1 - x0, 4), np.float32)
new[IN_T - n:IN_T] = band[band.shape[0] - n:]
# 24 px cross-fades into the original band at both ends hide the seams
ramp = np.ones(x1 - x0, np.float32)
ramp[:24] = np.linspace(0, 1, 24); ramp[-24:] = np.linspace(1, 0, 24)
ramp = ramp[None, :, None]
top[0:IN_T, x0:x1] = new * ramp + img[0:IN_T, x0:x1] * (1 - ramp)
out = ROOT / 'public/media'
cv2.imwrite(str(out / 'card-frame.webp'), top.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
ys, xs = np.where(crest[:, :, 3] > 8)
crest = crest[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
cv2.imwrite(str(out / 'card-crest.webp'), crest.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
print('frame', W, H, 'crest', crest.shape[1], crest.shape[0], 'crest x0', 300 + xs.min(), 'y0', ys.min())

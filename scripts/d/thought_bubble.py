"""Kling thought bubble -> keyed cloud + trail images for the D "What will I study?" bubbles (AIL-187).

Input: assets-src/d/thought-bubble-kling.png (Kling Image 3.0 text-to-image: cream cloud with a gold rim and a
       two-piece trail going down to the right, on a dark warm background, 1168x880)
Output: public/media/thought-cloud.webp  the cloud body (the question and school names sit on it as real text)
        public/media/thought-trail.webp  the trail (puff cluster + small dot), pointing down-right from the cloud;
                                         CSS mirrors / rotates it so it always points at the friend's head
The render left a few faint coloured specks on the flat middle; they are painted out from their surroundings.
usage: python3 scripts/d/thought_bubble.py   (needs numpy + opencv-python-headless)
"""
import pathlib
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
src = cv2.imread(str(ROOT / 'assets-src/d/thought-bubble-kling.png'))

# specks on the flat middle: pixels that stand out from a blurred copy of the cloud surface
mid = (slice(200, 520), slice(250, 920))
area = src[mid].astype(np.int16)
blur = cv2.medianBlur(src[mid], 21).astype(np.int16)
diff = np.abs(area - blur).max(axis=2)
mask = np.zeros(src.shape[:2], np.uint8)
mask[mid] = (diff > 14).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8))
src = cv2.inpaint(src, mask, 5, cv2.INPAINT_TELEA)

# luma key against the dark warm background, then remove the background colour from the soft edge
f = src.astype(np.float32)
bg = np.array([15.4, 20.0, 25.5], np.float32)          # BGR, measured in the corners
lum = f.max(axis=2, keepdims=True)
a = np.clip((lum - 44) / 50, 0, 1)                    # the faint glow outside the gold rim drops out
col = np.clip(np.where(a > 0.004, (f - bg * (1 - a)) / np.maximum(a, 1e-3), 0), 0, 255)
img = np.dstack([col, a * 255])

out = ROOT / 'public/media'


def save(name, box, src_img=img):
    y0, y1, x0, x1 = box
    part = src_img[y0:y1, x0:x1].copy()
    ys, xs = np.where(part[:, :, 3] > 6)
    part = part[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    cv2.imwrite(str(out / name), part.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    return part.shape[1], part.shape[0], x0 + xs.min(), y0 + ys.min()


cloud = img.copy()
cloud[612:, 760:, 3] = 0                                 # the trail starts below the cloud's lower right puffs
print('cloud', save('thought-cloud.webp', (30, 672, 100, 1060), cloud), 'specks', int((mask > 0).sum()))
print('trail', save('thought-trail.webp', (612, 830, 760, 975)))

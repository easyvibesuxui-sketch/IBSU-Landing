"""Track the 'What will you study?' board.
Shot A (hall, 420-549): SIFT match against the reference frame 484 (hand-measured corners).
Shot B (laptop, 550-604): anchor on 596-604 (matched to 484), then chain frame-to-frame backwards.
Writes sign_track.json: {frame: [[x,y] TL,TR,BR,BL as frame fractions]} after temporal smoothing."""
import json
import cv2, numpy as np

REF = 484
REF_Q = np.float32([[1458, 210], [1700, 205], [1706, 665], [1462, 665]])
sift = cv2.SIFT_create(nfeatures=6000)
bf = cv2.BFMatcher()
gray = lambda i: cv2.cvtColor(cv2.imread(f'hall/{i:04d}.png'), cv2.COLOR_BGR2GRAY)
W, H = 1920, 1080


def region_mask(q, pad):
    m = np.zeros((H, W), np.uint8)
    c = q.mean(0)
    qq = c + (q - c) * pad
    cv2.fillConvexPoly(m, qq.astype(np.int32), 255)
    return m


def match(ga, qa, gb, pad_a=1.0, pad_b=None, ratio=0.78, sim=False):
    ka, da = sift.detectAndCompute(ga, region_mask(qa, pad_a))
    mb = region_mask(qa, pad_b) if pad_b else None
    kb, db = sift.detectAndCompute(gb, mb)
    if da is None or db is None or len(kb) < 8:
        return None, 0
    ms = bf.knnMatch(da, db, k=2)
    good = [m for m, n in (p for p in ms if len(p) == 2) if m.distance < ratio * n.distance]
    if len(good) < 8:
        return None, 0
    src = np.float32([ka[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([kb[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    if sim:
        A, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=3.0)
        if A is None:
            return None, 0
        return cv2.transform(qa.reshape(-1, 1, 2), A).reshape(4, 2), int(inl.sum())
    Hm, inl = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
    if Hm is None:
        return None, 0
    return cv2.perspectiveTransform(qa.reshape(-1, 1, 2), Hm).reshape(4, 2), int(inl.sum())


g0 = gray(REF)
raw = {}
# Shot A
for i in range(420, 550):
    q, n = match(g0, REF_Q, gray(i))
    raw[i] = (q, n) if n >= 12 else (None, n)
# Shot B anchor
anch = [match(g0, REF_Q, gray(i))[0] for i in range(596, 605)]
qB = np.mean([a for a in anch if a is not None], axis=0)
raw[604] = (qB, 99)
prev_g, prev_q = gray(604), qB
for i in range(603, 549, -1):
    g = gray(i)
    q, n = match(prev_g, prev_q, g, pad_a=1.15, pad_b=1.6, ratio=0.8, sim=True)
    if q is None or n < 10:
        raw[i] = (None, n)
        continue
    raw[i] = (q, n)
    prev_g, prev_q = g, q


def smooth(a, b, w=3):
    idx = [i for i in range(a, b) if raw.get(i, (None,))[0] is not None]
    out = {}
    for i in range(a, b):
        near = [j for j in idx if abs(j - i) <= w]
        if not near:
            continue
        # reject outliers against the median, then average
        Q = np.array([raw[j][0] for j in near])
        med = np.median(Q, axis=0)
        keep = [q for q in Q if np.abs(q - med).max() < 12]
        out[i] = np.mean(keep or [med], axis=0)
    return out


sm = {**smooth(420, 550), **smooth(550, 605)}
res = {i: [[round(float(x) / W, 5), round(float(y) / H, 5)] for x, y in sm[i]] for i in sorted(sm)}
json.dump(res, open('sign_track.json', 'w'))
missing = [i for i in range(420, 605) if i not in res]
print('tracked', len(res), 'missing', missing)
for i in range(420, 605, 6):
    print(i, raw.get(i, (None, 0))[1], res.get(i, [None])[0])
dbg = []
for i in list(range(424, 605, 12)) + [604]:
    im = cv2.imread(f'hall/{i:04d}.png')
    if i in sm:
        cv2.polylines(im, [sm[i].astype(np.int32)], True, (0, 255, 255), 3)
    cv2.putText(im, str(i), (30, 60), 0, 2, (0, 255, 255), 3)
    dbg.append(cv2.resize(im, (480, 270)))
rows = [np.hstack(dbg[k:k + 4] + [np.zeros_like(dbg[0])] * (4 - len(dbg[k:k + 4]))) for k in range(0, len(dbg), 4)]
cv2.imwrite('sign_dbg.jpg', np.vstack(rows))

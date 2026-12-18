"""Board replacement by reference: the tracked quad's reference board (frame 484, with text) tells us how the
board should look in each frame; the clean board (text painted out, gold crest added) replaces it, lit by the
low-frequency ratio frame / reference, and anything that doesn't match the reference (the girl's hair or arm)
is treated as an occluder and kept."""
import cv2, numpy as np

RW, RH = 484, 920
REF_Q = np.float32([[1458, 210], [1700, 205], [1706, 665], [1462, 665]])
RECT = np.float32([[0, 0], [RW, 0], [RW, RH], [0, RH]])


def rectify(img, q):
    return cv2.warpPerspective(img, cv2.getPerspectiveTransform(np.float32(q), RECT), (RW, RH), flags=cv2.INTER_CUBIC)


def make_textures(ref_frame, crest_bgra):
    ref = rectify(ref_frame, REF_Q).astype(np.float32)
    lab = cv2.cvtColor(ref.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
    yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
    xs, ys = xx / RW, yy / RH
    basis = np.stack([np.ones_like(xs), xs, ys, xs * xs, ys * ys, xs * ys, ys ** 3], -1)
    lum = ref.mean(-1)
    sel = np.ones((RH, RW), bool)
    sel[:8] = sel[-8:] = False
    sel[:, :8] = sel[:, -8:] = False
    fit = np.zeros_like(ref)
    for it in range(4):  # robust: drop bright/coloured outliers (text, icons) and refit
        A = basis[sel]
        for ch in range(3):
            coef, *_ = np.linalg.lstsq(A, ref[..., ch][sel], rcond=None)
            fit[..., ch] = basis @ coef
        res = np.abs(ref - fit).max(-1)
        sel = sel & (res < 14)
    text = (np.abs(ref - fit).max(-1) > 12).astype(np.uint8)
    text[:6] = text[-6:] = 0
    text[:, :6] = text[:, -6:] = 0
    text = cv2.dilate(text, np.ones((7, 7), np.uint8))
    a = cv2.GaussianBlur(text.astype(np.float32), (0, 0), 1.5)[..., None]
    grain = np.random.default_rng(3).normal(0, 1.4, ref.shape).astype(np.float32)
    clean = ref * (1 - a) + (fit + grain) * a
    # crest
    h, w = crest_bgra.shape[:2]
    tw = int(RW * 0.8); th = int(h * tw / w)
    c = cv2.resize(crest_bgra, (tw, th), interpolation=cv2.INTER_AREA).astype(np.float32)
    x0, y0 = (RW - tw) // 2, int(RH * 0.2)
    ca = c[..., 3:] / 255 * 0.95
    region = clean[y0:y0 + th, x0:x0 + tw]
    # gold sits on the navy like a printed/foil crest: keep its colour, scale its light to the board's
    gold = c[..., :3] * 0.88
    clean[y0:y0 + th, x0:x0 + tw] = region * (1 - ca) + gold * ca
    return ref, np.clip(clean, 0, 255), text


def masked_blur(x, m, sigma):
    num = cv2.GaussianBlur(x * m[..., None], (0, 0), sigma)
    den = cv2.GaussianBlur(m, (0, 0), sigma)[..., None]
    return num / np.maximum(den, 1e-3)


def replace(img, quad, ref_rect, clean_rect, defocus=0.0, occl_thresh=34.0, occluders=True, text_rect=None):
    H, W = img.shape[:2]
    q = np.float32(quad)
    M = cv2.getPerspectiveTransform(RECT, q)
    x, y, w, h = cv2.boundingRect(q.astype(np.int32))
    pad = 12
    x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(W, x + w + pad), min(H, y + h + pad)
    if x1 - x0 < 10 or y1 - y0 < 10:
        return img, None
    T = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]], np.float64) @ M
    size = (x1 - x0, y1 - y0)
    R = cv2.warpPerspective(ref_rect, T, size, flags=cv2.INTER_LINEAR)
    C = cv2.warpPerspective(clean_rect, T, size, flags=cv2.INTER_LINEAR)
    Q = cv2.warpPerspective(np.ones((RH, RW), np.float32), T, size, flags=cv2.INTER_LINEAR)
    Q = cv2.erode(Q, np.ones((3, 3), np.uint8))  # stay off the bezel edge by a pixel
    if defocus > 0:
        R = cv2.GaussianBlur(R, (0, 0), defocus)
        C = cv2.GaussianBlur(C, (0, 0), defocus)
    F = img[y0:y1, x0:x1].astype(np.float32)
    inside = (Q > 0.5).astype(np.float32)
    sig = max(6.0, w / 6)
    # first pass lighting, then occluders, then lighting again without them
    L = masked_blur(F, inside, sig) / np.maximum(masked_blur(R, inside, sig), 1)
    if occluders:
        # people in front of the board: warm hair/skin/leather, the teal sweater, or anything far from the
        # reference look; only big blobs count (thin slivers are text misregistration)
        hsv = cv2.cvtColor(np.clip(F, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.int32)
        hh, ss, vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
        # the board is navy (blue above red, green close to red); hair, skin and leather have red above
        # blue, the teal sweater has green far above red. White text is bright and grey: never an occluder.
        Fb = cv2.GaussianBlur(F, (0, 0), 1.0)
        b_, g_, r_ = Fb[..., 0], Fb[..., 1], Fb[..., 2]
        white = (ss < 70) & (vv > 40)
        colour = ((r_ - b_ > 5) | (g_ - r_ > 24)) & ~white & (inside > 0)

        def blobs(occ):
            occ = cv2.morphologyEx(occ.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
            n, lab, st, _ = cv2.connectedComponentsWithStats(occ)
            keep = np.zeros_like(occ)
            for k in range(1, n):
                if st[k][4] > max(80, inside.sum() * 0.012):
                    keep[lab == k] = 1
            return keep

        big = blobs(colour)
        cover = big.sum() / max(inside.sum(), 1)
        if text_rect is not None and cover < 0.3:  # only while most of the board (and its text) is in view
            # The board's own coloured list items (yellow, pink, green, blue text) pass the colour test as well and
            # merge into the girl's blob when she walks past. Inside the reference text mask, keep only pixels that
            # differ from the reference lit by the clean, unoccluded board (one gain per channel).
            Tm = cv2.warpPerspective(text_rect.astype(np.float32), T, size, flags=cv2.INTER_LINEAR) > 0.3
            Tm = cv2.dilate(Tm.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
            free = (inside > 0) & (big == 0) & ~Tm
            if free.sum() > 200:
                gain = np.median(F[free] / np.maximum(R[free], 1), axis=0)
                differs = (np.abs(Fb - cv2.GaussianBlur(R * gain, (0, 0), 1.0)).max(-1) > occl_thresh).astype(np.float32)
                # The sweater has the same teal as the 'Sciences' line, so judge a neighbourhood, not a pixel: over
                # visible text almost nothing differs; over a sleeve the navy gaps between the letters all do.
                dense = cv2.boxFilter(differs, -1, (9, 9)) > 0.25
                big = blobs(colour & (~Tm | dense))
                # pinholes left inside the sleeve where it crossed a letter: fill small enclosed gaps
                n, lab, st, _ = cv2.connectedComponentsWithStats(((inside > 0) & (big == 0)).astype(np.uint8), connectivity=4)
                for k in range(1, n):
                    if st[k][4] < 600:
                        big[lab == k] = 1
        big = cv2.morphologyEx(big, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        big = cv2.dilate(big, np.ones((3, 3), np.uint8)).astype(np.float32)
        big = cv2.GaussianBlur(big, (0, 0), 1.0)
    else:
        big = np.zeros_like(inside)
    good = inside * (1 - big)
    L = masked_blur(F, good, sig) / np.maximum(masked_blur(R, good, sig), 1)
    if good.sum() < inside.sum() * 0.6:
        # mostly hidden: a spatially varying ratio would pick up the occluder's colour; use one global gain
        g = (F * good[..., None]).sum((0, 1)) / np.maximum((R * good[..., None]).sum((0, 1)), 1)
        L = np.broadcast_to(np.clip(g, 0.6, 1.6), F.shape)
    out_board = C * L
    alpha = cv2.GaussianBlur(Q * (1 - big), (0, 0), 0.8)[..., None]
    out = F * (1 - alpha) + out_board * alpha
    img = img.copy()
    img[y0:y1, x0:x1] = np.clip(out, 0, 255).astype(np.uint8)
    return img, (x0, y0, x1, y1, big)

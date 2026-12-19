"""D 4-step (AIL-202): repaint the garbled lettering on the hall board in clip C4.

Kling keeps the gold IBSU crest on the navy hall board in C4, but while the camera moves (frames ~40-80) the
lettering under it turns into nonsense ("3IIBSU" and a made-up second line). No regeneration: the crest is tracked
(template match, position + scale) from frame 37, where the lettering is a clean "IBSU", and that frame's own
lettering area (Kling pixels, not drawn) is pasted under the crest in every later frame. Large areas that are not
board (the board's wooden edge, the girl's hair) stay in front; once her head covers the crest it covers the
lettering too, and the repair stops.

  python3 scripts/d/fix_board4.py <c4-kling.mp4> <out.mp4>   # needs numpy + opencv-python-headless
"""
import os, shutil, subprocess, sys, tempfile
import cv2, numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FFMPEG = os.environ.get('FFMPEG') or subprocess.check_output(['node', '-e', "console.log(require('ffmpeg-static'))"], cwd=ROOT, text=True).strip()
REF = 37
CREST = (1510, 300, 1710, 375)          # crest box in the reference frame
TEXT = (-135, 30, 135, 135)              # lettering box relative to the crest centre (reference scale)
FIX = range(REF + 1, 100)


def board_pixels(fr):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    navy = np.logical_and.reduce([h > 95, h < 135, s > 50, v < 160])
    gold = np.logical_and.reduce([h > 5, h < 40, s > 45, v > 60])   # incl. the dim, blurred garbled letters
    return navy, gold


def main(src, out):
    tmp = tempfile.mkdtemp()
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', src, os.path.join(tmp, '%04d.png')], check=True)
    files = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))
    read = lambda i: cv2.imread(os.path.join(tmp, files[i]))
    ref = read(REF)
    x0, y0, x1, y1 = CREST
    tpl = ref[y0:y1, x0:x1]
    c0 = ((x0 + x1) / 2, (y0 + y1) / 2)
    patch = ref[int(c0[1] + TEXT[1]):int(c0[1] + TEXT[3]), int(c0[0] + TEXT[0]):int(c0[0] + TEXT[2])].astype(np.float32)
    track = {REF: (c0[0], c0[1], 1.0)}
    for i in FIX:
        fr = read(i)
        px, py, ps = track[i - 1]
        best = None
        for s in np.arange(ps - 0.05, ps + 0.051, 0.01):
            t = cv2.resize(tpl, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            th, tw = t.shape[:2]
            ax, ay = int(max(0, px - tw / 2 - 70)), int(max(0, py - th / 2 - 50))
            roi = fr[ay:int(py + th / 2 + 50), ax:int(px + tw / 2 + 70)]
            if roi.shape[0] < th or roi.shape[1] < tw:
                continue
            _, mx, _, loc = cv2.minMaxLoc(cv2.matchTemplate(roi, t, cv2.TM_CCOEFF_NORMED))
            if best is None or mx > best[0]:
                best = (mx, ax + loc[0] + tw / 2, ay + loc[1] + th / 2, s)
        if not best or best[0] < 0.75:
            break  # the girl's head covers the crest from here on, and with it the lettering
        track[i] = best[1:]
        cx, cy, s = track[i]
        p = cv2.resize(patch, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
        ph, pw = p.shape[:2]
        X, Y = int(round(cx + TEXT[0] * s)), int(round(cy + TEXT[1] * s))
        H, W = fr.shape[:2]
        if X < 0 or Y < 0 or X + pw > W or Y + ph > H:
            continue
        area = fr[Y:Y + ph, X:X + pw].astype(np.float32)
        navy, gold = board_pixels(fr[Y:Y + ph, X:X + pw])
        # occluders: big areas that are neither navy board nor gold letters (thin letter edges are opened away)
        occ = (~(navy | gold)).astype(np.uint8) * 255
        occ = cv2.morphologyEx(occ, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
        occ = cv2.dilate(occ, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        keep = cv2.GaussianBlur(occ, (0, 0), 2).astype(np.float32) / 255
        # soft edges on the patch's own border
        e = np.ones((ph, pw), np.float32)
        f = max(4, int(10 * s))
        ramp = np.linspace(0, 1, f, dtype=np.float32)
        e[:f] *= ramp[:, None]; e[-f:] *= ramp[::-1][:, None]; e[:, :f] *= ramp[None]; e[:, -f:] *= ramp[::-1][None]
        m = (e * (1 - keep))[..., None]
        # match the light on the navy
        nv = navy & (keep < 0.1)
        pn, _ = board_pixels(p.clip(0, 255).astype(np.uint8))
        if nv.sum() > 50 and pn.sum() > 50:
            p = np.clip(p * ((area[nv].mean(0) + 1) / (p[pn].mean(0) + 1)), 0, 255)
        fr[Y:Y + ph, X:X + pw] = (area * (1 - m) + p * m).astype(np.uint8)
        cv2.imwrite(os.path.join(tmp, files[i]), fr)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-framerate', '24', '-i', os.path.join(tmp, '%04d.png'),
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', out], check=True)
    shutil.rmtree(tmp)
    print('wrote', out)


if __name__ == '__main__':
    main(*sys.argv[1:3])

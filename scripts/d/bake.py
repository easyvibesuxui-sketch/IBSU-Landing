"""D: bake the hall board change into the story video.

The Kling clips show a 'What will you study?' board on the hall wall (frames ~420-604). D asks the two friends
that question in thought bubbles instead, so the board is painted clean and carries the gold IBSU crest.
No regeneration: the board is tracked (assets-src/d/sign-track.json, SIFT homography against frame 484) and
replaced frame by frame (scripts/d/board.py), keeping the girl's hair and sweater in front of it.

  python3 scripts/d/bake.py          # needs numpy + opencv-python-headless; writes assets-src/d/story-baked.mp4
  npm run encode                      # then uses the baked master instead of joining assets-src/clips/

The baked master is a build artefact (git-ignored); the web encodes in public/media/ are committed."""
import json, os, subprocess, sys
import cv2, numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import board  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FFMPEG = os.environ.get('FFMPEG') or subprocess.check_output(['node', '-e', "console.log(require('ffmpeg-static'))"], cwd=ROOT, text=True).strip()
W, H = 1920, 1080
CLIPS = [os.path.join(ROOT, 'assets-src', 'clips', f'c{i}.mp4') for i in range(1, 6)]
OUT = os.path.join(ROOT, 'assets-src', 'd', 'story-baked.mp4')
SHOT_B = 550          # first frame of the laptop shot (camera cut)
OCCLUDERS_FROM = 528  # the girl walks in front of the board from here on

track = {int(k): np.array(v, np.float32) * [W, H] for k, v in json.load(open(os.path.join(ROOT, 'assets-src', 'd', 'sign-track.json'))).items()}


def fill_gaps():
    """Interpolate short gaps inside a shot; extrapolate the hall shot's last frames (fast motion blur)."""
    for a, b in [(420, SHOT_B), (SHOT_B, 605)]:
        have = sorted(k for k in track if a <= k < b)
        for i in range(a, b):
            if i in track:
                continue
            lo = [k for k in have if k < i]
            hi = [k for k in have if k > i]
            if lo and hi:
                t = (i - lo[-1]) / (hi[0] - lo[-1])
                track[i] = track[lo[-1]] * (1 - t) + track[hi[0]] * t
            elif lo and len(lo) > 4:
                v = (track[lo[-1]] - track[lo[-5]]) / 4
                track[i] = track[lo[-1]] + v * (i - lo[-1])
            elif hi:
                track[i] = track[hi[0]]


fill_gaps()

norm = ';'.join(f'[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,fps=24[v{i}]' for i in range(len(CLIPS)))
graph = norm + ';' + ''.join(f'[v{i}]' for i in range(len(CLIPS))) + f'concat=n={len(CLIPS)}:v=1:a=0[out]'
INPUTS = sum([['-i', c] for c in CLIPS], [])


def decoder(extra=()):
    return subprocess.Popen([FFMPEG, '-hide_banner', '-loglevel', 'error', '-threads', '2', *INPUTS, '-filter_complex', graph,
                             '-map', '[out]', *extra, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)


def read_frame(pipe):
    buf = pipe.read(W * H * 3)
    return np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy() if len(buf) == W * H * 3 else None


# pass 1: the reference frame only (frames are streamed one at a time; buffering 605 full-HD frames OOMs the server)
crest = cv2.imread(os.path.join(ROOT, 'assets-src', 'd', 'logo-gold.png'), cv2.IMREAD_UNCHANGED)
dec = decoder()
assert dec.stdout is not None
for i in range(485):
    f = read_frame(dec.stdout)
dec.kill()
ref_rect, clean_rect, text_rect = board.make_textures(f, crest)

# pass 2: stream, replace the board, encode
dec = decoder()
enc = subprocess.Popen([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
                        '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12',
                        '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
assert dec.stdout is not None and enc.stdin is not None
i = 0
while True:
    f = read_frame(dec.stdout)
    if f is None:
        break
    if i in track:
        f, _ = board.replace(f, track[i], ref_rect, clean_rect, defocus=0.8 if i < SHOT_B else 2.2, occluders=i >= OCCLUDERS_FROM,
                             text_rect=text_rect if i < SHOT_B else None)
    if i in (484, 604):
        cv2.imwrite(os.path.join(ROOT, 'assets-src', 'd', f'k{5 if i == 484 else 6}-baked.png'), f)
    enc.stdin.write(np.ascontiguousarray(f).tobytes())
    i += 1
enc.stdin.close()
enc.wait()
dec.wait()
print('frames', i, 'wrote', OUT)

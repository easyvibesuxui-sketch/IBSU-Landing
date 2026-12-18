"""Copy the Study at IBSU artifact into public/site/ for the D ending (AIL-187; v1 used Entrant 2026).
- inline base64 media become files: fonts (deduplicated by content), scene posters (JPEG) and the five
  scroll-scrubbed scene clips (MP4 + a short-GOP VP9 twin for browsers without H.264)
- when the intro embeds it (iframe or ?embed=1) the hero waits until the intro says the site is being revealed
  ('ibsu:reveal'), so the title rises while the ink spreads instead of long before; 'ibsu:hold' resets it on replay
usage: python3 scripts/site-copy.py public/site [ffmpeg]
"""
import base64, hashlib, re, subprocess, sys, pathlib

src = pathlib.Path('/opt/projects/knowledge/artifacts/ibsu/ibsu-study-at-ibsu/index.html')
out = pathlib.Path(sys.argv[1])
FFMPEG = sys.argv[2] if len(sys.argv) > 2 else 'ffmpeg'
out.mkdir(parents=True, exist_ok=True)
for old in out.glob('*'):
    if old.is_file():
        old.unlink()
s = src.read_text()

# Fonts: many @font-face blocks repeat the same file, so files are named by content hash
def font(m):
    data = base64.b64decode(m.group(1))
    name = f'font-{hashlib.sha1(data).hexdigest()[:10]}.woff2'
    if not (out / name).exists():
        (out / name).write_bytes(data)
    return f'url({name})'
s = re.sub(r'url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)', font, s)

# Scene posters and clips, in document order
n = {'poster': 0, 'clip': 0}
def poster(m):
    n['poster'] += 1
    name = f'scene-{n["poster"]}.jpg'
    (out / name).write_bytes(base64.b64decode(m.group(1)))
    return f'poster="{name}"'
s = re.sub(r'poster="data:image/jpeg;base64,([A-Za-z0-9+/=]+)"', poster, s)

def clip(m):
    n['clip'] += 1
    name = f'scene-{n["clip"]}'
    (out / f'{name}.mp4').write_bytes(base64.b64decode(m.group(1)))
    subprocess.run(['nice', '-n', '15', FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2',
                    '-i', str(out / f'{name}.mp4'), '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-g', '8',
                    '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', str(out / f'{name}.webm')], check=True)
    # the site's own loader picks data-mp4 where H.264 plays, else data-webm
    return f'data-mp4="{name}.mp4" data-webm="{name}.webm"'
s = re.sub(r'data-mp4="data:video/mp4;base64,([A-Za-z0-9+/=]+)"', clip, s)
assert not re.search(r'data:(font|image/jpeg|image/png|video)[^,]*;base64,', s), 'inline media left over'

hook = """<script>(function(){var d=document.documentElement;
if(window.self===window.top&&!/[?&]embed=1/.test(location.search))return;
d.classList.add('is-embedded','is-held');
addEventListener('message',function(e){if(e.origin!==location.origin)return;
if(e.data==='ibsu:hold'){d.classList.add('is-held');scrollTo(0,0);
document.querySelectorAll('.hero__title .w').forEach(function(w){w.style.animation='none';void w.offsetWidth;w.style.animation='';});}
if(e.data==='ibsu:reveal'){d.classList.remove('is-held');}});})();</script>
<style>.is-held .hero__title .w{animation-play-state:paused}
.is-held .chapter--hero .reveal,.is-held .chapter--hero .reveal.in{opacity:0;transform:translateY(18px);transition:none}</style>"""
s = s.replace('<body>', '<body>' + hook, 1)

# AI Lab credit line in the footer (same as every Lab site)
credit = ('<br><a href="https://www.khomeriki.design/" rel="author" target="_top" '
          'style="color:inherit">Designed &amp; built by Nodari Khomeriki</a>')
s = s.replace('IRO before submitting an application.', 'IRO before submitting an application.' + credit, 1)
s = s.replace('<title>Study at IBSU</title>\n', '', 1)
s = s.replace('<meta charset=utf8>', '<meta charset=utf8><title>IBSU · Study at IBSU</title>', 1)
(out / 'index.html').write_text(s)
print('fonts', len(list(out.glob('font-*.woff2'))), 'posters', n['poster'], 'clips', n['clip'], 'html bytes', len(s))

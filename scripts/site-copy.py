"""Copy the Entrant 2026 artifact into public/site/ for the D ending.
- the two inline base64 MP4s become files (cached, parsed off the main HTML)
- the artifact's own loader is skipped when it is embedded by the intro (D is the preloader)
"""
import base64, re, subprocess, sys, pathlib
src = pathlib.Path('/opt/projects/knowledge/artifacts/ibsu/ibsu-entrant-2026/index.html')
out = pathlib.Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
s = src.read_text()
n = 0
FFMPEG = sys.argv[2] if len(sys.argv) > 2 else 'ffmpeg'
def repl(m):
    global n
    n += 1
    name = f'entrant-{n}'
    (out / f'{name}.mp4').write_bytes(base64.b64decode(m.group(1)))
    # VP9 twin (short GOP for scrubbing) for browsers without H.264
    subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(out / f'{name}.mp4'), '-an',
                    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-g', '8', '-row-mt', '1', '-deadline', 'good',
                    '-cpu-used', '4', str(out / f'{name}.webm')], check=True)
    return f'src="{name}.webm" type="video/webm"><source src="{name}.mp4" type="video/mp4"'
s = re.sub(r'src="data:video/mp4;base64,([A-Za-z0-9+/=]+)"', repl, s)
# Embedded by the intro: no second loader, start straight away
hook = ("<script>if(window.self!==window.top||/[?&]embed=1/.test(location.search)){"
        "document.documentElement.classList.add('is-embedded');}</script>"
        "<style>.is-embedded #loader{display:none!important}</style>")
s = s.replace('<body>', '<body>' + hook, 1)
# AI Lab credit line in the site's footer (same as every Lab site)
credit = ('<br><a href="https://www.khomeriki.design/" rel="author" target="_top" '
          'style="color:inherit">Designed &amp; built by Nodari Khomeriki</a>')
s = s.replace('No autoplay</div>', 'No autoplay' + credit + '</div>', 1)
s = s.replace('<meta charset=utf8>', '<meta charset=utf8><title>IBSU · Entrant 2026</title>', 1)
(out / 'index.html').write_text(s)
print('videos', n, 'html bytes', len(s))

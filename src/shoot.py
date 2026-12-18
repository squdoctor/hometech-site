"""Screenshot pages of the local site: python3 src/shoot.py <outdir> [lang] [route...]"""
import sys, subprocess, time, os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1]; lang = sys.argv[2] if len(sys.argv) > 2 else 'ar'
routes = sys.argv[3:] or ['/']
os.makedirs(out, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for vw, tag in ((1440, 'd'), (390, 'm')):
            pg = b.new_page(viewport={'width': vw, 'height': 900 if vw > 500 else 844})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            for r in routes:
                pg.goto(f'http://localhost:8765/?lang={lang}#{r}')
                pg.wait_for_timeout(1800)
                name = (r.strip('/').replace('/', '_') or 'home')[:40]
                pg.screenshot(path=f'{out}/{lang}_{tag}_{name}.png', full_page=True)
            if errs:
                print(tag, 'errors:', errs[:5])
        b.close()
finally:
    srv.terminate()
print('done')

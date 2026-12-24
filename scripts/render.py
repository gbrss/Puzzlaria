"""Renderiza las ilustraciones con Playwright: miniaturas de la galería, imágenes de
vista previa (Open Graph) y portada.
Uso: python3 scripts/render.py   (requiere playwright y `npm install`)"""
import base64, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
js = subprocess.run([str(root / "node_modules/.bin/esbuild"), str(root / "src/game/scenes.js"), "--bundle",
                     "--format=iife", "--global-name=P", "--log-level=warning"], check=True, capture_output=True, text=True).stdout

page_js = """([id, name, w, h, t]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const k = Math.max(w / 1600, h / 1000);
  g.save(); g.translate((w - 1600 * k) / 2, (h - 1000 * k) / 2); g.scale(k, k); P.sceneById(id).draw(g, t); g.restore();
  if (name) {
    const G = g.createLinearGradient(0, h * .45, 0, h); G.addColorStop(0, 'rgba(12,10,30,0)'); G.addColorStop(1, 'rgba(12,10,30,.92)');
    g.fillStyle = G; g.fillRect(0, 0, w, h);
    g.font = '700 96px fraunces'; g.fillStyle = '#f6f1e7'; g.fillText('Puzzl', 60, h - 110);
    const x = 60 + g.measureText('Puzzl').width; g.fillStyle = '#f2b84b'; g.fillText('aria', x, h - 110);
    g.font = '600 36px manrope'; g.fillStyle = '#e9e4f5'; g.fillText(name, 64, h - 50);
  }
  return c.toDataURL('image/jpeg', .84).split(',')[1];
}"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.set_content("<body></body>")
    page.add_script_tag(content=js)
    # Las mismas tipografías del sitio
    for family in ("fraunces", "manrope"):
        font = base64.b64encode((root / f"node_modules/@fontsource-variable/{family}/files/{family}-latin-wght-normal.woff2").read_bytes()).decode()
        page.evaluate("async ([n, f]) => { const face = new FontFace(n, `url(data:font/woff2;base64,${f})`, { weight: '100 900' }); document.fonts.add(await face.load()); }", [family, font])
    ids = page.evaluate("P.scenes.map((s) => [s.id, s.name])")
    out, thumbs = root / "public/og", root / "public/thumbs"
    out.mkdir(parents=True, exist_ok=True)
    thumbs.mkdir(parents=True, exist_ok=True)
    for sid, name in ids:
        (out / f"{sid}.jpg").write_bytes(base64.b64decode(page.evaluate(page_js, [sid, "Arma «%s» conmigo" % name, 1200, 630, 0])))
        (thumbs / f"{sid}.jpg").write_bytes(base64.b64decode(page.evaluate(page_js, [sid, None, 640, 400, 0])))
    (root / "public/og.jpg").write_bytes(base64.b64decode(page.evaluate(page_js, ["globos", "Arma la imagen y mírala cobrar vida", 1200, 630, 0])))
    # Iconos de la app: el favicon sobre el fondo del sitio (el «mask» deja margen para el recorte de Android)
    icons = root / "public/icons"
    icons.mkdir(exist_ok=True)
    svg = base64.b64encode((root / "public/favicon.svg").read_bytes()).decode()
    for name, size, inner in (("192", 192, .82), ("512", 512, .82), ("mask", 512, .6), ("apple", 180, .78)):
        tile = browser.new_page(viewport={"width": size, "height": size})
        tile.set_content(f"<body style='margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,#3a3270,#0e0c20 78%)'><img style='width:{inner * 100}%' src='data:image/svg+xml;base64,{svg}'>")
        tile.wait_for_timeout(150)
        tile.screenshot(path=str(icons / f"{name}.png"))
        tile.close()
    if "--sheet" in sys.argv:
        t = float(sys.argv[sys.argv.index("--sheet") + 1])
        imgs = [page.evaluate(page_js, [sid, None, 640, 400, t]) for sid, _ in ids]
        sheet = browser.new_page(viewport={"width": 1296, "height": 800})
        sheet.set_content("<body style='margin:0;background:#000;display:grid;grid-template-columns:640px 640px;gap:8px'>" + "".join(f"<img src='data:image/jpeg;base64,{i}'>" for i in imgs))
        sheet.screenshot(path="/tmp/sheet.png", full_page=True)
    browser.close()

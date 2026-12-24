"""Renderiza las ilustraciones con Playwright: imágenes de vista previa (Open Graph) y portada.
Uso: python3 scripts/render.py   (requiere playwright)"""
import base64, pathlib, re, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
def strip(path):
    src = (root / path).read_text()
    src = re.sub(r"^import .*$", "", src, flags=re.M)
    return re.sub(r"^export ", "", src, flags=re.M)

js = "const W=1600,H=1000;" + re.sub(r"^const W = 1600;$|^const H = 1000;$", "", strip("shared/rules.js"), flags=re.M)
for f in ["shared/catalog.js", "src/game/base.js", "src/game/scenes-more.js"]:
    js += "\n{FILE}\n".replace("{FILE}", "") + strip(f).replace("const TAU = Math.PI * 2;", "")
js = "const TAU = Math.PI * 2;\n" + js
ids = re.findall(r'id: "(\w+)", name: "([^"]+)"', (root / "shared/catalog.js").read_text())

page_js = """([id, name, w, h, t]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const k = Math.max(w / 1600, h / 1000);
  g.save(); g.translate((w - 1600 * k) / 2, (h - 1000 * k) / 2); g.scale(k, k); eval(id)(g, t); g.restore();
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
    out = root / "public/og"
    out.mkdir(parents=True, exist_ok=True)
    for sid, name in ids:
        for folder, label, w, h in [("og", "Arma «%s» conmigo" % name, 1200, 630)]:
            (out / f"{sid}.jpg").write_bytes(base64.b64decode(page.evaluate(page_js, [sid, label, w, h, 0])))
    (root / "public/og.jpg").write_bytes(base64.b64decode(page.evaluate(page_js, ["globos", "Arma la imagen y mírala cobrar vida", 1200, 630, 0])))
    if "--sheet" in sys.argv:
        t = float(sys.argv[sys.argv.index("--sheet") + 1])
        imgs = [page.evaluate(page_js, [sid, None, 640, 400, t]) for sid, _ in ids]
        sheet = browser.new_page(viewport={"width": 1296, "height": 2436})
        sheet.set_content("<body style='margin:0;background:#000;display:grid;grid-template-columns:640px 640px;gap:8px'>" + "".join(f"<img src='data:image/jpeg;base64,{i}'>" for i in imgs))
        sheet.screenshot(path="/tmp/sheet.png")
    browser.close()

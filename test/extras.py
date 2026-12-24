"""Rompecabezas del día, retos, postal, álbum, app instalable y música. Uso: python3 test/extras.py [carpeta]."""
import json, pathlib, re, subprocess, sys, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

URL = "http://localhost:8787"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
ROOT = pathlib.Path(__file__).resolve().parent.parent
errors, failed = [], []

def check(what, ok, extra=""):
    print("ok  " if ok else "FALLA", what, extra)
    if not ok: failed.append(what)
def html(path): return urllib.request.urlopen(URL + path).read().decode()
def og(path, prop): return re.search(rf'property="og:{prop}" content="([^"]*)"', html(path)).group(1)

SOLVE = """async () => { const b = document.querySelector('#table').board, s = (t) => new Promise(r => setTimeout(r, t));
  for (const p of b.pieces) { if (p.fixed) continue; p.tray = false; p.rot = 0; p.x = (p.c + .5) * b.geo.pw; p.y = (p.r + .5) * b.geo.ph; b.settle(p.g); b.changed(); await s(90); } }"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    def player(name, mobile=False, ctx=None):
        size = {"width": 390, "height": 780} if mobile else {"width": 1280, "height": 800}
        page = (ctx or browser.new_context(viewport=size, is_mobile=mobile, has_touch=mobile)).new_page()
        page.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
        page.add_init_script("try { localStorage.setItem('puzzlaria:guide', '1') } catch {}")
        return page

    # --- portada y del día
    a = player("A"); a.goto(URL); a.wait_for_selector("#d-top li"); a.locator("#hoy").scroll_into_view_if_needed(); a.wait_for_timeout(1500); a.screenshot(path=f"{OUT}/portada.png")
    today = json.loads(html("/api/daily")); print("hoy:", today["day"], today["img"], today["n"], today["spin"])
    check("portada muestra el del día", a.inner_text("#d-name") != "Uno nuevo cada día" and re.match(r"\d\d:\d\d:\d\d", a.inner_text("#d-next")), a.inner_text("#d-date"))
    a.click("#d-play"); a.wait_for_function("document.querySelector('#table').board?.pieces"); a.wait_for_timeout(800)
    b = player("B", True); b.goto(f"{URL}/jugar/?dia=1"); b.wait_for_function("document.querySelector('#table').board?.pieces"); b.wait_for_timeout(800)
    cut = "JSON.stringify(document.querySelector('#table').board.pieces.map(p => p.rot))"
    check("mismas piezas y giros para todos", a.evaluate(cut) == b.evaluate(cut), a.inner_text("#sub"))
    a.wait_for_timeout(int(today["n"] * 400)); a.evaluate("() => { const t = performance.now(); }")
    a.evaluate(SOLVE); a.wait_for_selector("#result", state="visible"); a.wait_for_timeout(900)
    check("termina con racha", "1 día" in a.inner_text("#r-sub"), a.inner_text("#r-sub"))
    shown = a.inner_text("#time")
    a.evaluate("() => 0")
    a.fill("#r-name", "Ana"); a.click("#r-rank button"); a.wait_for_timeout(700)
    ranked = "Puesto" in a.inner_text("#r-title"); check("entra a la tabla de hoy (o la rechaza por tiempo imposible)", ranked or "Tiempo" in a.inner_text("#toast"), a.inner_text("#r-title") + " | " + shown)
    a.reload(); a.wait_for_timeout(1800); check("al volver se ve terminado", a.is_visible("#result") and "de hoy" in a.inner_text("#result") or "listo" in a.inner_text("#r-title"), a.inner_text("#r-title")); a.screenshot(path=f"{OUT}/dia.png")
    a.goto(URL); a.wait_for_selector("#d-top li"); check("portada con racha y tabla", "🔥 1 día" in a.inner_text("#d-flag") and a.is_visible("#d-share"), a.inner_text("#d-top").replace("\n", " "))
    a.evaluate("d => { const s = JSON.parse(localStorage['puzzlaria:daily']); s.last = d; s.streak = 4; localStorage['puzzlaria:daily'] = JSON.stringify(s); }", "2020-01-01"); a.reload(); a.wait_for_selector("#d-top li")
    check("la racha se corta si pasan días", a.inner_text("#d-flag") == "")
    bad = a.evaluate("fetch('/api/daily', {method:'POST', body: JSON.stringify({token:'x|y|z|1|abc', ms:20000, name:'X'})}).then(r => r.status)"); check("rechaza partidas inventadas", bad == 400)

    rank = a.evaluate("""async (n) => { const post = (u, d) => fetch(u, {method:'POST', body: JSON.stringify(d)}).then(r => r.json()); const w = (t) => new Promise(r => setTimeout(r, t)); const pid = crypto.randomUUID();
      const one = await post('/api/start', {daily: true, pid}), two = await post('/api/start', {daily: true, pid}); await w(n * 400 + 600);
      return [await post('/api/daily', {token: one.token, ms: n * 400 + 500, name: 'Rápida'}), await post('/api/daily', {token: two.token, ms: n * 400 + 10, name: 'Rápida'}), await post('/api/daily', {token: one.token, ms: 9e6, name: 'X'})]; }""", today["n"])
    check("tabla del día: vale el primer tiempo de cada uno", rank[0]["rank"] >= 1 and rank[1]["ms"] == rank[0]["ms"] and "error" in rank[2], rank[1]["top"][:3])
    a.goto(URL); a.wait_for_selector("#d-top li"); check("y aparece en la portada", "Rápida" in a.inner_text("#d-top"))

    # --- reto y postal
    link = "/jugar/?img=faro&n=12&spin=0&reto=151300&de=Beto%20%3Cb%3E"
    check("vista previa del reto", "Beto" in og(link, "title") and "2:31" in og(link, "title") and og(link, "image").endswith("/og/faro.jpg") and "<b>" not in html(link).split("</head>")[0], og(link, "title"))
    check("vista previa del día", "Rompecabezas del día" in og("/jugar/?dia=1", "title") and og("/jugar/?dia=1", "image").startswith("http"), og("/jugar/?dia=1", "title"))
    check("reto del día vigente y vencido", "¿Le ganas?" in og(f"/jugar/?dia={today['day']}&reto=61000&de=Ana", "title") and "¿Le ganas?" not in og("/jugar/?dia=2020-01-01&reto=61000&de=Ana", "title"))
    check("vista previa del álbum", og("/album/", "image").startswith("http"))
    b.goto(URL + link); b.wait_for_function("document.querySelector('#table').board?.pieces"); b.wait_for_timeout(700)
    check("reto a la vista", "Reto de Beto" in b.inner_text("#sub"), b.inner_text("#sub") + " | " + b.inner_text("#toast"))
    b.evaluate(SOLVE); b.wait_for_selector("#result", state="visible"); b.wait_for_timeout(1500); b.screenshot(path=f"{OUT}/reto-m.png")
    check("reto superado", "superado" in b.inner_text("#r-title"), b.inner_text("#r-sub"))
    wa = b.get_attribute("#r-wa", "href"); check("texto de WhatsApp", "wa.me" in wa and "reto%3D" in wa and "faro" in wa, urllib.parse.unquote(wa)[:170])
    with b.expect_download() as d: b.click("#r-card")
    d.value.save_as(f"{OUT}/postal.jpg"); check("postal descargada", pathlib.Path(f"{OUT}/postal.jpg").stat().st_size > 40000)
    b.evaluate("() => { navigator.canShare = () => true; navigator.share = async (d) => { window.shared = [d.files[0].type, d.text]; }; }"); b.click("#r-card"); b.wait_for_function("window.shared"); check("usa el menú de compartir si existe", b.evaluate("shared[0]") == "image/jpeg", b.evaluate("shared[1]"))
    b.click("#r-other"); b.wait_for_timeout(300); check("galería desde individual", b.inner_text("#pk-go") == "Armar esta"); b.keyboard.press("Escape")

    # --- álbum
    b.goto(f"{URL}/album/"); b.wait_for_timeout(900); check("álbum con una imagen", b.locator(".stamp:not(.lock)").count() == 1 and "1 de 84" in b.inner_text("#count")); b.screenshot(path=f"{OUT}/album-m.png")
    b.evaluate("() => { const a = JSON.parse(localStorage['puzzlaria:album']); for (const [i, k] of ['arbol','trineo','pueblo','taller','chimenea','muneco','renos','jengibre','panda','ballena'].entries()) a[k] = {first: 1, times: 1 + i, best: {24: 60000 + i * 7000}, top: 24}; localStorage['puzzlaria:album'] = JSON.stringify(a); }")
    b.reload(); b.wait_for_timeout(700); check("categoría completa", b.locator(".leaf small.full").count() == 1)
    a.context.add_init_script("0"); a.evaluate("v => localStorage['puzzlaria:album'] = v", b.evaluate("localStorage['puzzlaria:album']")); a.goto(f"{URL}/album/"); a.wait_for_timeout(1500); a.screenshot(path=f"{OUT}/album.png")
    b.locator(".stamp:not(.lock)").first.click(); b.wait_for_timeout(900); n1 = b.inner_text("#v-name"); b.screenshot(path=f"{OUT}/visor-m.png"); b.click("#v-next"); check("visor y siguiente", b.inner_text("#v-name") != n1, b.inner_text("#v-info")); b.keyboard.press("Escape"); check("cierra", b.is_hidden("#viewer"))
    b.goto(URL); b.wait_for_timeout(500); check("portada cuenta el álbum", "de 84" in b.inner_text("#a-count")); b.locator("#hoy").scroll_into_view_if_needed(); b.wait_for_timeout(1200); b.screenshot(path=f"{OUT}/portada-m.png")

    # --- app instalable
    m = json.loads(html("/manifest.webmanifest")); check("manifiesto e iconos", all(urllib.request.urlopen(URL + i["src"]).headers["content-type"] == "image/png" for i in m["icons"]) and m["display"] == "standalone")
    ctx = browser.new_context(viewport={"width": 390, "height": 780}); o = player("sin red", ctx=ctx); o.goto(URL); o.evaluate("navigator.serviceWorker.ready.then(() => 1)"); o.wait_for_timeout(2500)
    ctx.set_offline(True); o.goto(f"{URL}/jugar/?img=ballena&n=12&spin=0"); o.wait_for_function("document.querySelector('#table').board?.pieces", timeout=8000); check("sin conexión se puede armar", True); o.goto(URL); check("y abre la portada", o.is_visible(".hero h1")); ctx.set_offline(False)
    i = player("iPhone", ctx=browser.new_context(user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1", viewport={"width": 390, "height": 780})); i.goto(URL); i.click("#install"); check("iPhone: instrucciones", "Agregar a inicio" in i.inner_text("#tell"))

    # --- música: parte con un toque, se apaga y no satura
    c = player("música", True); c.goto(f"{URL}/jugar/?img=trineo&n=12&spin=0"); c.wait_for_function("document.querySelector('#table').board?.pieces"); c.click("#menuBtn"); c.wait_for_timeout(400); c.screenshot(path=f"{OUT}/menu.png")
    check("música encendida", c.get_attribute("#music", "aria-checked") == "true"); c.click("#music"); check("se apaga y se recuerda", c.get_attribute("#music", "aria-checked") == "false" and c.evaluate("localStorage['puzzlaria:music']") == "0")
    js = subprocess.run([str(ROOT / "node_modules/.bin/esbuild"), str(ROOT / "src/game/music.js"), "--bundle", "--format=iife", "--global-name=M", "--log-level=warning"], check=True, capture_output=True, text=True).stdout
    s = browser.new_page(); s.goto(URL); s.add_script_tag(content=js)
    levels = s.evaluate("""async (tags) => { const out = {}; for (const tag of tags) for (const bright of [false, true]) { const c = new OfflineAudioContext(1, 22050 * 30, 22050), st = M.studio(c); let t = 0.05, k = 0, state = {}, seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; while (t < 28) t += M.bar(st, tag, k++, t, state, bright, R);
        const d = (await c.startRendering()).getChannelData(0); let peak = 0, sum = 0; for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; } out[tag + (bright ? '+' : '')] = [+peak.toFixed(3), +(20 * Math.log10(Math.sqrt(sum / d.length))).toFixed(1)]; } return out; }""", ["Chile", "Naturaleza", "Fantasía", "Animales", "Bajo el mar", "Espacio", "Ciudades", "Cuentos", "Dinosaurios", "Transportes", "Dulces", "Navidad"])
    check("música suave y sin saturar", all(v[0] < 0.6 and -45 < v[1] < -14 for v in levels.values()), levels)
    browser.close()
print("errores:", errors or "ninguno"); print("FALLAS:", failed or "ninguna")

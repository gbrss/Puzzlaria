"""Galería, guía, pantalla encendida y control del anfitrión. Uso: python3 test/salas.py [carpeta]."""
import sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:8787"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
errors, failed = [], []

def check(what, ok, extra=""):
    print("ok  " if ok else "FALLA", what, extra)
    if not ok: failed.append(what)

WAKE = """window.wakes = 0; window.awake = 0;
Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { wakes++; awake++; const l = new EventTarget(); l.release = async () => { awake--; l.dispatchEvent(new Event('release')); }; return l; } } });"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def player(name, mobile=False, seen=True):
        size = {"width": 390, "height": 780} if mobile else {"width": 1280, "height": 800}
        page = browser.new_context(viewport=size, is_mobile=mobile, has_touch=mobile).new_page()
        page.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
        page.add_init_script(WAKE)
        if seen: page.add_init_script("try { localStorage.setItem('puzzlaria:guide', '1') } catch {}")
        return page

    def join(page, code, who):
        page.goto(f"{URL}/sala/{code}"); page.fill("#l-name", who); page.click("#l-form button")
        page.wait_for_selector("#l-room", state="visible"); page.wait_for_timeout(300)

    # --- guía e individual
    s = player("solo", True, seen=False)
    s.goto(f"{URL}/jugar/?img=faro&n=12&spin=0"); s.wait_for_selector("#guide", state="visible")
    check("la guía se abre la primera vez", True)
    for i in range(7):
        s.wait_for_timeout([1500, 1500, 1300, 1400, 1700, 3600, 2500][i]); s.screenshot(path=f"{OUT}/guia-{i+1}.png")
        s.click("#g-next")
    check("y se cierra al terminar", s.is_hidden("#guide"))
    check("pantalla encendida mientras se arma", s.evaluate("awake") == 1, s.evaluate("[wakes, awake]"))
    s.reload(); s.wait_for_timeout(1200); check("no vuelve a aparecer", s.locator("#guide").count() == 0)
    s.click("#menuBtn"); s.wait_for_timeout(300); s.screenshot(path=f"{OUT}/menu.png")
    s.click("#sound"); check("efectos se apagan", s.get_attribute("#sound", "aria-checked") == "false"); s.click("#sound")
    s.mouse.click(190, 500); check("el menú se cierra afuera", s.is_hidden("#menu"))
    s.click("#menuBtn"); s.click("#help"); check("la guía se abre desde el menú", s.is_visible("#guide")); s.click("#g-close")

    # --- sala
    a, b, c = player("A"), player("B", True), player("C")
    a.goto(URL)
    code = a.evaluate("fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:12, spin:0, mode:'coop'})}).then(r => r.json()).then(d => d.code)")
    join(a, code, "Ana"); join(b, code, "Beto"); join(c, code, "Cata")
    check("la sala también mantiene la pantalla", b.evaluate("awake") == 1)
    a.screenshot(path=f"{OUT}/sala.png"); b.screenshot(path=f"{OUT}/sala-m.png")
    b.click("#l-pick"); b.wait_for_timeout(900); b.screenshot(path=f"{OUT}/galeria-m.png")
    check("invitado pide, no elige", b.inner_text("#pk-go") == "Pedir esta")
    b.locator(".pk-chips button", has_text="Navidad").click(); b.locator(".pk-card[data-id='trineo']").click(); b.wait_for_timeout(700)
    b.screenshot(path=f"{OUT}/galeria-navidad-m.png"); b.click("#pk-go"); a.wait_for_timeout(400)
    check("el anfitrión recibe el pedido", "trineo" in a.inner_text("#toast").lower(), a.inner_text("#toast"))
    a.click("#l-pick"); a.wait_for_timeout(900)
    check("la pedida va primero y con corazón", a.locator(".pk-card").first.get_attribute("data-id") == "trineo" and a.locator(".pk-card .fans").count() == 1)
    a.screenshot(path=f"{OUT}/galeria.png")
    a.click("#pk-dice"); check("el sorteo bloquea elegir", a.is_disabled("#pk-go")); a.wait_for_timeout(700); a.screenshot(path=f"{OUT}/sorteo.png"); a.wait_for_timeout(3600)
    check("el sorteo termina", a.is_enabled("#pk-go"), a.inner_text(".pk-stage b"))
    a.keyboard.press("ArrowRight"); a.keyboard.press("ArrowLeft")
    a.locator(".pk-card[data-id='trineo']").click(); a.click("#pk-go"); b.wait_for_timeout(600)
    check("todos ven la imagen nueva", "trineo" in b.inner_text("#l-info").lower(), b.inner_text("#l-info"))
    a.click("#l-n button[value='24']"); a.wait_for_timeout(300); a.click("#l-spin button[value='1']"); b.wait_for_timeout(400)
    check("piezas y giro con botones", "24 piezas · con giro" in b.inner_text("#l-info"), b.inner_text("#l-info"))
    a.click("#l-n button[value='12']"); a.wait_for_timeout(200); a.click("#l-spin button[value='0']"); a.wait_for_timeout(300)

    # --- teclado del celular: la barra queda a la vista al responder
    KEYS = """h => { if (!window.__vv) { const get = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height').get; window.__vv = true; Object.defineProperty(visualViewport, 'height', { get() { return window.__h || get.call(visualViewport); } }); } window.__h = h; visualViewport.dispatchEvent(new Event('resize')); }"""
    for i in range(9): a.fill("#c-text", f"mensaje {i}"); a.press("#c-text", "Enter"); a.wait_for_timeout(1500 if i % 5 == 4 else 250)
    b.wait_for_timeout(400); b.locator("#c-list li .re").last.click(); b.evaluate(KEYS, 430); b.wait_for_timeout(400)
    box, quote = b.locator("#c-form").bounding_box(), b.locator("#c-re").bounding_box()
    check("sala: barra y cita sobre el teclado", quote["y"] > 0 and box["y"] + box["height"] <= 430, (round(quote["y"]), round(box["y"] + box["height"])))
    b.screenshot(path=f"{OUT}/teclado-sala.png", clip={"x": 0, "y": 0, "width": 390, "height": 430})
    b.click("#c-re-x"); b.locator("#c-text").blur(); b.evaluate(KEYS, 0); b.wait_for_timeout(200)
    check("al cerrar el teclado vuelve a su lugar", not b.evaluate("document.documentElement.classList.contains('typing')"))

    # --- silenciar
    a.locator("#l-players li", has_text="Beto").click(); a.wait_for_timeout(200); a.screenshot(path=f"{OUT}/jugador.png")
    a.locator("#w-list button", has_text="Silenciar en la sala").click(); a.wait_for_timeout(300)
    n = c.locator("#c-list li").count(); b.fill("#c-text", "spam"); b.press("#c-text", "Enter"); c.wait_for_timeout(400)
    check("silenciado no puede escribir", c.locator("#c-list li").count() == n and "silenció" in b.inner_text("#toast"))
    a.locator("#l-players li", has_text="Beto").click(); a.locator("#w-list button", has_text="Quitar silencio").click(); a.wait_for_timeout(300)
    b.fill("#c-text", "gracias"); b.press("#c-text", "Enter"); c.wait_for_timeout(400)
    check("y luego sí", "gracias" in c.inner_text("#c-list"))
    c.locator("#l-players li", has_text="Beto").click(); c.wait_for_timeout(200)
    check("un invitado no ve opciones de anfitrión", c.locator("#w-list button").count() == 2)
    c.locator("#w-list button", has_text="solo para mí").click()
    b.fill("#c-text", "me leen?"); b.press("#c-text", "Enter"); c.wait_for_timeout(1000)
    check("silenciar solo para mí", "me leen?" not in c.inner_text("#c-list") and "me leen?" in a.inner_text("#c-list"))
    c.evaluate("() => 0")

    # --- pasar el mando, cerrar y expulsar
    a.locator("#l-players li", has_text="Beto").click(); a.locator("#w-list button", has_text="Hacer anfitrión").click(); b.wait_for_timeout(400)
    check("cambia el anfitrión", b.is_visible("#l-start") and a.is_hidden("#l-start"))
    b.locator("#l-players li", has_text="Ana").click(); b.locator("#w-list button", has_text="Hacer anfitrión").click(); a.wait_for_timeout(400)
    check("y vuelve", a.is_visible("#l-start"))
    a.click("#l-start"); a.wait_for_timeout(4300)
    a.click("#chatBtn"); a.fill("#c-text", "¿Sigues?"); a.press("#c-text", "Enter"); b.wait_for_selector("#feed .msg"); b.click("#feed .msg >> nth=-1"); b.evaluate(KEYS, 430); b.wait_for_timeout(400)
    box = b.locator("#c-form").bounding_box(); check("partida: barra sobre el teclado", box["y"] + box["height"] <= 430 and b.is_visible("#c-re"), round(box["y"] + box["height"]))
    b.screenshot(path=f"{OUT}/teclado-partida.png", clip={"x": 0, "y": 0, "width": 390, "height": 430})
    b.fill("#c-text", "Sí"); b.press("#c-text", "Enter"); b.click("#c-close"); b.evaluate(KEYS, 0); a.click("#c-close")
    a.locator("#players .pl[role=button]", has_text="Cata").click()
    kick = a.locator("#w-list button.bad"); kick.click(); check("sacar pide confirmar", "Seguro" in kick.inner_text() and c.is_hidden("#l-join")); kick.click(); a.wait_for_timeout(600)
    check("la sacó", "sacó" in c.inner_text("#lobby") and "Cata" not in a.inner_text("#players"), c.inner_text("#lobby").replace("\n", " | ")); c.screenshot(path=f"{OUT}/expulsada.png")
    c.goto(f"{URL}/sala/{code}"); c.fill("#l-name", "Cata"); c.click("#l-form button"); c.wait_for_timeout(700)
    check("no puede volver con la misma sesión", "sacó" in c.inner_text("#lobby"))
    a.locator("#players .pl[role=button]", has_text="Beto").click(); a.locator("#w-list button", has_text="Cerrar la sala").click(); a.wait_for_timeout(300)
    d = player("D"); d.goto(f"{URL}/sala/{code}"); d.fill("#l-name", "Dani"); d.click("#l-form button"); d.wait_for_timeout(700)
    check("sala cerrada", "cerrada" in d.inner_text("#lobby"))
    b.reload(); b.wait_for_timeout(1500); check("quien ya estaba sí puede volver", b.is_visible("#tools"))

    # --- terminar y elegir otra desde el resultado
    a.evaluate("""async () => { const b = document.querySelector('#table').board; const s = (t) => new Promise(r => setTimeout(r, t));
      for (const p of [...b.pieces]) { const q = b.pieces[p.i]; if (q.fixed) continue; b.hooks.onGrab(p.i); await s(60); b.hooks.onDrop(p.i, (q.c + .5) * b.geo.pw, (q.r + .5) * b.geo.ph); await s(120); } }""")
    a.wait_for_timeout(1800); a.screenshot(path=f"{OUT}/final.png"); b.screenshot(path=f"{OUT}/final-m.png")
    check("terminan", a.is_visible("#result") and b.is_visible("#result"), a.inner_text("#r-title"))
    check("queda en el álbum de ambos", a.evaluate("!!JSON.parse(localStorage['puzzlaria:album']).trineo") and b.evaluate("JSON.parse(localStorage['puzzlaria:album']).trineo.times") == 1)
    b.reload(); b.wait_for_timeout(1500); check("recargar no la cuenta dos veces", b.evaluate("JSON.parse(localStorage['puzzlaria:album']).trineo.times") == 1)
    b.click("#r-other"); b.wait_for_timeout(300); check("invitado puede pedir otra", b.inner_text("#pk-go") == "Pedir esta"); b.locator(".pk-card[data-id='panda']").click(); b.click("#pk-go")
    a.wait_for_timeout(400); a.click("#r-other"); a.wait_for_timeout(300); check("el final sigue detrás", a.is_visible("#result")); a.click("#pk-go"); a.wait_for_timeout(100)
    a.wait_for_timeout(500); check("elegir desde el final lleva a la sala", a.is_visible("#l-start"), a.inner_text("#l-info"))
    a.click("#l-pick"); check("ya armada lleva ✓", a.locator(".pk-card[data-id='trineo'] em").count() == 1)
    a.keyboard.press("Escape"); check("Escape cierra la galería", a.is_hidden("#picker"))
    a.click("#l-pick"); a.mouse.click(8, 400); check("tocar afuera también", a.is_hidden("#picker"))
    browser.close()
print("errores:", errors or "ninguno"); print("FALLAS:", failed or "ninguna")

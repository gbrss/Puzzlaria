"""Zumbido entre tres jugadores: sala de espera, partida, espera de 15 s y recarga. Uso: python3 test/buzz.py [carpeta]."""
import sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:8787"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
errors = []

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])

    def player(who, mobile=False):
        size = {"width": 390, "height": 780} if mobile else {"width": 1280, "height": 800}
        page = browser.new_context(viewport=size, is_mobile=mobile, has_touch=mobile).new_page()
        page.add_init_script("try { localStorage.setItem('puzzlaria:guide', '1') } catch {}")
        page.on("pageerror", lambda e: errors.append(f"{who}: {e}"))
        page.add_init_script("window.vib = 0; navigator.vibrate = () => (window.vib++, true)")
        return page

    def join(page, code, who):
        page.goto(f"{URL}/sala/{code}"); page.fill("#l-name", who); page.click("#l-form button")
        page.wait_for_selector("#l-room", state="visible"); page.wait_for_timeout(300)

    state = lambda page: (page.is_visible("#alarm"), page.evaluate("window.vib"))
    for mode in ("coop", "carrera"):
        a, b, c = player("Ana"), player("Beto", True), player("Cata", True)
        a.goto(URL)
        code = a.evaluate("m => fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:24, spin:0, mode:m})}).then(r => r.json()).then(d => d.code)", mode)
        join(a, code, "Ana")
        print(mode, "solo en la sala, sin botón:", a.is_hidden("#l-buzz"))
        join(b, code, "Beto"); join(c, code, "Cata"); a.wait_for_timeout(300)
        a.click("#l-buzz"); b.wait_for_timeout(500)
        print("en la sala de espera:", "A", state(a), "B", state(b), "C", state(c), "| espera:", a.get_attribute("#l-buzz", "data-wait"), a.is_disabled("#l-buzz"))
        b.screenshot(path=f"{OUT}/{mode}-zumbido-sala.png")
        a.click("#l-start"); a.wait_for_timeout(4300)
        print("en partida sigue la espera:", a.get_attribute("#buzz", "data-wait"), a.is_disabled("#buzz"))
        b.click("#buzz"); a.wait_for_timeout(350)
        print("zumbido de Beto:", "A", state(a), "B", state(b), "C", state(c), "|", a.inner_text("#alarm"). replace("\n", " "))
        a.screenshot(path=f"{OUT}/{mode}-zumbido.png"); c.screenshot(path=f"{OUT}/{mode}-zumbido-m.png")
        a.wait_for_timeout(2600); print("el aviso se va:", a.is_hidden("#alarm"))
        b.screenshot(path=f"{OUT}/{mode}-boton-m.png")
        a.click("#chatBtn"); a.fill("#c-text", "¿Sigues ahí?"); a.press("#c-text", "Enter"); b.wait_for_timeout(500)
        strip, feed = b.locator("#players").bounding_box(), b.locator("#feed").bounding_box()
        print("mensaje bajo la tira:", feed["y"] >= strip["y"] + strip["height"])
        c.click("#voteBtn"); c.click("#p-n button[value='48']"); c.click("#p-send"); b.wait_for_timeout(600)
        vote, feed = b.locator("#vote").bounding_box(), b.locator("#feed").bounding_box()
        print("votación bajo la tira:", vote["y"] >= strip["y"] + strip["height"], "| mensaje bajo la votación:", feed["y"] >= vote["y"] + vote["height"])
        b.screenshot(path=f"{OUT}/{mode}-voto-m.png"); a.click("#chatBtn")
        b.reload(); b.wait_for_timeout(1500); print("tras recargar B:", b.get_attribute("#buzz", "data-wait"), b.is_disabled("#buzz"))
        before = a.evaluate("window.vib")
        b.evaluate("() => document.querySelector('#buzz').disabled = false"); b.click("#buzz"); a.wait_for_timeout(600)
        print("forzar antes de tiempo, el servidor rechaza:", a.evaluate("window.vib") == before)
        b.wait_for_timeout(13000); print("a los 15 s vuelve:", b.is_enabled("#buzz"), b.get_attribute("#buzz", "data-wait"))
        for page in (a, b, c):
            page.context.close()
    browser.close()
print("errores:", errors or "ninguno")

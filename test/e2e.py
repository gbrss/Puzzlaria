"""Prueba de punta a punta contra `wrangler dev` (puerto 8787). Uso: python3 test/e2e.py [carpeta_capturas]"""
import re, sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:8787"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
errors = []

def page_for(browser, w=1280, h=800, mobile=False, name="p"):
    ctx = browser.new_context(viewport={"width": w, "height": h}, has_touch=mobile, is_mobile=mobile)
    page = ctx.new_page()
    page.add_init_script("try { localStorage.setItem('puzzlaria:guide', '1') } catch {}")
    page.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
    page.on("console", lambda m: m.type == "error" and errors.append(f"{name} consola: {m.text}"))
    return page

STATE = "i => { const b = document.querySelector('#table').board; const p = b.pieces[i], c = b.cam; const z = b.pieces[0]; const g = b.geo; const tx = z.x + p.c * g.pw, ty = z.y + p.r * g.ph; return {from: [(p.x-c.x)*c.k+c.ox, (p.y-c.y)*c.k+c.oy], to: [(tx-c.x)*c.k+c.ox, (ty-c.y)*c.k+c.oy], rot: p.rot, done: p.g === z.g}; }"

def drag(page, a, b):
    page.mouse.move(*a); page.mouse.down(); page.mouse.move(*b, steps=6); page.mouse.up()

HOME = "() => { const b = document.querySelector('#table').board; const p = b.pieces[0], c = b.cam, g = b.geo; const s = (x, y) => [(x-c.x)*c.k+c.ox, (y-c.y)*c.k+c.oy]; return {from: s(p.x, p.y), to: s(g.pw/2, g.ph/2)}; }"

def solve(page, indices, wait=0, anchor=True):
    if anchor:  # primero la pieza 0 a su lugar del tablero
        h = page.evaluate(HOME)
        drag(page, h["from"], h["to"])
        if wait: page.wait_for_timeout(wait)
    for i in indices:
        s = page.evaluate(STATE, i)
        if s["done"]: continue
        drag(page, s["from"], s["to"])
        if wait: page.wait_for_timeout(wait)

with sync_playwright() as p:
    browser = p.chromium.launch()

    # Portada
    home = page_for(browser, name="portada")
    home.goto(URL); home.wait_for_timeout(2500); home.screenshot(path=f"{OUT}/home.png")
    home.mouse.wheel(0, 900); home.wait_for_timeout(1200); home.screenshot(path=f"{OUT}/home2.png")
    home.mouse.wheel(0, 1200); home.wait_for_timeout(1200); home.screenshot(path=f"{OUT}/home3.png")
    home.evaluate("scrollTo(0,0)"); home.click("text=Jugar ahora"); home.wait_for_timeout(700); home.screenshot(path=f"{OUT}/setup.png")
    phone = page_for(browser, 390, 780, True, "celular")
    phone.goto(URL); phone.wait_for_timeout(2500); phone.screenshot(path=f"{OUT}/m-home.png")

    # Individual: armar con el mouse y entrar al ranking
    solo = page_for(browser, name="solo")
    solo.goto(f"{URL}/jugar/?img=globos&n=12&spin=0"); solo.wait_for_timeout(1200)
    solve(solo, range(1, 6)); solo.wait_for_timeout(300); solo.screenshot(path=f"{OUT}/solo-mid.png")
    solo.reload(); solo.wait_for_timeout(1200)
    print("avance guardado:", solo.inner_text("#count"))
    solve(solo, range(1, 12), wait=1000, anchor=False); solo.wait_for_timeout(3000)
    solo.screenshot(path=f"{OUT}/solo-done.png")
    solo.fill("#r-name", "Prueba"); solo.click("#r-rank button"); solo.wait_for_timeout(1200)
    print("ranking:", solo.inner_text("#r-title"), "|", solo.inner_text("#r-list").replace("\n", " "))

    # Celular con bandeja: sacar una pieza hacia la mesa
    phone.goto(f"{URL}/jugar/?img=cosmos&n=24&spin=1"); phone.wait_for_timeout(1500); phone.screenshot(path=f"{OUT}/m-tray.png")
    before = phone.locator(".thumb").count()
    box = phone.locator(".thumb").first.bounding_box()
    cdp = phone.context.new_cdp_session(phone)
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
    for k in range(1, 13):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + k * 6, "y": y - k * 30}]})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    phone.wait_for_timeout(500)
    print("bandeja:", before, "->", phone.locator(".thumb").count()); phone.screenshot(path=f"{OUT}/m-out.png")

    # Salas
    for mode in ("carrera", "coop"):
        a = page_for(browser, name=mode + "-A"); a.goto(URL)
        code = a.evaluate("m => fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:12, spin:0, mode:m})}).then(r => r.json()).then(d => d.code)", mode)
        b = page_for(browser, 1100, 760, name=mode + "-B")
        for page, who in ((a, "Ana"), (b, "Beto")):
            page.goto(f"{URL}/sala/{code}"); page.wait_for_selector("#l-name")
            page.fill("#l-name", who); page.click("#l-form button"); page.wait_for_selector("#l-room", state="visible")
        a.wait_for_timeout(500); a.screenshot(path=f"{OUT}/{mode}-lobby.png")
        print(mode, "sala", code, "jugadores:", a.inner_text("#l-players").replace("\n", " · "), "| B espera:", b.is_visible("#l-wait"))
        c = page_for(browser, 390, 780, True, mode + "-C"); c.goto(f"{URL}/sala/{code}"); c.fill("#l-name", "Cata"); c.click("#l-form button")
        c.wait_for_selector("#l-room", state="visible"); c.screenshot(path=f"{OUT}/{mode}-m-lobby.png")
        a.click("#l-start"); a.wait_for_timeout(1500); a.screenshot(path=f"{OUT}/{mode}-count.png"); a.wait_for_timeout(3200)
        c.screenshot(path=f"{OUT}/{mode}-m-game.png")
        if mode == "coop": c.context.close()
        b.wait_for_timeout(200)
        if mode == "carrera":
            solve(b, range(1, 5)); a.wait_for_timeout(600); a.screenshot(path=f"{OUT}/carrera-mid.png")
            solve(a, range(1, 12)); a.wait_for_timeout(1200)
            solve(b, range(5, 12), anchor=False); b.wait_for_timeout(2500)
            a.screenshot(path=f"{OUT}/carrera-A.png"); b.screenshot(path=f"{OUT}/carrera-B.png")
            print("A:", a.inner_text("#r-title"), "| B:", b.inner_text("#r-title"), "|", b.inner_text("#r-list").replace("\n", " "))
        else:
            solve(a, range(1, 6), wait=250)
            b.wait_for_timeout(500)
            print("B ve unidas:", b.inner_text("#count"))
            # A sostiene una pieza: B la ve tomada y no puede moverla
            s = a.evaluate(STATE, 8); a.mouse.move(*s["from"]); a.mouse.down(); a.mouse.move(s["from"][0] + 30, s["from"][1] + 20, steps=4); a.wait_for_timeout(400)
            print("bloqueos en B:", b.evaluate("document.querySelector('#table').board.locks.size"))
            b.screenshot(path=f"{OUT}/coop-lock.png")
            a.mouse.up(); a.wait_for_timeout(300)
            solve(b, range(6, 12), wait=250, anchor=False); b.wait_for_timeout(2500)
            a.screenshot(path=f"{OUT}/coop-A.png")
            print("A:", a.inner_text("#r-title"), a.inner_text("#r-sub"), "| B:", b.inner_text("#r-title"))
            a.click("#r-again"); a.wait_for_timeout(1500)
            print("revancha, B ve:", b.inner_text("#count"), b.is_visible("#countdown"))
        html = a.evaluate("u => fetch(u).then(r => r.text())", f"{URL}/sala/{code}")
        print("OG:", re.findall(r'property="og:(?:title|image)" content="([^"]*)"', html))

    # Panel
    adm = page_for(browser, name="panel"); adm.goto(f"{URL}/admin/"); adm.wait_for_timeout(600)
    adm.fill("#password", "mala"); adm.click("#login button"); adm.wait_for_timeout(600); print("clave mala:", adm.inner_text("#msg"))
    adm.fill("#password", "prueba-local"); adm.click("#login button"); adm.wait_for_selector("#panel", state="visible")
    shot = page_for(browser, 900, 700, name="foto"); shot.goto(f"{URL}/og/parque.jpg"); png = shot.screenshot()
    adm.set_input_files("#file", files=[{"name": "foto.png", "mimeType": "image/png", "buffer": png}])
    adm.fill("#title", "Mi foto"); adm.fill("#tag", "Familia"); adm.wait_for_timeout(500); adm.click("#upload button.gold"); adm.wait_for_timeout(1500)
    adm.screenshot(path=f"{OUT}/admin.png", full_page=True)
    img = adm.evaluate("fetch('/api/images').then(r => r.json()).then(d => d.images[0])")
    print("subida:", img and (img["title"], img["tag"]))
    up = page_for(browser, name="subida"); up.goto(f"{URL}/jugar/?img={img['id']}&n=12&spin=0"); up.wait_for_timeout(1500)
    solve(up, range(1, 12)); up.wait_for_timeout(2500); up.screenshot(path=f"{OUT}/custom-done.png")
    print("imagen propia completa:", up.is_visible("#result"))
    browser.close()

print("errores:", errors or "ninguno")

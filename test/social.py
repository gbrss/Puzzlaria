"""Chat, stickers, anclaje y votaciones contra `wrangler dev` (puerto 8787). Uso: python3 test/social.py [carpeta_capturas]"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:8787"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
errors = []
BOARD = "document.querySelector('#table').board"

def page_for(browser, w=1280, h=800, mobile=False, name="p"):
    ctx = browser.new_context(viewport={"width": w, "height": h}, has_touch=mobile, is_mobile=mobile)
    page = ctx.new_page()
    page.add_init_script("try { localStorage.setItem('puzzlaria:guide', '1') } catch {}")
    page.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
    page.on("console", lambda m: m.type == "error" and errors.append(f"{name} consola: {m.text}"))
    return page

def join(page, code, who):
    page.goto(f"{URL}/sala/{code}"); page.fill("#l-name", who); page.click("#l-form button")
    page.wait_for_selector("#l-room", state="visible"); page.wait_for_selector("#l-chat #chat", state="visible")

def say(page, text):
    page.fill("#c-text", text); page.press("#c-text", "Enter")

def solve_some(page, indices):
    page.evaluate("""ids => { const b = document.querySelector('#table').board; const g = b.geo;
      const s = (x, y) => [(x - b.cam.x) * b.cam.k + b.cam.ox, (y - b.cam.y) * b.cam.k + b.cam.oy]; }""", list(indices))
    def drag(a, z):
        page.mouse.move(*a); page.mouse.down(); page.mouse.move(*z, steps=6); page.mouse.up(); page.wait_for_timeout(150)
    screen = "const s = (x, y) => [(x - b.cam.x) * b.cam.k + b.cam.ox, (y - b.cam.y) * b.cam.k + b.cam.oy];"
    drag(*page.evaluate(f"() => {{ const b = {BOARD}; {screen} const p = b.pieces[0]; return [s(p.x, p.y), s(b.geo.pw / 2, b.geo.ph / 2)]; }}"))
    for i in indices:
        drag(*page.evaluate(f"i => {{ const b = {BOARD}; {screen} const p = b.pieces[i], z = b.pieces[0]; return [s(p.x, p.y), s(z.x + p.c * b.geo.pw, z.y + p.r * b.geo.ph)]; }}", i))

def state(page):
    return page.evaluate(f"() => {{ const b = {BOARD}; return {{n: b.pieces.length, spin: b.spin, turned: b.pieces.filter(p => p.rot).length, joined: b.joined, round: b.round}}; }}")

with sync_playwright() as p:
    browser = p.chromium.launch()
    for mode in ("coop", "carrera"):
        a = page_for(browser, name=mode + "-A"); a.goto(URL)
        code = a.evaluate("m => fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:12, spin:0, mode:m})}).then(r => r.json()).then(d => d.code)", mode)
        b = page_for(browser, 390, 780, True, mode + "-B")
        join(a, code, "Ana"); join(b, code, "Beto")
        say(a, "Hola Beto <b>sin html</b>"); say(b, "¡Listo!")
        a.wait_for_timeout(500)
        print(mode, "chat en A:", a.inner_text("#c-list").replace("\n", " · "), "| caja vacía:", a.input_value("#c-text") == "")
        a.screenshot(path=f"{OUT}/{mode}-chat-sala.png"); b.screenshot(path=f"{OUT}/{mode}-chat-sala-m.png")
        a.click("#l-start"); a.wait_for_timeout(4300); b.wait_for_timeout(200)
        solve_some(a, [1, 4]); a.wait_for_timeout(400)
        # La pieza 0 quedó anclada al marco: no se puede arrastrar ni girar
        fixed = f"() => {{ const b = {BOARD}; return b.pieces.filter(p => p.fixed).map(p => [p.i, p.x, p.y, p.rot]); }}"
        anchored = a.evaluate(fixed)
        x, y = a.evaluate(f"() => {{ const b = {BOARD}, p = b.pieces[0]; return [(p.x - b.cam.x) * b.cam.k + b.cam.ox, (p.y - b.cam.y) * b.cam.k + b.cam.oy]; }}")
        cam = a.evaluate(f"() => JSON.stringify({BOARD}.cam)")
        a.mouse.move(x, y); a.mouse.down(); a.mouse.move(x + 200, y + 150, steps=5); a.mouse.up(); a.wait_for_timeout(400)
        print("ancladas:", [p[0] for p in anchored], "| no se mueven:", a.evaluate(fixed) == anchored, "| la vista sí se desplaza:", a.evaluate(f"() => JSON.stringify({BOARD}.cam)") != cam)
        a.click("#fit"); a.wait_for_timeout(300)
        say_before = b.is_visible("#chat")
        a.click("#chatBtn"); say(a, "Vamos bien"); say(a, "Yo armo el cielo y tú el mar, así terminamos antes"); a.wait_for_timeout(500)
        print("en partida, B con chat cerrado:", not say_before, "| a la vista:", b.locator("#feed .msg").all_inner_texts(), "| sin leer:", b.inner_text("#c-badge"))
        b.screenshot(path=f"{OUT}/{mode}-msg-m.png")
        a.wait_for_timeout(9500); print("después se van solos:", b.locator("#feed .msg").count())
        say(a, "Otra"); b.wait_for_selector("#feed .msg"); b.click("#feed .msg"); b.wait_for_timeout(400)
        print("tocar el mensaje abre el chat:", b.is_visible("#chat"), "| quedan:", b.locator("#feed .msg").count()); b.screenshot(path=f"{OUT}/{mode}-chat-m.png"); b.click("#c-close")
        a.screenshot(path=f"{OUT}/{mode}-chat.png"); a.click("#c-close")

        # Responder: tocando el aviso, y tocando un mensaje del chat
        say_b = lambda t: (b.fill("#c-text", t), b.press("#c-text", "Enter"))
        a.click("#chatBtn"); say(a, "¿Empiezas por los bordes?"); b.wait_for_selector("#feed .msg"); b.click("#feed .msg >> nth=-1"); b.wait_for_timeout(300)
        print("tocar el aviso prepara la respuesta:", b.inner_text("#c-re").replace("\n", " | "))
        b.screenshot(path=f"{OUT}/{mode}-respondiendo-m.png"); say_b("Sí, por abajo"); a.wait_for_timeout(500)
        print("A ve la cita:", a.locator("#c-list li").last.inner_text().replace("\n", " | "), "| barra cerrada:", b.is_hidden("#c-re"))
        a.locator("#c-list li").last.click(); say(a, "Dale"); b.wait_for_timeout(500)
        print("respuesta tocando el mensaje:", b.locator("#c-list li").last.inner_text().replace("\n", " | "))
        a.screenshot(path=f"{OUT}/{mode}-respuestas.png")
        a.locator("#c-list li .quote").last.click(); a.wait_for_timeout(300); print("tocar la cita no responde:", a.is_hidden("#c-re"))
        a.locator("#c-list li .re").first.click(); a.click("#c-re-x"); print("cancelar:", a.is_hidden("#c-re"))

        # Cerrar tocando afuera: el toque no mueve piezas
        a.wait_for_timeout(300); layout = a.evaluate(f"() => JSON.stringify({BOARD}.pieces.map(p => [p.x, p.y]))")
        px, py = a.evaluate(f"() => {{ const b = {BOARD}, p = b.pieces.filter(p => !p.fixed).sort((u, v) => u.x - v.x)[0]; return [(p.x - b.cam.x) * b.cam.k + b.cam.ox, (p.y - b.cam.y) * b.cam.k + b.cam.oy]; }}")
        a.mouse.move(px, py); a.mouse.down(); a.mouse.move(px + 90, py + 60, steps=4); a.mouse.up(); a.wait_for_timeout(300)
        print("chat se cierra afuera:", a.is_hidden("#chat"), "| sin mover piezas:", layout == a.evaluate(f"() => JSON.stringify({BOARD}.pieces.map(p => [p.x, p.y]))"))
        a.click("#see"); a.mouse.click(20, 500); a.wait_for_timeout(200); print("vista previa se cierra afuera:", a.is_hidden("#peek"))
        a.click("#voteBtn"); a.mouse.click(20, 500); a.wait_for_timeout(200); print("propuesta se cierra afuera:", a.is_hidden("#propose"))
        b.click("#chat [data-tab='msg']"); b.mouse.click(195, 700); b.wait_for_timeout(300); print("celular, chat se cierra tocando abajo:", b.is_hidden("#chat"))
        b.evaluate("() => document.querySelector('#feed').replaceChildren()")

        # Voto en contra: no cambia nada
        before = state(a)
        a.click("#voteBtn"); a.click("#p-n button[value='24']"); a.screenshot(path=f"{OUT}/{mode}-propose.png"); a.click("#p-send")
        b.wait_for_selector("#vote", state="visible"); b.screenshot(path=f"{OUT}/{mode}-vote-m.png")
        a.screenshot(path=f"{OUT}/{mode}-vote.png")
        b.click("#v-no"); a.wait_for_timeout(600)
        print("rechazo:", a.is_hidden("#vote"), state(a) == before)

        # Activar giro: conserva lo armado
        b.click("#voteBtn"); b.click("#p-spin button[value='1']"); b.screenshot(path=f"{OUT}/{mode}-propose-m.png"); b.click("#p-send")
        a.wait_for_selector("#vote", state="visible"); before = state(a); a.click("#v-yes"); a.wait_for_timeout(900); b.wait_for_timeout(200)
        print("con giro:", before, "->", state(a), "| B:", state(b), "| botón girar:", a.is_visible("#turn"), b.is_visible("#turn"))

        # Quien perdió la votación espera antes de proponer otra
        a.click("#voteBtn"); a.click("#p-spin button[value='0']"); a.click("#p-send"); a.wait_for_timeout(500)
        print("pausa:", a.is_hidden("#vote"), a.inner_text("#toast"))

        # Quitar giro
        b.click("#voteBtn"); b.click("#p-spin button[value='0']"); b.click("#p-send")
        a.wait_for_selector("#vote", state="visible"); a.click("#v-yes"); a.wait_for_timeout(900); b.wait_for_timeout(200)
        print("sin giro:", state(a), "| B:", state(b))

        # Cambiar piezas: se conserva lo armado, sin reiniciar el reloj
        summary = f"() => {{ const b = {BOARD}; return {{n: b.pieces.length, armadas: b.joined, ancladas: b.pieces.filter(p => p.fixed).length, ronda: b.round, lista: !b.done}}; }}"
        where = f"() => JSON.stringify({BOARD}.pieces.map(p => [Math.round(p.x), Math.round(p.y), p.g, !!p.fixed]))"
        def resize(n):
            b.wait_for_timeout(200); b.click("#voteBtn"); b.click(f"#p-n button[value='{n}']"); b.click("#p-send")
            a.wait_for_selector("#vote", state="visible"); b.click("#chatBtn"); say(b, "Dale que sí"); b.click("#c-close"); a.wait_for_timeout(300)
            a.screenshot(path=f"{OUT}/{mode}-vote-msg.png"); a.click("#v-yes"); a.wait_for_timeout(900); b.wait_for_timeout(600)
        c = None
        if mode == "carrera":
            # Cata avanza, se va antes de la votación y vuelve después: traduce su avance guardado
            c = page_for(browser, name="ausente"); c.goto(f"{URL}/sala/{code}"); c.fill("#l-name", "Cata"); c.click("#l-form button"); c.wait_for_function("() => document.querySelector('#table').board?.pieces"); c.wait_for_timeout(800)
            solve_some(c, [1]); c.wait_for_timeout(300); c_before = c.evaluate(summary); c.goto("about:blank"); a.wait_for_timeout(500)
        before, clock_before = a.evaluate(summary), a.inner_text("#time")
        resize(24)
        print("a 24:", before, "->", a.evaluate(summary), "| cuenta regresiva:", a.is_visible("#countdown"), "| reloj:", clock_before, "->", a.inner_text("#time"), "| B:", b.evaluate(summary))
        if mode == "coop":
            print("A y B ven lo mismo:", a.evaluate(where) == b.evaluate(where))
        else:
            print("panel de A:", a.inner_text("#players").replace("\n", " "))
            c.goto(f"{URL}/sala/{code}"); c.wait_for_timeout(3000)
            print("quien se había ido:", c_before, "->", c.evaluate(summary)); c.close()
        a.screenshot(path=f"{OUT}/{mode}-24.png"); b.screenshot(path=f"{OUT}/{mode}-24-m.png")
        resize(96); at96 = a.evaluate(summary); a.screenshot(path=f"{OUT}/{mode}-96.png")
        resize(12); print("a 96:", at96, "| de vuelta a 12:", a.evaluate(summary))
        a.wait_for_timeout(500)
        # Reconexión: el chat y la partida vuelven
        before = b.evaluate(summary); b.reload(); b.wait_for_timeout(2500)
        print("tras recargar B:", before, "->", b.evaluate(summary), "| mensajes:", b.locator("#c-list li").count())
        # Se puede terminar la partida ya cambiada
        for _ in range(3):
            if a.is_visible("#result"): break
            a.click("#fit"); a.wait_for_timeout(300)
            solve_some(a, a.evaluate(f"() => {BOARD}.pieces.filter(p => p.i && !(p.fixed && {BOARD}.pieces[0].fixed)).map(p => p.i)"))
            a.wait_for_timeout(900)
        print("se termina:", a.is_visible("#result"), a.inner_text("#r-title") if a.is_visible("#result") else "")

    # Emojis y stickers: a toda la sala y a un solo jugador
    pages = []
    a = page_for(browser, name="rx-A"); a.goto(URL)
    code = a.evaluate("fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:12, spin:0, mode:'coop'})}).then(r => r.json()).then(d => d.code)")
    b = page_for(browser, 390, 780, True, "rx-B"); c = page_for(browser, 1000, 700, name="rx-C")
    for page, who in ((a, "Ana"), (b, "Beto"), (c, "Cata")):
        join(page, code, who)
    a.wait_for_timeout(500)
    seen = lambda: [x.locator(".rx small").all_inner_texts() for x in (a, b, c)]
    a.click("#chat [data-tab='s']"); a.wait_for_timeout(500); a.screenshot(path=f"{OUT}/stickers-sala.png")
    a.click("#rx-grid button >> nth=0"); a.wait_for_timeout(900)
    print("sticker a la sala (lobby):", seen())
    a.wait_for_timeout(3200); a.click("#l-start"); a.wait_for_timeout(4300)
    a.locator("#players .pl[role=button]").filter(has_text="Beto").click(); a.click("#w-list button >> nth=0"); a.wait_for_timeout(400)
    a.screenshot(path=f"{OUT}/stickers-panel.png")
    a.click("#rx-grid button >> nth=4"); a.wait_for_timeout(900); b.screenshot(path=f"{OUT}/sticker-llega-m.png")
    print("sticker solo a Beto:", seen())
    a.wait_for_timeout(3200)
    b.click("#chatBtn"); b.click("#chat [data-tab='e']"); b.wait_for_timeout(300); b.screenshot(path=f"{OUT}/emojis-m.png")
    b.click("#rx-grid button >> nth=2"); b.wait_for_timeout(600); b.screenshot(path=f"{OUT}/emoji-m.png")
    c.screenshot(path=f"{OUT}/emoji-llega.png")
    print("emoji a la sala:", seen(), "| panel de B cerrado:", b.is_hidden("#chat"))
    for _ in range(9):
        a.click("#rx-grid button >> nth=1")
    a.wait_for_timeout(300); print("límite:", a.inner_text("#toast"))

    # Una pista por minuto: individual (se recuerda al recargar) y en equipo (para toda la mesa)
    count = "() => document.querySelector('#table').board.joined"
    s = page_for(browser, name="pista"); s.goto(f"{URL}/jugar/?img=faro&n=24&spin=0"); s.wait_for_timeout(1500)
    s.click("#hint"); s.wait_for_timeout(1200); first = s.evaluate(count)
    s.click("#hint", force=True); s.wait_for_timeout(300)
    print("pista individual:", first, "->", s.evaluate(count), "|", s.get_attribute("#hint", "data-wait"), s.is_disabled("#hint"))
    s.reload(); s.wait_for_timeout(1500); print("tras recargar:", s.get_attribute("#hint", "data-wait"), s.is_disabled("#hint"))
    s.wait_for_timeout(60000); print("al minuto:", s.get_attribute("#hint", "data-wait"), s.is_disabled("#hint"))
    a = page_for(browser, name="pista-A"); a.goto(URL)
    code = a.evaluate("fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:24, spin:0, mode:'coop'})}).then(r => r.json()).then(d => d.code)")
    b = page_for(browser, 390, 780, True, "pista-B"); join(a, code, "Ana"); join(b, code, "Beto")
    a.click("#l-start"); a.wait_for_timeout(4300); a.click("#hint"); a.wait_for_timeout(900)
    print("en equipo A:", a.get_attribute("#hint", "data-wait"), "| B:", b.get_attribute("#hint", "data-wait"), b.is_disabled("#hint"), b.inner_text("#toast"))
    # Aunque alguien se salte el botón, el servidor no entrega otra
    before = a.evaluate(count)
    answer = a.evaluate("""code => new Promise(done => { const ws = new WebSocket(`ws://${location.host}/ws/${code}?key=${crypto.randomUUID()}&name=Trampa`);
      ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'state') ws.send(JSON.stringify({t:'hint'})); if (m.t === 'hint') { ws.close(); done(m.left > 0 && !m.by); } }; })""", code)
    a.wait_for_timeout(500); print("servidor rechaza:", answer, a.evaluate(count) == before)

    # Reagrupar: individual con bandeja (celular), carrera y en equipo
    singles = f"() => {{ const b = {BOARD}; const size = {{}}; for (const p of b.pieces) size[p.g] = (size[p.g] || 0) + 1; return b.pieces.filter(p => !p.fixed && size[p.g] === 1); }}"
    around = f"() => {{ const b = {BOARD}; const loose = ({singles})(); return loose.every(p => !p.tray && (p.x < 0 || p.x > 1600 || p.y < 0 || p.y > 1000)); }}"
    fixed = f"() => JSON.stringify({BOARD}.pieces.filter(p => p.fixed).map(p => [p.i, p.x, p.y]))"
    m = page_for(browser, 390, 780, True, "orden"); m.goto(f"{URL}/jugar/?img=faro&n=24&spin=1"); m.wait_for_timeout(1500)
    m.click("#hint"); m.wait_for_timeout(300); m.screenshot(path=f"{OUT}/orden-antes.png")
    kept, turns = m.evaluate(fixed), m.evaluate(f"() => {BOARD}.pieces.map(p => p.rot).join()")
    print("antes, en bandeja:", m.locator(".thumb").count())
    m.click("#tidy"); m.wait_for_timeout(900); m.screenshot(path=f"{OUT}/orden-m.png")
    print("reagrupadas alrededor:", m.evaluate(around), "| en bandeja:", m.locator(".thumb").count(), "| sin girar:", turns == m.evaluate(f"() => {BOARD}.pieces.map(p => p.rot).join()"), "| ancladas igual:", kept == m.evaluate(fixed), "| espera:", m.get_attribute("#tidy", "data-wait"), m.is_disabled("#tidy"))
    m.click("#trayBtn"); m.wait_for_timeout(300); print("vuelven a la bandeja:", m.locator(".thumb").count())
    for mode in ("coop", "carrera"):
        a = page_for(browser, name="orden-A" + mode); a.goto(URL)
        code = a.evaluate("m => fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:24, spin:0, mode:m})}).then(r => r.json()).then(d => d.code)", mode)
        b = page_for(browser, 390, 780, True, "orden-B" + mode); join(a, code, "Ana"); join(b, code, "Beto")
        a.click("#l-start"); a.wait_for_timeout(4300); b.wait_for_timeout(200)
        where = f"() => JSON.stringify({BOARD}.pieces.map(p => [Math.round(p.x), Math.round(p.y)]))"
        solve_some(a, [1]); a.wait_for_timeout(300); before_b = b.evaluate(where)
        a.click("#tidy"); a.wait_for_timeout(900); b.wait_for_timeout(200); a.screenshot(path=f"{OUT}/orden-{mode}.png")
        print(mode, "A ordenado:", a.evaluate(around), "| B cambia:", before_b != b.evaluate(where), "| B igual que A:", a.evaluate(where) == b.evaluate(where), "| espera B:", b.get_attribute("#tidy", "data-wait"))

    # Sin respuesta: la votación vence sola
    a = page_for(browser, name="vence-A"); a.goto(URL)
    code = a.evaluate("fetch('/api/rooms', {method:'POST', body: JSON.stringify({img:'faro', n:12, spin:0, mode:'coop'})}).then(r => r.json()).then(d => d.code)")
    b = page_for(browser, name="vence-B"); join(a, code, "Ana"); join(b, code, "Beto")
    a.click("#l-start"); a.wait_for_timeout(4300)
    a.click("#voteBtn"); a.click("#p-n button[value='48']"); a.click("#p-send"); b.wait_for_selector("#vote", state="visible")
    a.wait_for_timeout(31500)
    print("vence:", a.is_hidden("#vote"), b.is_hidden("#vote"), state(a)["n"], "|", a.locator("#c-list li").last.text_content())

    # Quien no vota se va: el voto que queda alcanza
    a.wait_for_timeout(20500); a.click("#voteBtn"); a.click("#p-n button[value='48']"); a.click("#p-send"); b.wait_for_selector("#vote", state="visible")
    b.context.close(); a.wait_for_timeout(1500)
    print("se va el otro:", state(a))
    browser.close()

print("errores:", errors or "ninguno")

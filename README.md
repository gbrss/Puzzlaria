<div align="center">

<img src="public/favicon.svg" width="84" alt="">

# Puzzlaria

### Arma la imagen. Mírala despertar.

Rompecabezas en línea con ilustraciones originales que cobran vida al completarlas.<br>
Solo, en carrera o en equipo, con salas en tiempo real sobre Cloudflare.

### [▶ Jugar ahora](https://puzzlaria.zldxbrsss.workers.dev)

![Astro](https://img.shields.io/badge/Astro-7-f2b84b?style=for-the-badge&logo=astro&logoColor=white&labelColor=0e0c20)
![Workers](https://img.shields.io/badge/Cloudflare-Workers-f2b84b?style=for-the-badge&logo=cloudflare&logoColor=white&labelColor=0e0c20)
![Durable Objects](https://img.shields.io/badge/Durable_Objects-WebSockets-f2b84b?style=for-the-badge&labelColor=0e0c20)
![D1 + R2](https://img.shields.io/badge/D1_%2B_R2-Drizzle-f2b84b?style=for-the-badge&logo=drizzle&logoColor=white&labelColor=0e0c20)

[Vista previa](#-vista-previa) · [Modos](#-modos-de-juego) · [Imágenes](#-las-ilustraciones) · [Cómo funciona](#-cómo-funciona) · [Inicio rápido](#-inicio-rápido) · [Publicar](#-publicar-en-cloudflare) · [Seguridad](#-seguridad)

<img src="docs/portada.jpg" alt="Portada de Puzzlaria" width="100%">

</div>

## ✨ Vista previa

| Elegir partida | Armando |
| :---: | :---: |
| <img src="docs/elegir.jpg" alt="Elegir modo y piezas"> | <img src="docs/armando.jpg" alt="Rompecabezas a medio armar"> |
| **Carrera en vivo** | **En equipo** |
| <img src="docs/carrera.jpg" alt="Carrera con el avance de cada jugador"> | <img src="docs/equipo.jpg" alt="Mesa compartida con el cursor de otro jugador"> |

<div align="center">
<img src="docs/final.jpg" alt="Imagen completa con la tabla de la carrera" width="80%">

<br><br>

<img src="docs/movil-invitar.jpg" alt="Sala en el celular" width="30%">&nbsp;
<img src="docs/movil-sala.jpg" alt="Carrera en el celular" width="30%">&nbsp;
<img src="docs/movil-bandeja.jpg" alt="Bandeja de piezas en el celular" width="30%">

<br><br>

<img src="docs/galeria.jpg" alt="Galería para elegir la siguiente imagen" width="49%">&nbsp;<img src="docs/album.jpg" alt="Álbum de imágenes completadas" width="49%">
</div>

## 🎮 Modos de juego

| Modo | Cómo se juega |
| --- | --- |
| **Individual** | Tú y el reloj. El avance se guarda en el navegador y el tiempo puede entrar al ranking. |
| **Carrera** | Todos arman la misma imagen, cada uno en su mesa. Se ve el porcentaje de cada jugador y gana quien termina primero. Sin pistas. |
| **En equipo** | Una sola mesa compartida: cursores en vivo y cada pieza queda tomada por quien la mueve. |

- **12, 24, 48 o 96 piezas**, con o sin giro.
- **Salas** con código de 5 caracteres, enlace para copiar o enviar por WhatsApp y vista previa propia.
- **En el celular:** bandeja de piezas, zoom con dos dedos y pantalla pensada para el pulgar.
- **Guía animada** «Cómo se juega» la primera vez, y siempre a mano en el menú ☰.
- **La pantalla no se apaga** mientras hay una partida en curso.
- **Ayudas:** ver la imagen, pista, centrar la mesa. Un tiempo con pistas no entra al ranking.

### 📅 Para volver cada día

- **Rompecabezas del día:** la misma imagen, piezas y giros para todos, con racha 🔥 y tabla propia. Cambia a medianoche de Chile, va de fácil el lunes a difícil el domingo, y vale el primer tiempo de cada jugador.
- **Mi álbum** (`/album`): las imágenes que completas quedan guardadas en el navegador para verlas animadas otra vez.
- **Retos:** comparte tu tiempo por WhatsApp con vista previa propia, o una **postal** con la imagen terminada.
- **Se instala como app** en Android, iPhone y computador, y el modo individual funciona sin conexión.
- **Música ambiental** compuesta en el momento, distinta para cada categoría. Se apaga en el menú ☰.

### 💬 En cada sala

- **Chat grupal** en la sala de espera y durante la partida, con aviso de mensajes nuevos.
- **Emojis animados y stickers originales** para toda la sala o para un solo jugador (tocando su nombre).
- **Una pista por minuto** en individual y en equipo (en equipo, una para toda la mesa). En carrera no hay pistas.
- Los mensajes del chat **se leen sobre la mesa**, sin abrirlo, y se pueden **responder citando** el original.
- El chat, la vista previa y los demás paneles **se cierran tocando afuera**.
- Al cambiar la cantidad de piezas por votación **se conserva el avance**: lo anclado sigue en su lugar y los bloques armados se traducen a las piezas nuevas.
- **Galería visual** para elegir la siguiente imagen sin salir de la sala: vista animada, categorías y 🎲 sorpresa. Los invitados pueden pedir la que quieren y el anfitrión la ve marcada con ❤.
- **Control del anfitrión** (tocando un nombre): silenciar, pasar el mando, sacar a alguien o cerrar la sala a gente nueva. Cualquiera puede silenciar a otro solo para sí.
- **Zumbido** para despertar a los demás: les tiembla la pantalla, suena y vibra el teléfono, cada 15 segundos.
- **Reagrupar** ordena las piezas sueltas alrededor del tablero, cada 30 segundos (en equipo, una vez para toda la mesa).
- **Piezas ancladas al marco**: un bloque con una pieza de borde en su lugar y derecha queda fijo, sin moverse ni girar, y lo que se le una también.
- **Votaciones en plena partida** para cambiar el número de piezas o activar y quitar el giro. Pasa con más de la mitad de los conectados y dura 30 segundos. Ni el giro ni el número de piezas borran el avance.

## 🖼️ Las ilustraciones

<div align="center"><img src="docs/ilustraciones.jpg" alt="Doce de las ilustraciones originales" width="100%"></div>

84 escenas originales dibujadas con código (canvas), en doce categorías: Chile, Naturaleza, Fantasía, Animales, Bajo el mar, Espacio, Ciudades, Cuentos, Dinosaurios, Transportes, Dulces y Navidad. No usan fotos, se ven nítidas a cualquier tamaño y se animan al completar el rompecabezas.

Si cambias una ilustración, vuelve a generar sus miniaturas y vistas previas con `python3 scripts/render.py`.

| Chile | Naturaleza | Fantasía |
| --- | --- | --- |
| Noche austral | Bosque de araucarias | Viaje al cosmos |
| Desierto florido | Arrecife vivo | Parque de diversiones |
| Puerto de colores | Deshielo antártico | El faro |
| Volcán y lupinos | Valle de globos | Noche de fiesta |

Desde el **panel** (el engranaje del pie de página, o `/admin`) puedes subir tus propias fotos, publicarlas u ocultarlas y moderar el ranking.

## ⚙️ Cómo funciona

```mermaid
flowchart LR
    N["Navegador<br>Astro + canvas"] -->|páginas| A[(Assets)]
    N -->|/api| W["Worker"]
    N <-->|WebSocket| S["Durable Object<br>una por sala"]
    W --> S
    W --> D[(D1<br>ranking e imágenes)]
    W --> R[(R2<br>fotos subidas)]
```

- El **Worker** sirve el sitio, la API y reescribe las etiquetas Open Graph de cada sala.
- Cada sala es un **Durable Object** con WebSockets hibernables: admite hasta 8 personas conectadas y se borra tras 24 horas sin actividad.
- En equipo, **el servidor manda**: navegador y servidor comparten las reglas de encaje (`shared/rules.js`).
- Usa la base D1 `puzzlaria` y el bucket R2 `puzzlaria-media`; las tablas se crean al primer uso.

```text
src/
├── pages/        portada, juego y panel
├── scripts/      lógica de cada página
├── game/         motor del tablero, ilustraciones y sonido
└── styles/       estilos comunes
worker/           rutas, API, sala en vivo y base de datos
shared/           reglas, catálogo y rompecabezas del día (navegador + servidor)
scripts/          genera las imágenes de vista previa
test/             pruebas de reglas y de punta a punta
```

## 🚀 Inicio rápido

Requiere **Node 22.12 o superior**.

```bash
npm install
echo 'ADMIN_PASSWORD=elige-una-clave' > .dev.vars   # solo para probar en tu equipo
npm run dev                                        # http://localhost:8787
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Compila y levanta el sitio completo en local |
| `npm run build` | Compila el sitio en `dist/` |
| `npm test` | Pruebas de las reglas del juego |
| `python3 test/salas.py`, `social.py`, `buzz.py`, `extras.py` | Pruebas en el navegador de salas, chat, zumbido, rompecabezas del día, álbum, retos y app |
| `python3 test/e2e.py /tmp/capturas` | Juega partidas reales en el navegador (con `npm run dev` abierto y Playwright; usa `ADMIN_PASSWORD=prueba-local`) |
| `python3 scripts/render.py` | Vuelve a generar las imágenes de vista previa |
| `npm run deploy` | Compila y publica en Cloudflare |

## ☁️ Publicar en Cloudflare

1. En el panel de Cloudflare: **Workers & Pages → Create → Import a repository** y elige este repositorio.
2. **Build command:** `npm run build` · **Deploy command:** `npx wrangler deploy`
3. En el Worker: **Settings → Variables and Secrets**, agrega el secreto `ADMIN_PASSWORD`.
4. Opcional: **Settings → Domains & Routes** para usar tu dominio.

> Para otra cuenta, crea tu base D1 y tu bucket R2 y cambia sus datos en `wrangler.jsonc`. Sin `ADMIN_PASSWORD` el juego funciona igual, pero el panel queda cerrado.

## 🔒 Seguridad

- La clave del panel vive como secreto de Cloudflare, nunca en el código.
- Sesión en cookie `HttpOnly`, `Secure` y `SameSite=Strict`; máximo 8 intentos cada 15 minutos.
- Las escrituras de la API solo se aceptan desde el mismo sitio.
- Las fotos subidas se validan (JPEG y tamaño máximo) antes de guardarse en R2.
- El inicio de cada partida lo firma el servidor y se rechazan los tiempos imposibles. Aun así, el juego corre en el navegador: alguien con conocimientos técnicos podría hacer trampa, por eso el panel permite borrar tiempos.

---

<div align="center">

**Puzzlaria** · Hecho en Chile 🇨🇱 · Ilustraciones originales

</div>

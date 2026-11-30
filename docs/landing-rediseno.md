# Contrato: rediseño de la landing (venta de carbón)

Fecha: 29/11/2026 · Estado: aprobado por Eddy (dependencias gsap y lenis incluidas).
Alcance: solo la ruta pública `/landing` (`src/app/features/landing/`). El panel `/admin` no cambia.

## 1. Objetivo
Una landing de una sola página que muestra los productos y explica cómo pedir. **No hay carrito.** Todos los pedidos
salen por WhatsApp con un mensaje ya redactado. Tiene que ser ligera, mobile-first y con una dirección de arte propia,
lejos de la estética genérica de las páginas hechas con IA.

## 2. Dirección de arte
- **Ambiente:** oscuro y editorial: negro carbón y gris ceniza, con acentos rojo brasa y ámbar. Lleva líneas finas
  (hairlines) y numerales grandes, y la retícula es asimétrica. Un grano sutil, hecho con un SVG de ruido en data URI
  de menos de 1 KB, da la textura. Las esquinas son rectas (radio de 0 a 2 px).
- **Prohibido:** degradados morados o azules, glassmorphism, tarjetas con sombras difusas y esquinas muy redondeadas,
  emojis, iconos decorativos de relleno y textos de marketing vacíos.
- **Tokens:** van como propiedades CSS en la raíz `.landing` y solo existen dentro de la landing, nunca en `:root`.
  ```
  --l-carbon: #0d0c0b;   --l-carbon-2: #161412;  --l-carbon-3: #201d1a;
  --l-ceniza: #8a8580;   --l-ceniza-claro: #c9c3bb; --l-hueso: #f2ede6;
  --l-brasa: #e2401c;    --l-brasa-viva: #ff5a1f;  --l-ambar: #f2a33a;
  --l-linea: rgb(242 237 230 / 0.12);
  ```
  Las proporciones de contraste mínimas son 4.5:1 para el texto normal y 3:1 para el texto grande.
- **Tipografía:** archivos autoalojados en `src/assets/landing/fonts/` (latin, con `font-display: swap`).
  - Titulares: `Big Shoulders Display` (variable de 100 a 900), en mayúsculas, con interlineado de 0.88 a 0.95.
    El H1 va entre `clamp(2.75rem, 11vw, 9.5rem)`.
  - Texto: `Archivo` (variable de 100 a 900), con 1rem/1.6 en móvil.
  - Etiquetas, precios, pesos y numeración ("01 / 03"): `IBM Plex Mono` 400 y 500.
  - Archivos: `big-shoulders-display-latin-wght-normal.woff2`, `archivo-latin-wght-normal.woff2`,
    `ibm-plex-mono-latin-400-normal.woff2`, `ibm-plex-mono-latin-500-normal.woff2`.

## 3. Contenido: una sola fuente de verdad
Todo el texto, los productos y los datos de contacto van en `src/app/features/landing/landing.content.ts`
(constantes tipadas y exportadas). Eddy editará textos ahí, así que no se repite ningún texto dentro de las plantillas.

```ts
export type Categoria = 'sacos' | 'bolsas';
export interface Producto {
  id: string; nombre: string; peso: string; formato: 'Saco' | 'Saquito' | 'Bolsa';
  categoria: Categoria;
  precio: number | null;   // null = no se publica el precio (se vende en tiendas)
  imagen: string; descripcion: string;
}
```
Productos, en este orden:
| id | nombre | peso | formato | categoría | precio | imagen | descripción |
|---|---|---|---|---|---|---|---|
| `saco-20` | Carbón Selecto | 20 kg | Saco | sacos | 76 | `assets/images/Carbon20.webp` | Para pollerías, anticucherías, restaurantes y eventos. |
| `bolsa-10` | Carbón Parrillero | 10 kg | Bolsa | sacos | 40 | `assets/images/Carbon10.webp` | Para la parrilla del fin de semana y las reuniones familiares. |
| `saco-5` | Carbón | 5 kg | Saquito | sacos | 22 | `assets/images/Carbon5.webp` | Práctico para la parrilla de casa. |
| `fogo-5` | Fogo de Chao Premium | 5 kg | Bolsa | bolsas | null | `assets/landing/productos/fogo-5kg.webp` | Bolsa lista para llevar, con asa. |
| `fogo-3` | Fogo de Chao Premium | 3 kg | Bolsa | bolsas | null | `assets/landing/productos/fogo-3kg.webp` | La medida justa para una parrilla en casa. |
| `fogo-briqueta-4` | Briquetas Fogo de Chao | 4 kg | Bolsa | bolsas | null | `assets/landing/productos/fogo-briqueta-4kg.webp` | Las de mayor duración de nuestro catálogo. |

Reglas del precio:
- Si `precio === null`, el valor **no debe aparecer en ningún sitio del código**: ni en constantes, ni en comentarios,
  ni en atributos.
- Esas tarjetas muestran la etiqueta "Precio en tiendas" y un botón "Consultar precio".
- Los precios visibles se formatean con `formatPrecio(n)`, que devuelve `"S/ 76.00"`.

Contacto:
- WhatsApp: `51927577215`.
- Teléfonos visibles: `927 577 215` y `983 608 979`.
- Redes:
  - Facebook: `https://www.facebook.com/manngodist`
  - Instagram: `https://www.instagram.com/manngocarbon/`
  - YouTube: `https://www.youtube.com/@manngoCharcoal`
- Ciudades: `Abancay` y `Andahuaylas`.

Beneficios para los textos de la rotación 3D. **No se escriben duraciones en horas ni "poco humo".**
1. **Selecto, no al montón.** Los sacos nos llegan con mucho menudo. Los zarandeamos y los oxigenamos para que recibas carbón en trozo.
2. **Seco de verdad.** No vendemos carbón húmedo. El peso que pagas es carbón, no agua.
3. **Brasa pareja.** Prende parejo y mantiene una buena brasa para cocinar tranquilo.
4. **Madera dura.** Carbón de madera dura, seleccionado para la parrilla. Esta línea lleva el comentario `// TODO(Eddy): confirmar texto del tipo de madera`.

"Cómo pedir": los 3 pasos y los acordeones (textos exactos):
- Pasos:
  - 01 **Elige.** "Escoge tu carbón y la cantidad en el catálogo."
  - 02 **Escríbenos.** "Toca «Pedir por WhatsApp»: el mensaje sale listo con tu pedido, tu ciudad y el tipo de entrega."
  - 03 **Recoge o recibe.** "Recoge en nuestro almacén o coordinamos un delivery."
- Acordeones (`<details name="pedido">`, solo puede haber uno abierto a la vez):
  - "¿Dónde atienden?": "Atendemos en todo Abancay y Andahuaylas. Tenemos almacenes en Tamburco (Abancay) y en Andahuaylas; te enviamos la ubicación exacta por WhatsApp."
  - "¿En qué horario?": "Atendemos principalmente por las mañanas y por las tardes desde las 6:00 p. m. Escríbenos y te confirmamos."
  - "¿Cómo funciona el delivery?": "El delivery lo hace un motorizado independiente y se le paga directamente a él. Como referencia, un pedido pequeño (1 saco de 20 kg o 2 bolsas de 10 kg) cuesta alrededor de S/ 5 a S/ 6, y desde 10 sacos, entre S/ 2.50 y S/ 3 por saco. El precio final depende de la distancia y de si hay que subir pisos. Si prefieres, recoge tu pedido en el almacén sin costo."
  - "¿Cómo pago?": "Efectivo, transferencia, Yape o Plin."
  - "¿Tienes una tienda o negocio?": "Vendemos por mayor a tiendas, pollerías y restaurantes. Escríbenos y te damos precio por volumen." Debajo va un enlace de WhatsApp con el mensaje mayorista.

## 4. Funciones puras (en `src/app/features/landing/utils/`, sin Angular ni DOM)
`whatsapp.ts`
- `buildWhatsappUrl(phone: string, message?: string): string`
  - Devuelve `https://wa.me/<solo dígitos de phone>`.
  - Si `message` tiene texto, añade `?text=` + `encodeURIComponent(message)`.
  - Si `message` es una cadena vacía o `undefined`, la URL va sin `?text`.
- `clampCantidad(n: number): number`: un entero entre 1 y 99. Primero aplica `Math.floor`. `NaN`, `Infinity` o un valor menor que 1 dan 1, y un valor mayor que 99 da 99.
- `buildOrderMessage(input: { items: { nombre: string; peso: string; cantidad: number }[]; ciudad?: 'Abancay' | 'Andahuaylas' | null; entrega?: 'recojo' | 'delivery' | null }): string`
  - Las líneas se unen con `\n`.
  - Primera línea: `Hola Manngo, quiero hacer un pedido:`
  - Una línea por cada item: `- <cantidad> x <nombre> <peso>`, con la cantidad pasada por `clampCantidad`.
  - Si `ciudad` tiene valor, añade `Ciudad: <ciudad>`.
  - Si `entrega` tiene valor, añade `Entrega: Recojo en almacén` o `Entrega: Delivery`.
  - Con `items` vacío, el mensaje es solo la primera línea más las de ciudad y entrega.
- `buildPriceInquiryMessage(nombre: string, peso: string): string` → `Hola Manngo, quiero consultar el precio de <nombre> <peso>.`
- `MENSAJE_GENERAL = 'Hola Manngo, quiero hacer un pedido de carbón.'`
- `MENSAJE_MAYORISTA = 'Hola Manngo, tengo una tienda/negocio y quiero precios por mayor.'`
- `formatPrecio(n: number): string` → `S/ ` + `n.toFixed(2)` (por ejemplo, `S/ 76.00`).

`frames.ts`
- `frameIndexForProgress(progress: number, frameCount: number): number`
  - Si `frameCount <= 0`, devuelve 0.
  - `progress` se limita a [0, 1], y `NaN` cuenta como 0.
  - Devuelve `Math.round(progress * (frameCount - 1))`.
- `framePath(baseDir: string, index: number): string`
  - Devuelve `<baseDir sin barra final>/frame-<index+1 con 3 dígitos>.webp`.
  - Ejemplos: `framePath('assets/x/', 0)` → `assets/x/frame-001.webp`; con `index` 95 → `frame-096.webp`.
- `calloutIndexForProgress(progress: number, count: number): number`
  - Si `count <= 0`, devuelve -1.
  - Si no, devuelve `Math.min(count - 1, Math.floor(clamp01(progress) * count))`.

## 5. Estructura y comportamiento
La landing ocupa una sola página, `pages/home.page.ts`, con este orden: header, hero, rotación, catálogo, cómo pedir,
footer y barra móvil. Todos los componentes son standalone, usan `OnPush`, `input()`/`output()`, `inject()`, signals
y el control de flujo nativo. Cada archivo SCSS de componente debe pesar menos de 12 KB.

**Movimiento (`services/landing-motion.service.ts`, con `providedIn: 'root'`)**
- `reducedMotion`: una signal basada en `matchMedia('(prefers-reduced-motion: reduce)')` que se actualiza cuando cambia.
- `init()`:
  - Si `reducedMotion` está activo, no hace nada.
  - Si no, carga con `import()` dinámico `gsap`, `gsap/ScrollTrigger` y `lenis`, que no deben entrar en el chunk inicial.
  - Registra ScrollTrigger y crea Lenis (`autoRaf: false`).
  - Conecta así: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))` y `gsap.ticker.lagSmoothing(0)`.
- `scrollTo(target)`: usa Lenis si existe; si no, `element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })`.
- `destroy()`: mata todos los ScrollTriggers, destruye Lenis y quita el ticker. Lo llama `HomePage` al destruirse, para que `/admin` quede sin Lenis.
- Se borra `services/smooth-scroll.service.ts`.

**Header**
- Barra fija y fina con el logo (`assets/images/manngo-logo-3.svg`) y los enlaces "Productos" y "Cómo pedir" (con `scrollTo`).
- Lleva un enlace discreto "Ingresar" a `/admin` y un botón "Pedir".
- Sin menú hamburguesa: en móvil se ven el logo y el botón "Pedir".
- El fondo pasa de transparente a carbón con una animación ligada al scroll (`animation-timeline: scroll()`), dentro de `@supports`.
- Una barra de progreso de 2 px en color brasa usa la misma técnica.

**Hero (100dvh)**
- Capas, de atrás hacia delante:
  1. Un `<video muted loop playsinline preload="none" poster="assets/landing/hero/hero-poster.webp">` con `<source>` WebM y MP4 (`assets/landing/hero/hero.webm` y `hero.mp4`). Va oscurecido (brillo de alrededor de 0.45) y desaturado.
  2. Un velo con degradado carbón.
  3. Un `<canvas>` generativo, "la brasa viva": una cama de brasas en la parte inferior, chispas que suben con parpadeo y un pulso de "soplido" cada unos 2.4 s, como cuando se aviva el carbón con un inflaglobos. En cada pulso sube el resplandor ámbar y sale una ráfaga de chispas empujadas en diagonal.
  4. El texto.
- El canvas:
  - Usa como máximo 110 partículas en escritorio y 45 en móvil, y limita el DPR a 2.
  - Se pausa cuando el hero no es visible (IntersectionObserver) y cuando `document.hidden`.
  - Con movimiento reducido no se anima: dibuja un solo frame estático.
- El video solo se reproduce (`play()`) si el hero es visible, no hay movimiento reducido y no hay `navigator.connection?.saveData`. En los demás casos se queda el poster.
- Textos:
  - Etiqueta mono: "CARBÓN SELECTO · ABANCAY · ANDAHUAYLAS".
  - H1: **"Ya estás en el lugar correcto para pedir tu carbón."**
  - CTA principal: "Pedir por WhatsApp", que abre `buildWhatsappUrl(WHATSAPP, MENSAJE_GENERAL)`.
  - CTA secundario: "Ver productos", con `scrollTo('#productos')`.
- Comentario de placeholder en la plantilla: `<!-- VIDEO HERO: reemplazar assets/landing/hero/hero.{webm,mp4} y hero-poster.webp; regenerar con scripts/preparar-medios-landing.sh -->`

**Rotación 3D (`#rotacion`, scrollytelling)**
- Es un `<canvas>` que dibuja frames WebP en función del scroll. No se usa `<video>.currentTime`.
- Frames: escritorio en `assets/landing/rotacion/desktop/` (1280×720) y móvil en `assets/landing/rotacion/mobile/` (480×640), para anchos menores de 768 px.
- Hay 96 frames en cada carpeta, en una constante `ROTACION_FRAMES = 96`.
- Comentario de placeholder: `<!-- FRAMES ROTACIÓN 3D: carpetas assets/landing/rotacion/{desktop,mobile}/frame-001.webp…; regenerar con scripts/preparar-medios-landing.sh y actualizar ROTACION_FRAMES -->`
- La carga de frames empieza cuando la sección está a una pantalla de distancia (IntersectionObserver con `rootMargin: '100% 0px'`) y se hace con `new Image()` + `decode()`. Mientras un frame no ha cargado, se dibuja el último disponible.
- El dibujo:
  - En escritorio imita `object-fit: cover` (centrado). En móvil (< 768 px) imita `object-fit: contain` con el saco
    en el tercio superior (`dy = max(0, alto/3 − altoDibujado/2)`) sobre fondo `#0d0c0b`, para que el saco no se recorte
    ni quede bajo las callouts. (Decisión tomada tras revisarlo en el navegador.)
  - Ocurre en `requestAnimationFrame` y solo cuando cambia el índice.
  - Al redimensionar, se recalcula el tamaño del canvas con el DPR limitado a 2.
- La animación usa ScrollTrigger con `pin: true` y `scrub: true`, `start: 'top top'` y `end: '+=300%'`. En `onUpdate`, el índice sale de `frameIndexForProgress(self.progress, ROTACION_FRAMES)`.
- Las 4 callouts de beneficios aparecen una a una según `calloutIndexForProgress`.
  - Llevan el número en mono ("01"), el titular en display y el texto.
  - La activa recibe `.is-active`; las demás tienen opacidad 0 y se desplazan.
  - En escritorio alternan izquierda y derecha; en móvil van abajo, sobre un velo.
- Con movimiento reducido, o si `init()` no cargó GSAP:
  - No se fija la sección.
  - Se muestra `frame-001` como `<img loading="lazy">`.
  - Las 4 callouts se ven como una lista.

**Catálogo (`#productos`)**
- Encabezado editorial ("El catálogo") con el número de productos en mono.
- Filtros: botones "Todos", "Sacos" y "Bolsas y briquetas" (`aria-pressed`).
  - El cambio de filtro se envuelve en `document.startViewTransition` si existe y no hay movimiento reducido; si no, se aplica directo.
  - Cada tarjeta lleva `view-transition-name: card-<id>`.
- Preferencias del pedido, en controles segmentados que se guardan en signals de `services/order-prefs.service.ts`: Ciudad (Abancay o Andahuaylas, sin valor por defecto, es decir `null`) y Entrega (Recojo en almacén o Delivery, también `null`).
  - Cambiarlas también usa la View Transition.
- La rejilla va dentro de `@defer (on viewport)`, con un placeholder de altura mínima para que no haya saltos de maquetación.
  - Las tarjetas entran con `@starting-style` (opacidad y desplazamiento) y con `transition-delay: calc(var(--i) * 60ms)`.
  - Las tarjetas nuevas que aparecen al filtrar también usan `@starting-style`.
- Tarjeta (`data-testid="product-card"`):
  - Imagen con `NgOptimizedImage` y `loading="lazy"`, en un marco oscuro con proporción de 4:5.
  - Formato y peso en mono, nombre en display y descripción.
  - Precio (`data-testid="product-price"`): `formatPrecio(precio)`, o "Precio en tiendas" si es `null`.
  - Selector de cantidad con −/+ (de 1 a 99, `clampCantidad`, con `aria-label`), solo si tiene precio.
  - Enlace (`data-testid="order-link"`, `target="_blank"`, `rel="noopener"`):
    - Con precio: "Pedir por WhatsApp", con `buildOrderMessage({ items: [{ nombre, peso, cantidad }], ciudad, entrega })`.
    - Sin precio: "Consultar precio", con `buildPriceInquiryMessage`.
  - Hover y foco: la imagen sube 4 px, la línea inferior se tiñe de brasa y aparece un brillo ámbar suave (solo transform, opacity y color).
- Bajo la rejilla va una franja mayorista: "¿Tienes una tienda o negocio? Precios por mayor", con un enlace de WhatsApp con `MENSAJE_MAYORISTA`.

**Cómo pedir (`#como-pedir`)**
- Los 3 pasos en columnas: en móvil se apilan, con numerales grandes en el color ámbar.
- Los acordeones `<details name="pedido">` se animan con CSS:
  ```css
  .landing { interpolate-size: allow-keywords; }
  details::details-content { block-size: 0; overflow: clip; transition: block-size .35s ease, content-visibility .35s allow-discrete; }
  details[open]::details-content { block-size: auto; }
  ```
  - Con movimiento reducido no hay transición. En los navegadores sin soporte se abren al instante.
- CTA final grande: "Hacer mi pedido", que abre `buildWhatsappUrl(WHATSAPP, buildOrderMessage({ items: [], ciudad, entrega }))`.

**Footer**
- Logo, eslogan "Potencia que transforma, sabor que perdura.", teléfonos, redes (FontAwesome ya registrado),
  enlaces "Privacidad" y "Términos" y © con el año actual.
- Sin marquesina.
- "Privacidad" y "Términos" se abren en un `<dialog>` nativo (`components/legal-dialog/`) con `showModal()`.
  - Entrada y salida con `@starting-style` y `transition: opacity, transform, display allow-discrete, overlay allow-discrete`.
  - El backdrop también se anima.
  - Se cierra con Esc, con el botón ✕ y al hacer clic en el backdrop.
  - El texto se conserva del de los modales actuales, sin la fecha dinámica.

**Barra de pedido móvil**
- Solo se muestra por debajo de 768 px: un botón fijo abajo, de ancho completo, "Pedir por WhatsApp" (mensaje general).
- Respeta `env(safe-area-inset-bottom)`.
- Se oculta (con una clase) mientras el CTA de "Cómo pedir" es visible.
- El botón flotante actual de WhatsApp desaparece.

**Efectos ligeros con CSS scroll-driven** (dentro de `@supports (animation-timeline: view())` y sin movimiento reducido): los titulares de sección aparecen con `animation-timeline: view()` y `animation-range: entry 0% cover 30%`.

## 6. Accesibilidad, SEO y rendimiento
- `src/index.html`:
  - `lang="es-PE"`.
  - `<title>`: Manngo J&K · Carbón vegetal en Abancay y Andahuaylas.
  - `meta description`, `theme-color #0d0c0b`.
  - Open Graph: `og:title`, `og:description`, `og:image` = `assets/landing/hero/hero-poster.webp` y `og:locale es_PE`.
  - JSON-LD `LocalBusiness`: nombre, teléfonos, `areaServed` Abancay y Andahuaylas, y redes en `sameAs`. **Sin dirección exacta.**
- Un solo H1. Contraste AA. Foco visible (anillo ámbar). Los objetivos táctiles miden al menos 44 px. El texto alternativo de las imágenes es `nombre + peso`.
- Con `prefers-reduced-motion`: sin Lenis, sin pin, sin canvas animado, sin transiciones y sin View Transitions.
- Sin `console.log`. Sin bibliotecas nuevas aparte de gsap y lenis.

## 7. Lo que se borra
Componentes `benefits`, `recipes-preview`, `testimonials`, `cta-banner`, `products-preview` y `whatsapp-button`. Modales
`faq-modal` y `our-story-modal`. `privacy-policy-modal` y `terms-conditions-modal` se sustituyen por `legal-dialog`.
También se borran `services/smooth-scroll.service.ts` y los archivos `.spec.ts` que dependan de lo borrado.

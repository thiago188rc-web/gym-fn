# Fuerza Natural · Sistema de Recuperación y Retención

> Documento de diseño — v1. Definido **antes** de programar.
> Marca base: *Fuerza Natural* — "La máquina sos vos". Honesta, directa, sin ruido.

---

## 0. El concepto en una frase

**No es un panel. Es un asistente que ya hizo el trabajo por vos.**

El dueño no busca, no filtra, no piensa. Abre el sistema y la pantalla ya le dice:
*"Hoy contactá a estas 3 personas, registrá estos 2 pagos, y mirá estas cuotas."*
Todo lo demás es silencio.

La métrica de éxito del diseño no es "se ve lindo". Es:
**el dueño resuelve el día en menos de 2 minutos sin tomar una sola decisión de navegación.**

---

## 1. Principios de diseño (las reglas que no se rompen)

1. **Una acción primaria por pantalla.** Si hay dos cosas compitiendo por la atención, una está de más.
2. **El verde es sagrado.** Solo aparece en lo que importa: la acción, el dato vivo, el éxito. Si todo es verde, nada lo es. Apunto a que **<10% de los píxeles** lleven color.
3. **El sistema decide, el usuario confirma.** Nunca una pantalla en blanco esperando input. Siempre una sugerencia ya armada.
4. **Aire antes que densidad.** Prefiero que entren menos cosas y respiren, a meter todo.
5. **Cada número lleva a una acción.** Nada de "tenés 8 cuotas vencidas" sin un botón al lado que diga qué hacer.
6. **Texto humano.** "Hace 7 días que no viene", no "Last activity: 7d". Hablamos como Fuerza Natural habla.

---

## 2. Sistema de color (tokens)

### Fondo (de atrás hacia adelante)
| Token | Hex | Uso |
|---|---|---|
| `bg/base` | `#0B0F14` | Fondo de la app |
| `bg/surface` | `#151A22` | Sidebar, header, zonas |
| `bg/card` | `#1B212A` | Tarjetas |
| `bg/card-hover` | `#212834` | Card en hover |
| `border/subtle` | `#222A35` | Divisores casi invisibles |
| `border/default` | `#2B333F` | Bordes de cards/inputs |

### Texto
| Token | Hex | Uso |
|---|---|---|
| `text/primary` | `#FFFFFF` | Títulos, datos clave |
| `text/secondary` | `#9CA3AF` | Descripciones, labels |
| `text/tertiary` | `#5B6471` | Metadata, timestamps |

### Verde (la única estrella)
| Token | Hex | Uso |
|---|---|---|
| `accent` | `#32FF7E` | Acción principal, dato vivo |
| `accent/glow` | `#4CFF92` | Sombra/halo de elementos activos |
| `accent/hover` | `#5DFFA0` | Hover sobre accent |
| `success` | `#22C55E` | Pago registrado, recuperado |

> Regla de glow: el verde no se "pega" plano. Lleva un halo suave
> `box-shadow: 0 0 24px -4px rgba(50,255,126,.35)` solo en el botón/acción primaria.

### Estados semánticos (apagados, nunca chillones)
| Token | Hex | Uso |
|---|---|---|
| `danger` | `#FF5C5C` | Cuota vencida, riesgo alto |
| `warning` | `#F5B544` | Por vencer, atención |
| `info` | `#5B8DEF` | Neutro informativo (raro) |

Los estados se usan **tenues**: el color al 12% de opacidad como fondo del badge, el color pleno solo en el texto/punto. Nunca un rojo sólido gritando.

---

## 3. Tipografía

- **Familia:** `Inter` (o `Geist`) — limpia, neutra, premium. Variable font.
- **Números:** `tabular-nums` siempre, para que las columnas de pesos/días aliñen.
- **Escala** (desktop):

| Rol | Tamaño / Peso / Tracking |
|---|---|
| Display (número hero del dashboard) | 40px / 600 / -0.02em |
| Título de pantalla | 28px / 600 / -0.02em |
| Título de card | 16px / 600 / -0.01em |
| Cuerpo | 14px / 450 |
| Label / secundario | 13px / 450 |
| Micro (timestamps, eyebrow) | 11px / 600 / **0.08em uppercase** |

Los "eyebrow" (PARA CONTACTAR, PAGOS PENDIENTES) van en micro mayúscula con tracking ancho, en `text/secondary`. Eso ya da el aire de Linear/Stripe.

---

## 4. Espaciado, radios y profundidad

- **Grilla base: 4px.** Todo es múltiplo (8, 12, 16, 24, 32, 48).
- **Padding de card:** 24px. Respiran.
- **Gap entre cards:** 20–24px.
- **Radios:**
  - Cards: `16px`
  - Botones/inputs: `12px`
  - Badges/pills: `999px` (full)
  - Avatares/iconos cuadrados: `12px`
- **Sombras:** sutiles, nunca duras.
  - Card: `0 1px 0 0 rgba(255,255,255,.03) inset, 0 8px 24px -12px rgba(0,0,0,.6)`
  - Hover: eleva 1px (`translateY(-1px)`) + sombra un poco más amplia.
- **Bordes:** 1px `border/default`. En hover, el borde toma un 20% de verde, no más.

---

## 5. Componentes del Design System

### 5.1 Sidebar
- Ancho 248px, fondo `bg/surface`, sin borde visible (solo cambio de tono).
- Arriba: **logo Fuerza Natural** (isotipo verde + wordmark blanco).
- Ítems con icono (lucide, stroke 1.5) + label. Estado activo:
  - barra vertical de 3px verde a la izquierda,
  - fondo `bg/card` redondeado,
  - icono y texto en blanco; el resto en `text/secondary`.
- Abajo: card de cuenta (avatar, "Fuerza Natural", "Administrador", chevron).
- Hover de ítem: fade de fondo en 120ms.

### 5.2 Header
- Sin caja, flota sobre el fondo.
- Izquierda: **Título** + subtítulo de una línea ("Resumen general de tu gimnasio").
- Derecha: campana de notificaciones (con punto verde si hay) + selector de fecha tipo pill (`📅 Martes 24 de Junio ⌄`).
- Mucho espacio vertical arriba (48px de respiro).

### 5.3 Card
- Base de todo. Fondo `bg/card`, radio 16, padding 24, borde sutil.
- Anatomía: eyebrow (micro mayúscula) → dato/título → contenido → acción/link.
- Variante "stat" (las 4 de arriba): eyebrow + número hero + label + icono en círculo + link "Ver → ".
- El icono va en un círculo de 44px con fondo `accent` al 10% y el glifo en verde.

### 5.4 Botones
| Variante | Estilo |
|---|---|
| **Primario** | Fondo `accent`, texto `#0B0F14`, peso 600, glow suave. Hover → `accent/hover` + scale 1.02. |
| **Secundario** | Fondo `bg/card`, borde `border/default`, texto blanco. Hover → borde verde 20%. |
| **Ghost** | Sin fondo, texto secundario. Hover → fondo `bg/card-hover`. |
| **Icono** (WhatsApp) | Círculo, fondo verde 12%, glifo verde. Hover → fondo verde 20% + scale. |

Botón presionado: `scale 0.97`. Siempre con `transition` de 120–160ms.

### 5.5 Inputs / Buscador
- Fondo `bg/base` (más oscuro que la card, "hundido"), borde `border/default`, radio 12, altura 44px.
- Placeholder en `text/tertiary`.
- **Focus:** borde verde + halo `0 0 0 3px rgba(50,255,126,.12)`. Nada de azul del browser.
- Buscador con icono lupa a la izquierda y atajo `⌘K` a la derecha (estilo Raycast).

### 5.6 Dropdown / Selector
- Panel `bg/card` con borde, sombra media, radio 12.
- Ítems con hover `bg/card-hover`; seleccionado lleva check verde.
- Entra con fade + slide-down 6px en 140ms.

### 5.7 Tabla (Seguimiento / Pagos)
- **No es una tabla clásica con líneas.** Son **filas-tarjeta** separadas por aire, no por bordes.
- Cada fila: avatar (o inicial en círculo si no hay foto) · nombre + sub-dato · spacer · métrica a la derecha (días) · estado (badge) · acción (WhatsApp/registrar).
- Hover de fila: fondo `bg/card-hover` + el botón de acción aparece/realza.
- Densidad cómoda: 64px de alto por fila.

### 5.8 Badges / Estado
- Pill redondeada, fondo del color semántico al 12%, texto del color pleno, punto de 6px a la izquierda.
- Ejemplos:
  - `● En riesgo` (danger tenue)
  - `● Al día` (success tenue)
  - `● Por vencer` (warning tenue)
  - `● Contactado` (info/neutro)

### 5.9 Modal
- Overlay `rgba(0,0,0,.6)` + blur 8px detrás.
- Panel centrado `bg/card`, radio 20, padding 28, ancho ~480px.
- Entra: fade overlay + panel `scale 0.96 → 1` y `y: 8 → 0` en 180ms (spring suave).
- Header con título + X ghost. Footer con acción primaria a la derecha.

### 5.10 Timeline (actividad / historial del alumno)
- Línea vertical sutil a la izquierda, nodos circulares.
- Nodo verde = evento positivo (pago, volvió). Gris = neutro (nota, mensaje enviado).
- Cada item: icono en nodo + texto humano + timestamp en micro.

### 5.11 Indicadores
- **Días sin venir:** número grande tabular + "días" chico debajo, alineado a la derecha. El color escala con el riesgo (blanco → warning → danger) de forma sutil.
- **Punto de estado** animado (pulso lento) solo en "riesgo alto".

---

## 6. Animaciones (Framer Motion)

Filosofía: **rápidas, suaves, casi imperceptibles.** Si la notás demasiado, está mal.

| Interacción | Animación | Duración |
|---|---|---|
| Entrada de pantalla | fade + y: 8→0, **stagger** de cards (40ms entre cada una) | 240ms |
| Hover de card/fila | bg + translateY(-1px) | 140ms |
| Botón primario hover | scale 1.02 + glow intensifica | 140ms |
| Botón press | scale 0.97 | 100ms |
| Modal / dropdown | scale + fade | 180ms |
| Registrar pago (éxito) | check verde que se dibuja + card hace un "tick" sutil | 400ms |
| Número del dashboard al cargar | count-up de 0 al valor | 600ms |
| Tarea completada | fila se desliza y hace fade out al resolverse | 220ms |

Curva por defecto: `cubic-bezier(0.22, 1, 0.36, 1)` (easeOutExpo suave). Springs solo en modales.
**Respetar `prefers-reduced-motion`:** todo cae a fade simple.

---

## 7. Las 5 pantallas

### 7.1 Dashboard — "El día resuelto de un vistazo"
Layout (basado en tu referencia, refinado):
- **Fila de 4 stat-cards:** Para contactar · Pagos pendientes · Cuotas vencidas · Recuperados (este mes). Cada una con número hero, icono en círculo verde, y link de acción.
- **Dos columnas grandes:**
  - **Tareas de hoy** (izquierda): lista de filas-tarea con avatar, "Contactar a X / Registrar pago de Y", sub-texto humano ("Hace 7 días que no viene"), y botón de acción directo (WhatsApp / $ / alerta). Barra verde a la izquierda de cada tarea pendiente.
  - **Alumnos en riesgo** (derecha): ranking por días sin venir, con última visita, días grandes a la derecha y WhatsApp directo.
- **Fila inferior:**
  - **Actividad reciente** (timeline corto: "Pago registrado – Juan Pérez · $42.000 · hace 2h").
  - **Acciones rápidas:** 3 botones-card (Nuevo mensaje · Registrar pago · Nuevo alumno).
- *Diferencia vs tu referencia:* sin fotos de usuario → uso **avatar con inicial** en círculo con un tinte de color por alumno (determinístico por nombre). Se ve premium y consistente.

### 7.2 Seguimiento — "La mejor pantalla del sistema"
- Es una **lista de tareas humanas**, no una tabla de datos.
- Arriba: buscador `⌘K` + filtros como pills (Todos · En riesgo · Contactados · Al día). El filtro activo va con borde verde.
- Cada alumno = fila-tarea expandible:
  - colapsada: avatar · nombre · "Hace X días que no viene" · badge estado · WhatsApp.
  - **expandida (click):** se abre un panel suave con notas, último contacto, próximo seguimiento (fecha) y un campo de nota rápida. Animación de altura + fade.
- Orden por defecto: **prioridad de contacto** (más días + sin contactar primero). El sistema ya ordenó por vos.

### 7.3 Registro de pagos — "Menos de 3 segundos"
- El sistema ya sabe a quién le toca pagar. Pantalla = lista de **pagos sugeridos** ("Juan Pérez · cuota junio · $42.000").
- Registrar = **un solo tap** en la fila → se abre un mini-confirm inline (monto pre-cargado, método: Efectivo/Transferencia como toggle) → Enter/click → check verde, la fila se va a "registrado" con animación.
- Botón flotante "Registrar pago manual" para los casos fuera de lista, con form mínimo (alumno con autocomplete, monto, método). Tres campos, nada más.
- Cero navegación, cero pantallas intermedias. Todo inline.

### 7.4 Bajas — "Dos toques y listo"
- Buscás/elegís alumno → modal "Dar de baja a {nombre}".
- **Motivo como lista de opciones tappables** (Económico · Mudanza · Lesión · Falta de tiempo · Otro). Una se selecciona en verde.
- Campo de nota opcional. Botón "Confirmar baja". Fin.
- Tono cuidado: confirmación clara, sin drama, con opción de "registrar intención de recuperación" más adelante.

### 7.5 Configuración — "Lo justo"
- Secciones simples en cards: Datos del gimnasio · Plantillas de WhatsApp (el mensaje pre-armado que se manda) · Montos de cuota · Cuenta.
- Las plantillas de WhatsApp son clave: el dueño edita una vez el texto y el sistema lo usa en cada contacto. Variables `{nombre}`, `{dias}`.

---

## 8. Responsive

- **Desktop (>1280):** layout completo, sidebar fija, 4 columnas de stats.
- **Notebook (1024–1280):** mismo layout, paddings un punto menores, stats 4 col que pueden caer a 2×2.
- **Tablet (768–1024):** sidebar colapsa a iconos (o drawer), stats 2×2, las dos columnas grandes pasan a apiladas.
- Todo con `clamp()` en tipografía y grid fluido. Nada se rompe, solo se reorganiza con calma.

---

## 9. Detalles que separan "premium" de "plantilla"

- **Glow del verde** solo en la acción primaria — da identidad inmediata.
- **Avatares con inicial + color determinístico** (sin fotos) — consistente y elegante.
- **Texto humano en español rioplatense** — "Hace 10 días que no viene", "Transferencia recibida".
- **Vacíos cuidados:** cuando no hay tareas → ilustración mínima + "Estás al día. No hay nada pendiente hoy." en vez de tabla vacía.
- **Count-up y stagger** al entrar — sensación de sistema vivo.
- **⌘K como buscador global** — atajo de productividad estilo Raycast/Linear.
- **Sin bordes de tabla** — el aire separa, no las líneas.

---

## 10. Stack propuesto para la fase de desarrollo

- **React + Vite** (o Next.js si querés routing/SSR) + **TypeScript**.
- **Tailwind CSS** con los tokens de arriba mapeados a variables CSS (no clases genéricas sueltas — un theme propio).
- **Framer Motion** para todo el movimiento.
- **lucide-react** para iconos (stroke 1.5).
- Componentes **propios** sobre primitivas headless (Radix) para dropdown/modal — accesibles pero 100% custom en estilo. **Nada de plantilla de admin.**

---

*Primero el diseño. Cuando lo apruebes, programo pantalla por pantalla, empezando por el Design System (tokens + componentes) y después el Dashboard.*

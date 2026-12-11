# Review Triage Log

How each code-review finding was decided, so a settled point is never
argued twice. The `review-loop` skill appends one section per round.
Append-only.

## Shape of a section

```markdown
## Review — `<branch>` / <YYYY-MM-DD> / round N of the review loop on <plan> Phase N, diff `<base sha>...<head sha>`

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
```

---

## Review — `docs/dias-esperando` / 2026-12-10 / round 1 of the review loop on dias-esperando Phase 1, diff `2a4ca46...12ab746`

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|
| 2026-12-10 | Must-fix · Spec 4: AC-3 «pedido sin horas empieza en 0 h» se rompía con el reloj del navegador atrasado (`nuevo-pedido.tsx:36` → `construir(b, useAhora())`; el servidor solo corregía fechas futuras, `acciones.ts:101-103`) | `FilasNuevas.horasEsperando` lleva las horas del campo; `crearPedido` guarda `fechaDeEntrada(horas, Date.now())` (`src/lib/tiempo.ts`) y no usa la fecha del navegador (queda solo para la vista previa). Pruebas: `tiempo.test.ts` (servidor usa su reloj; horas inválidas → ahora), `nuevo-pedido.test.ts` (las horas viajan como número) | 3b2cb09 |
| 2026-12-10 | Must-fix · Standards 2.1: horas `10000000000` → `entroHace` lanzaba RangeError en el render de «Agregar pedido» | `entroHace` devuelve `null` si la fecha no cabe; `construir` marca el campo «Escribe un número de horas más pequeño.». Pruebas en `tiempo.test.ts` y `nuevo-pedido.test.ts` | 3b2cb09 |
| 2026-12-10 | Should-fix · Standards 1 y 3: `AGENTS.md` citaba `acciones.ts:54` (y `:39`) | Ahora `:56` y `:40` | 3b2cb09 |
| 2026-12-10 | Should-fix · Standards 3: `context/architecture.md:44` decía `obtenerTablas()` | Dice `obtenerLectura()` y qué devuelve; la línea de «Agregar pedido» describe que el servidor pone la fecha | 3b2cb09 |
| 2026-12-10 | Should-fix · Standards 2.2 / 3: README «sin ella el tablero no carga» era falso | Dice que carga pero las horas salen mal y no se pueden agregar pedidos | 3b2cb09 |
| 2026-12-10 | Should-fix · Standards 3 / Spec: `AGENTS.md:9` solo citaba la 001; «Ready for /drive» pedía solo la 001 | Cita la 002 y el orden en las dos líneas | 3b2cb09 |
| 2026-12-10 | Should-fix · Standards 3 / Spec: README y `AGENTS.md` decían Node 20+, `npm test` necesita 22.18+ (D-005) | README y `AGENTS.md` lo dicen | 3b2cb09 |

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|
| 2026-12-10 | Standards 2.2: con el código antes de la migración salen «NaN h» y se pierden marcas; poner guardia «pendiente» | Acceptable-as-is: decisión 8 y «Merge» del plan: el merge solo ocurre después de que el dueño corre la 002, y la fila `default now()` + `not null` garantiza `entro_el` en toda fila después. La guardia sería código para un estado que el plan no deja publicar. El README ya dice la consecuencia real |
| 2026-12-10 | Standards 2.3: posible diferencia de hidratación en `/datos` por ICU (`ver-tablas.tsx:137`) y `aprobaciones.fecha` sin zona horaria (`ver-tablas.tsx:159`, anterior a este diff) | Acceptable-as-is: la línea 137 usa zona fija en servidor y navegador; el riesgo que queda (espacios de «p. m.» entre versiones de ICU) es un aviso recuperable en consola, sin dato equivocado. La 159 es anterior al plan: anotada en Loose ends del tablero |
| 2026-12-10 | Standards 2.4: `crearPedido` aceptaba cualquier fecha pasada (1970) | Ignore: tras el arreglo de Spec 4 el servidor ya no recibe fecha, solo horas; las horas enormes dan error en el formulario y en el servidor caen a «ahora» |
| 2026-12-10 | Standards 3 (juicio): el `<Pendiente>` de `detalle-pedido.tsx:189` «los datos de ejemplo no traen la fecha del pedido» sería engañoso | Ignore: sigue siendo cierto. El plan (Non-Goals) dice que la fecha de entrada a la bandeja no es necesariamente la fecha del pedido, y la fecha comprometida sigue pendiente |
| 2026-12-10 | Spec 2: la migración también hace `set not null` | Ignore: decisión técnica dentro de la decisión 7 (agregar y llenar el campo); no cambia nada que el dueño decidió: no borra ni cambia `horas_esperando` ni otro dato, corre dos veces sin error (AC-7), y con `default now()` el código viejo de `main` sigue insertando sin el campo |
| 2026-12-10 | Spec 2: `useAhora` avanza cada 60 s, AC-3 solo pide al recargar | Ignore: cumple AC-3 y más; técnico (D-006) |
| 2026-12-10 | Spec 2: el servidor ignora fechas futuras y usa su hora | Ignore: reemplazado por el arreglo de Spec 4 (el servidor ya no recibe fecha) |
| 2026-12-10 | Spec 2: la página Datos muestra fecha y hora de entrada en hora de Bogotá | Ignore: los textos fuera de la maqueta los decide Claude (plan, «Decides alone») |

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
| 2026-12-10 | Spec «Also»: Node 22.18+ vs README/AGENTS Node 20 | Mismo hallazgo que Standards 3 (Node); en Implemented arriba |

Round 1 changed behaviour (two Must-fix in `crearPedido`/`construir`): round 2 is due on this round's diff only.

## Review — `docs/dias-esperando` / 2026-12-10 / round 2 of the review loop on dias-esperando Phase 1, diff `12ab746...7358151`

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|
| 2026-12-10 | Should-fix · Standards 2 / Spec 4: horas entre ~5,9e7 y ~2,4e9 (p. ej. `100000000`) pasaban el formulario y el servidor; `entroHace` daba una fecha válida en JavaScript antes del año 1 («-009382-…Z») que Postgres no guarda, y el usuario veía el error de la base en vez del aviso del campo (si el cliente era nuevo, se insertaba y se borraba). También dejaba falsa la fila de round 1 «Standards 2.4» | `entroHace` (`src/lib/tiempo.ts`) devuelve `null` si la fecha cae antes del año 1, así `construir` marca «Escribe un número de horas más pequeño.» y `fechaDeEntrada` cae a «ahora». Con esto la frase de round 1 («las horas enormes dan error en el formulario y en el servidor caen a "ahora"») queda cierta. Pruebas: `tiempo.test.ts` (1e8 → null, borde exacto del año 1; `fechaDeEntrada(1e8)` → ahora), `nuevo-pedido.test.ts` (`100000000` da error en el campo) | d7b10fe |

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|
| 2026-12-10 | Spec 2: `fechaDeEntrada` convierte horas malas (-1, NaN, "30", null, 1e10) en «ahora» en vez de rechazarlas | Ignore: técnico, dentro de «decides alone»; el formulario ya rechaza esas horas antes de enviar, y el servidor solo se protege de un envío que no pasó por el formulario |
| 2026-12-10 | Standards 2 (juicio): `FilasNuevas` lleva `entroEl` y `horasEsperando` a la vez | Ignore: tipo de transporte, documentado en `src/lib/tablas/index.ts`; `entroEl` sirve a la vista previa y el servidor usa solo las horas (round 1, Spec 4) |

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
| 2026-12-10 | Spec 4: mismo rango de horas que Postgres no acepta | Mismo hallazgo que Standards 2; en Implemented arriba |

Round 2 changed behaviour (a Should-fix that touched `entroHace`, que usan el formulario y el servidor): round 3 is due on this round's diff only. No Must-fix in round 2.

## Review — `docs/dias-esperando` / 2026-12-10 / round 3 of the review loop on dias-esperando Phase 1, diff `7358151...2480e46`

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|
| 2026-12-10 | Standards (juicio, baja): el comentario de `entroHace` (`src/lib/tiempo.ts:25-26`) y los nombres de las pruebas dicen que la base «no guarda» fechas antes del año 1; Postgres `timestamptz` sí acepta fechas a. C., lo que falla es el texto que JavaScript escribe para el año ≤ 0 («-009382-…Z») | Acceptable-as-is: solo redacción; el corte (año 1, en UTC) es correcto y lo que el comentario promete en la práctica es cierto: esa fecha, tal como sale de JavaScript, no llega a guardarse. Cambiarlo ahora agregaría un diff sin revisar después de la última ronda permitida. Si se vuelve a tocar `tiempo.ts`, ajustar la frase a «que JavaScript no sabe escribir para la base» |

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|

Round 3: Spec 0 hallazgos; Standards 0 reglas rotas, 0 errores, 0 docs falsos, 1 juicio (Acceptable-as-is). Sin cambios de código en esta ronda. The loop stops here (round 3 of 3, nothing Must-fix or Should-fix left). Rounds 1 and 2 changed code, so the verify report is stale: verify Phase 1 runs again before ship.

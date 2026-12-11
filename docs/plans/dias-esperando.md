# Días esperando Plan

> **Plan status:** ⏸️ Waiting on the owner — Phase 1 ready to ship as PR #3 (2026-12-10): tests 28/28, lint and types clean, review ended (round 3), verify BLOCKED on the real app as the owner accepted (decision 8), AC-7 PASS; the merge waits for the owner to confirm he ran `002_fecha_de_entrada.sql` on the real Supabase project; after the merge, next: build Phase 2. All plans: [index](README.md).

## Overview
En el tablero de crédito, cada solicitud muestra cuántos días lleva esperando. Las que llevan más de 3 días se ven resaltadas, «para que Andrés sepa cuál atender primero» (Fabio Porras, 2026-12-10).

## Current State
- El tiempo de espera se guarda como un número fijo de horas por pedido (`pedidos.horas_esperando`, `supabase/migrations/001_primeras_tablas.sql:34`), contado contra una fecha de corte simulada (BRIEF.md §6). No avanza con el reloj. DATOS.md § «Lo que falta» ya anota que debería ser la fecha de creación.
- La tarjeta del tablero muestra las horas («52 h») en `src/components/tablero/tablero.tsx:429`; el detalle, en `src/components/tablero/detalle-pedido.tsx:64`.
- Ya hay dos marcas de tiempo, salidas del brief: «! Pasó 24 horas» (aviso, naranja) y «!! Pasó 48 horas» (vencido, rojo; solo más de COP 20 M), en `src/lib/reglas.ts:74` y `src/components/tablero/marcas.tsx:39`.
- El orden de la bandeja ya pone primero lo de Andrés y luego lo que más lleva esperando (`src/lib/tablero.ts:151`).
- En los 12 datos de ejemplo el máximo es 52 horas (E-004): hoy ninguna solicitud pasa de 3 días (72 h).
- BRIEF.md: Sandra es la única que usa el prototipo; Andrés «solo aparece como nombre», y su vista está fuera del alcance (§8). El amarillo #FBF6C2 está reservado para la fila que le toca a quien mira; un estado nunca va solo en color.
- La regla de 3 días no está en el brief: la da el dueño en esta entrevista.

## Goals / Non-Goals
**Goals**
- Cada solicitud pendiente del tablero y su detalle muestran cuántos días (y horas) lleva esperando, medido con la fecha real en que entró.
- Las de más de 3 días (más de 72 horas corridas) se ven resaltadas, le toquen a quien le toquen.
- Un solo reloj: las marcas de 24 y 48 horas, el orden de la bandeja y lo que se muestra salen de la misma fecha de entrada.

**Non-Goals**
- Una vista propia para Andrés: el brief la deja por fuera; usa el filtro «Andrés» que ya existe.
- Avisos o mensajes automáticos cuando algo pasa de 3 días: el brief no los trae.
- Botón para reiniciar las fechas de ejemplo: el dueño eligió que envejezcan (decisión 4).
- Días hábiles o festivos: se cuentan días de calendario (decisión 9).
- Borrar `horas_esperando` de la base: solo se deja de usar (decisión 7).
- Cambiar los umbrales de 24 y 48 horas: salen del brief y siguen iguales.
- La fecha comprometida de alistamiento (fecha del pedido + 72 h): sigue como pendiente; la fecha de entrada a la bandeja no es necesariamente la fecha del pedido.

## The picture
- [assets/dias-esperando/tarjetas.html](assets/dias-esperando/tarjetas.html): maqueta aprobada por el dueño (2026-12-10). Tres tarjetas: en plazo («0 días esperando · 6 h»), pasó 24 h («1 día esperando · 47 h») y más de 3 días (E-004 a 80 h: borde rojo #B3261E de 2 px, franja arriba «⏱ Más de 3 días esperando» en #B3261E sobre #F9E2DF, los días en rojo). Lo demás de la tarjeta no cambia.

## Decisions (2026-12-10, Fabio Porras)
1. **Umbral.** Más de 3 días esperando se resalta. Why: lo pidió el dueño.
2. **Los días salen de la fecha real en que entró el pedido.** Cada pedido guarda cuándo entró y los días suben solos; se agrega un campo de fecha a `pedidos` y los de ejemplo reciben fecha. Why: con el número fijo nada pasa de 3 días y el resaltado no serviría (pregunta 1).
3. **La fecha real es la única fuente del tiempo de espera.** Las marcas «! Pasó 24 horas» y «!! Pasó 48 horas», el orden de la bandeja, las horas y los días que se muestran salen de la misma fecha; el campo de horas fijas deja de usarse. Why: que una tarjeta no diga «30 h» y «5 días» a la vez (pregunta 2).
4. **Los pedidos de ejemplo envejecen con el reloj.** Al hacer el cambio, cada pedido de ejemplo recibe como fecha de entrada «ahora menos las horas que tiene hoy», así el tablero arranca igual; después envejece. Los pedidos nuevos entran con la fecha del momento. Se acepta que en unos días todos estén resaltados y que la prueba del brief (§10) deje de cumplirse con los ejemplos. Why: es lo que pasaría de verdad (pregunta 3).
5. **Se resalta toda solicitud de más de 3 días, le toque a quien le toque.** Andrés ve las suyas con el filtro «Andrés» que ya existe; no hay vista nueva para él. Why: el brief deja fuera la vista de Andrés y todos usan el mismo tablero (pregunta 4).
6. **Cómo se ve: como en la maqueta.** Cada tarjeta muestra los días completos y las horas («1 día esperando · 47 h»); más de 3 días = más de 72 horas, con borde rojo y la franja «⏱ Más de 3 días esperando». Lo mismo en el detalle del pedido. Usa los colores de «vencido» del design system, no el amarillo (reservado para lo que le toca a quien mira), y lleva símbolo y palabra. Why: el dueño aprobó la maqueta «así está bien» (pregunta 5).
7. **Claude puede construir en las dos áreas delicadas (2026-12-10).** El dueño respondió «Sí, constrúyelo» a: (1) esquema: agregar a `pedidos` un campo con la fecha de entrada y llenarlo en los pedidos que ya existen; (2) reglas de aprobación: las marcas de 24 y 48 horas se miden con esa fecha. Condiciones aceptadas: el cambio de la base va en una migración aparte que corre el dueño en Supabase antes del merge; `horas_esperando` no se borra, solo se deja de usar; los umbrales de 24/48 h no cambian, solo el reloj. Why: sin esto no hay fecha real (pregunta 6).
8. **Publicación: Claude hace el merge en cuanto el dueño confirma que corrió la migración; el dueño mira el link público después.** El orden importa porque cada merge a `main` sale en el link público (D-004). El dueño acepta que la prueba en la app real quede BLOCKED mientras no haya base de prueba («Merge tras correr el cambio», pregunta 7, que decía «esa prueba quedaría pendiente»). Why: no hay un lugar seguro para probar (AGENTS.md, Real-app checks).
9. **(2026-12-10) Días de calendario.** Los días esperando se cuentan corridos, sin quitar fines de semana ni festivos. Why: escrito al cortar el plan; ya se citaba en Goals / Non-Goals y no estaba en esta lista.
10. **(2026-12-10) Claude no corre nada contra ninguna base**, ni de prueba ni real: la migración la corre el dueño. Why: escrito al cortar el plan; ya se citaba en «Stops» y en «Merge» y no estaba en esta lista.
11. **(2026-12-10) Lo que no se preguntó en la entrevista se decidió por la recomendación de Claude**; sigue parando todo lo que toque dinero, permisos o borre datos. Why: escrito al cortar el plan; ya se citaba en «Stops» y en el Phase Log y no estaba en esta lista.

## What the agent decides alone, and where it stops
Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** las decisiones técnicas de arriba; los textos exactos de la pantalla que no están en la maqueta, siguiendo el design system del brief.

**Stops (the piece parks for the owner):** correr cualquier cosa contra una base, de prueba o real (decisión 10); cualquier cosa que toque dinero, permisos o borre datos (decisión 11); una dependencia nueva.

**Merge:** Claude merges after the owner confirms in the chat that he ran `002_fecha_de_entrada.sql` on the real Supabase project, because the published code needs the new field and Claude does not touch any database (decisions 8 and 10).

## Acceptance criteria
- **AC-1.** En el tablero, cada tarjeta pendiente muestra «N días esperando · H h» (días completos hacia abajo; «1 día» en singular). El detalle del pedido muestra lo mismo. Hoy muestra solo «52 h».
- **AC-2.** Una solicitud pendiente con más de 72 horas desde que entró tiene borde rojo y la franja «⏱ Más de 3 días esperando», como en la maqueta, en cualquier columna y le toque a quien le toque. Con 72 horas o menos no la tiene. Hoy no existe.
- **AC-3.** El tiempo avanza solo: al recargar más tarde, la misma solicitud muestra más horas sin que nadie la edite. Un pedido creado en el prototipo sin horas empieza en «0 días esperando · 0 h». Hoy el número no cambia.
- **AC-4.** Las marcas «! Pasó 24 horas» y «!! Pasó 48 horas» y el orden de la bandeja usan la misma fecha: una solicitud que cruza las 24 horas mientras pasa el tiempo gana la marca sin editar nada. Hoy salen de las horas fijas.
- **AC-5.** Justo después de correr la migración, los pedidos de ejemplo muestran las mismas horas que hoy (E-004 en 52 h, E-011 en 47 h) más el tiempo pasado desde entonces.
- **AC-6.** Las tarjetas aprobadas o rechazadas no muestran días ni resaltado.
- **AC-7.** `supabase/migrations/002_fecha_de_entrada.sql` agrega el campo sin borrar ni cambiar `horas_esperando` ni ningún otro dato, y se puede correr dos veces sin error ni cambios nuevos.

## Test seams
Lógica pura, sin React, sin base y sin red, con la hora actual pasada como argumento:
- La función que calcula horas y días desde `entroEl` y `ahora` (redondeo, singular/plural, 72 h exactas vs 72 h + 1 minuto).
- `estadoTiempo` en `src/lib/reglas.ts` (24/48 h) con la nueva fuente.
- El orden de la bandeja en `src/lib/tablero.ts`.
- `src/lib/nuevo-pedido.ts`: «lleva X horas» se vuelve `entroEl = ahora - X h`.
- `deLaBase`/`aLaBase` en `src/lib/base.ts` traducen `entro_el` ↔ `entroEl`.
- `fechaDeEntrada(horas, ahora)` en `src/lib/tiempo.ts`: la fecha de entrada que guarda el servidor con su reloj (agregado en la revisión, ronda 1: el reloj del navegador atrasado hacía nacer pedidos con horas).
La migración se revisa leyéndola: Claude no la corre.

## Implementation Plan
Prefactoring: none needs its own phase. Phase 1 opens by making the time rules take the current time as an argument (`estadoTiempo`/`clasificar` in `src/lib/reglas.ts`, the order in `src/lib/tablero.ts`), so the test seams above can be tested without a clock, and by setting up a test command with Node's built-in runner (no new dependency; if that turns out impossible, a new dependency is a stop and the phase parks).

### Phase 1: Un solo reloj desde la fecha de entrada
Blocked by: nothing to build. Seeing it in the real app needs the owner to run the migration (Owner checks); until then the app against the real base fails to read `entro_el`, which decision 8 accepts.
Demo: the tests show that a pedido that entered 25 h ago has «! Pasó 24 horas», one of COP 25 M that entered 49 h ago has «!! Pasó 48 horas», the inbox order follows the entry date, and «Lleva 30 h» in «Agregar pedido» becomes an entry date 30 h ago; reading `supabase/migrations/002_fecha_de_entrada.sql` shows it only adds and fills the field and is safe to run twice.
- `supabase/migrations/002_fecha_de_entrada.sql` adds the entry date to `pedidos` (new rows default to now), fills existing rows with «now minus their current `horas_esperando`» only where empty, and never deletes or changes `horas_esperando` or any other data.
- Each pedido carries its entry date (`entro_el` ↔ `entroEl`, translated only in `src/lib/base.ts`); one pure function turns entry date and current time into hours and whole days.
- The 24/48 h marks, the inbox order and the hours shown on cards, detail, email draft and Datos page all come from that date; `horasEsperando` is no longer read. The thresholds do not change. The server check in `decidir` uses the same clock.
- A pedido created in the prototype enters now (or «now minus X h» when the demo field says it already waited X hours).
- Satisfies AC-3, AC-4, AC-5, AC-7.

### Phase 2: Días esperando y resaltado de más de 3 días
Blocked by: Phase 1.
Demo: with a pedido whose entry date is 80 h ago (in a test, and in the real app once the migration ran), its card and detail say «3 días esperando · 80 h» with the red border and the «⏱ Más de 3 días esperando» strip as in the mockup; at exactly 72 h they do not; approved and rejected cards show neither.
- Every pending card and the pedido detail show «N días esperando · H h» (whole days rounded down, «1 día» singular), as in `assets/dias-esperando/tarjetas.html`.
- More than 72 h: 2 px red border #B3261E, top strip «⏱ Más de 3 días esperando» in #B3261E on #F9E2DF, days in red; in any column and whoever it belongs to; symbol and word, never color alone; the yellow of «le toca a quien mira» stays as it is.
- Approved and rejected cards show no days and no highlight.
- Satisfies AC-1, AC-2, AC-6.

## Owner checks
**Before it goes live (stops the merge):** el dueño corre `supabase/migrations/002_fecha_de_entrada.sql`, primero en una base de prueba y después en el proyecto real de Supabase, y le confirma a Claude en el chat que lo hizo en el real. Claude no puede: no toca ninguna base (decisión 10). Hoy no existe base de prueba (ver [drive-readiness.md](drive-readiness.md)): crearla también es del dueño.

**After it is live:** abrir el link público. Ver que cada tarjeta pendiente dice «N días esperando · H h». Unas 20 horas después de correr la migración, E-004 (que arrancó en 52 h) debe aparecer con el borde rojo y la franja «⏱ Más de 3 días esperando»; E-011 (47 h) unas 25 horas después.

## Open questions
None at alignment. Prueba en la app real: BLOCKED hasta que exista una base de prueba; el dueño aceptó merge con esa prueba pendiente (decisión 8).

## Testing Checklist
- [ ] AC-1 días y horas en tarjeta y detalle
- [ ] AC-2 resaltado de más de 72 h, y no a las 72 h exactas
- [ ] AC-3 el tiempo avanza; pedido nuevo en 0
- [ ] AC-4 marcas de 24/48 h y orden con la misma fecha
- [ ] AC-5 ejemplos arrancan con sus horas de hoy
- [ ] AC-6 aprobados y rechazados sin días ni resaltado
- [ ] AC-7 migración sin borrar nada y repetible

## Phase Log
- 2026-12-10 · Alineado con Fabio Porras (8 preguntas; lo demás por recomendación de Claude, decisión 11). Maqueta aprobada en `assets/dias-esperando/`. Siguiente: slice.
- 2026-12-10 · Cierre del chat: plan en la rama `docs/dias-esperando`, PR borrador https://github.com/fporras9/ferremax-credito/pull/3. Aprendido: el proyecto publica en Vercel con cada merge a `main` (PR #2, D-004), por eso la migración va antes del merge. Paso del dueño, más adelante: correr la migración (primero en una base de prueba que todavía no existe). Siguiente: slice.
- 2026-12-10 · Cortado en 2 fases: (1) el reloj único desde la fecha de entrada, (2) días y resaltado en pantalla. El corte va por capa de riesgo y no por pantalla porque el cambio del reloj toca las dos áreas delicadas (esquema y reglas de 24/48 h) y conviene revisarlo solo; la fase 1 sigue siendo vertical (migración, traducción, reglas, horas en pantalla, pruebas). AC-6 es una protección: hoy se cumple porque los días no existen; la fase 2 la mantiene al agregarlos. Se agregaron a Decisions las 9, 10 y 11, que el plan ya citaba, con su mismo contenido. Nada parqueado. Siguiente: build Phase 1.
- 2026-12-10 · Phase 1 construida (commit en la rama `docs/dias-esperando`, ver PR #3). Antes del cambio fallaban: AC-3 y AC-4 (las horas eran el número fijo `horasEsperando` y las marcas y el orden lo leían), AC-5 y AC-7 (no existía `002_fecha_de_entrada.sql`). Hecho: migración `supabase/migrations/002_fecha_de_entrada.sql` (agrega `entro_el`, lo llena con «ahora − horas_esperando» solo donde está vacío, default `now()`, no toca `horas_esperando`; repetible); `src/lib/tiempo.ts` (`esperaDesde`, `entroHace`) como único reloj; `clasificar`, `tarjetaDe`, `armarTablero` reciben `ahora`; la tarjeta trae `espera`; tarjeta, detalle, borrador del mensaje y página Datos muestran horas desde la fecha; `decidir` usa `Date.now()`; «Agregar pedido» guarda `entroEl = ahora − X h` y el servidor no acepta fechas futuras. Pruebas: corredor `node --test` sin dependencias (`npm test`, `pruebas/registrar.mjs`; D-005), 21 pruebas en 5 archivos: `src/lib/tiempo.test.ts` (7), `src/lib/reglas.test.ts` (6), `src/lib/tablero.test.ts` (3), `src/lib/nuevo-pedido.test.ts` (3), `src/lib/base.test.ts` (2); suite completa 21/21, lint y tipos limpios. Decidido solo (técnico): la hora en pantalla sale de `useAhora()`, que antes de hidratar usa la hora de lectura de las tablas para que el HTML coincida (D-006); fechas de la página Datos en hora de Bogotá. Sin fotos «antes» ni `npm run build`/`npm run dev`: no hay un lugar seguro para correr la app y la base real todavía no tiene `entro_el` (decisión 10). Ningún seam ni pregunta nueva. Para revisar en la app real (cuando el dueño corra la migración): E-004 arranca en 52 h y E-011 en 47 h y suben solas al recargar; E-011 gana «! Pasó 24 horas» sin editar nada (ya la tiene) y un pedido nuevo con «Lleva 30 h» aparece con 30 h. Siguiente: verify Phase 1.
- 2026-12-10 · Verify Phase 1: [docs/testing/reports/2026-12-10-dias-esperando-verify.md](../testing/reports/2026-12-10-dias-esperando-verify.md). Veredicto BLOCKED: AC-3, AC-4 y AC-5 necesitan la app real con `entro_el` y no hay base de prueba (pruebas 21/21, lint y tipos limpios como apoyo); AC-7 PASS leyendo la migración (repetible, no borra ni cambia otros datos). Nada FAIL. No se parquea: el dueño ya aceptó por escrito seguir con la prueba real pendiente (decisión 8, Open questions). Siguiente: review Phase 1.
- 2026-12-10 · Review Phase 1, ronda 1 ([REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md)): 2 Must-fix, 5 Should-fix, 2 Acceptable-as-is, 6 Ignore, 1 repetido. Arreglado: el servidor pone la fecha de entrada con su propio reloj desde las horas del formulario (`fechaDeEntrada`), así un pedido nuevo sin horas empieza en 0 h aunque el reloj del navegador vaya atrasado (AC-3); un número de horas enorme ya no rompe «Agregar pedido»; docs vivos al día (README, AGENTS.md, context/architecture.md). Pruebas 26/26, lint y tipos limpios. Nada parqueado. Cambió código: el informe de verify quedó viejo y verify corre otra vez antes de ship. Siguiente: review ronda 2 sobre el diff de esta ronda.
- 2026-12-10 · Review Phase 1, ronda 2 ([REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md)): 0 Must-fix, 1 Should-fix, 2 Ignore, 1 repetido. Arreglado: un número de horas tan grande que la fecha cae antes del año 1 ahora da el aviso del campo («Escribe un número de horas más pequeño.») y en el servidor cae a «ahora», en vez de llegar a la base y fallar allí. Pruebas 28/28, lint y tipos limpios. Nada parqueado. Cambió código: el informe de verify sigue viejo y verify corre otra vez antes de ship. Siguiente: review ronda 3 sobre el diff de esta ronda.
- 2026-12-10 · Review Phase 1, ronda 3 ([REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md)): 0 Must-fix, 0 Should-fix, 1 Acceptable-as-is (redacción del comentario de `entroHace` sobre por qué el año 1 es el límite; el límite es correcto). Sin cambios de código. El ciclo de revisión terminó tras 3 rondas; las rondas 1 y 2 cambiaron código, así que el informe de verify está viejo y verify corre otra vez antes de ship. Nada parqueado. Siguiente: verify Phase 1 again.
- 2026-12-10 · Verify Phase 1 otra vez, tras las rondas 1 y 2 de revisión: [docs/testing/reports/2026-12-10-dias-esperando-verify-2.md](../testing/reports/2026-12-10-dias-esperando-verify-2.md). Veredicto BLOCKED, igual que la primera vez: AC-3, AC-4 y AC-5 necesitan la app real con `entro_el` y no hay base de prueba (pruebas 28/28, lint y tipos limpios como apoyo; el servidor pone la fecha con su reloj); AC-7 PASS leyendo la migración, que no cambió. Nada FAIL. No se parquea: el dueño ya aceptó por escrito seguir con la prueba real pendiente (decisión 8, Open questions). Siguiente: ship Phase 1 (el merge espera que el dueño confirme que corrió la migración).
- 2026-12-10 · Ship Phase 1: gates checked on `085f607`. Pruebas `npm test` 28/28, `npm run lint` limpio, `npx next typegen && npx tsc --noEmit` limpio; verify [2026-12-10-dias-esperando-verify-2.md](../testing/reports/2026-12-10-dias-esperando-verify-2.md) BLOCKED en AC-3/4/5 (app real; el dueño lo aceptó por escrito, decisión 8) y AC-7 PASS leyendo la migración, sin cambios de código después; revisión terminó en la ronda 3 sin Must-fix abierto ([REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md)); sin CI en el repositorio, las corridas locales hacen sus veces; docs: links revisados a mano. Sin fotos antes/después: no hay un lugar seguro para abrir la app. Ships as PR #3, marcado listo. No se hace merge: falta el paso del dueño («Before it goes live»: correr `supabase/migrations/002_fecha_de_entrada.sql` en el proyecto real de Supabase y confirmarlo en el chat). Siguiente: el dueño confirma la migración → merge → build Phase 2.
- 2026-12-10 · Cierre del chat (/drive): slice en 2 fases; Phase 1 construida, verificada dos veces (BLOCKED en la app real, aceptado), revisada en 3 rondas y lista como PR #3 (https://github.com/fporras9/ferremax-credito/pull/3, rama `docs/dias-esperando`). Arreglado al cerrar: el paso de ship había reemplazado el título del plan por una segunda línea de estado; se repuso el título y quedó una sola línea de estado. Paso del dueño: correr `supabase/migrations/002_fecha_de_entrada.sql` en el proyecto real de Supabase (idealmente antes en una base de prueba) y confirmarlo en el chat. Siguiente: merge de la fase 1, luego build Phase 2.

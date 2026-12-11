# Verify — dias-esperando Phase 1 — 2026-12-10

Branch `docs/dias-esperando` at `cbee14a`. App: **not started**. AGENTS.md (Real-app checks) dice «Not available»: `npm run dev` y `npm run build` usan el único proyecto de Supabase de `.env.local` (producción), y esa base todavía no tiene `entro_el`. El plan prohíbe correr nada contra cualquier base (decisión 10). Database: ninguna.

Phase 1 cubre AC-3, AC-4, AC-5 y AC-7 (plan, «Phase 1: Un solo reloj desde la fecha de entrada»). AC-1, AC-2 y AC-6 son de la Phase 2.

Comandos corridos en este paso (sin base ni red):

- `npm test` → `tests 21 · pass 21 · fail 0` (5 archivos: `src/lib/tiempo.test.ts`, `reglas.test.ts`, `tablero.test.ts`, `nuevo-pedido.test.ts`, `base.test.ts`).
- `npm run lint` → exit 0, sin avisos.
- `npx next typegen && npx tsc --noEmit` → «Types generated successfully», `tsc` exit 0.
- `grep -rn "horasEsperando\|horas_esperando" src` (sin pruebas) → solo quedan el campo de demostración «Horas esperando» de «Agregar pedido» (`src/lib/nuevo-pedido.ts`, `src/components/tablero/nuevo-pedido.tsx`) y el tipo opcional de la fila en `src/lib/base.ts:50`; nada calcula espera con el número fijo.
- `src/lib/acciones.ts:45`: `decidir` revisa con `tarjetaDe(completo, Date.now())`, el mismo reloj.

| Criterion | Result | Evidence |
|---|---|---|
| AC-3 El tiempo avanza solo: al recargar más tarde, la misma solicitud muestra más horas sin que nadie la edite. Un pedido creado en el prototipo sin horas empieza en «0 días esperando · 0 h». Hoy el número no cambia. | BLOCKED | Es algo que una persona ve al recargar: necesita la app real con `entro_el` en la base. Apoyo (no PASS): `npm test` → «el tiempo avanza solo: la misma fecha de entrada da más horas más tarde» (10 h → 15 h), «un pedido que acaba de entrar empieza en 0 h y 0 días», «un pedido sin horas entra ahora». El texto «N días esperando» es de la Phase 2. |
| AC-4 Las marcas «! Pasó 24 horas» y «!! Pasó 48 horas» y el orden de la bandeja usan la misma fecha: una solicitud que cruza las 24 horas mientras pasa el tiempo gana la marca sin editar nada. Hoy salen de las horas fijas. | BLOCKED | Necesita la app real. Apoyo (no PASS): `npm test` → «el pedido gana la marca de 24 horas con solo pasar el tiempo, sin editar nada» (23 h en plazo → +1 h «paso-24»), «uno de COP 25 M que entró hace 49 horas tiene «Pasó 48 horas»», «ordenar pone primero el que entró antes», «en «Aprobar», primero lo de Andrés y después lo que entró antes»; `decidir` usa el mismo reloj (`src/lib/acciones.ts:45`). |
| AC-5 Justo después de correr la migración, los pedidos de ejemplo muestran las mismas horas que hoy (E-004 en 52 h, E-011 en 47 h) más el tiempo pasado desde entonces. | BLOCKED | Necesita que el dueño corra la migración en una base y abrir la app. Apoyo (no PASS): la migración llena `entro_el = now() - make_interval(hours => horas_esperando)` (líneas 23–25), y `esperaDesde` da 52 h para una entrada de hace 52 h (`tablero.test.ts`, «la tarjeta trae las horas… 52»). |
| AC-7 `supabase/migrations/002_fecha_de_entrada.sql` agrega el campo sin borrar ni cambiar `horas_esperando` ni ningún otro dato, y se puede correr dos veces sin error ni cambios nuevos. | PASS (revisión leyendo el archivo, como dice el plan en «Test seams»; no se corrió) | Archivo completo leído. Solo tiene: `alter table … add column if not exists entro_el timestamptz` (repetible); `update … set entro_el = … where entro_el is null` (solo toca `entro_el`, y la segunda vez no encuentra filas); `alter column entro_el set default now()` y `set not null` (repetibles, sin error si ya están). No hay `drop`, `delete`, `truncate` ni otra columna en un `set`. `horas_esperando` solo se lee. Todo dentro de `begin; … commit;`. Permisos: el `grant` de tabla de `001` (línea 55) cubre la columna nueva; no abre nada. `horas_esperando` sigue con `default 0` (`001`, línea 34), así que los pedidos nuevos que ya no lo escriben no fallan. |

## Before and after
No hay fotos: no se pudo abrir la app (ver arriba). Build tampoco tomó fotos «antes» por la misma razón (Phase Log, 2026-12-10).

## Testing Checklist
- AC-1, AC-2, AC-6: de la Phase 2, no se revisan aquí.
- AC-3 el tiempo avanza; pedido nuevo en 0: BLOCKED (apoyo en pruebas, arriba).
- AC-4 marcas de 24/48 h y orden con la misma fecha: BLOCKED (apoyo en pruebas, arriba).
- AC-5 ejemplos arrancan con sus horas de hoy: BLOCKED (necesita correr la migración).
- AC-7 migración sin borrar nada y repetible: PASS por lectura.

## Console and server log
No hubo navegador ni servidor. Salida de `npm test`, lint y tipos: sin errores ni avisos.

## Verdict
**BLOCKED.** AC-3, AC-4 y AC-5 quedan BLOCKED porque no hay un lugar seguro para correr la app (sin base de prueba; la real no tiene `entro_el`). AC-7 PASS por lectura. Nada FAIL.

Qué lo desbloquea: que el dueño cree una base de prueba con `001` y corra `002_fecha_de_entrada.sql` en ella (ver `docs/plans/drive-readiness.md`), y entonces `npm run dev` contra esa base: E-004 en 52 h y E-011 en 47 h, que suben al recargar; un pedido nuevo sin horas en 0 h; «Lleva 30 h» en 30 h.

El dueño ya aceptó por escrito seguir con esta prueba pendiente (plan, decisión 8 y «Open questions»: «Prueba en la app real: BLOCKED hasta que exista una base de prueba; el dueño aceptó merge con esa prueba pendiente»). Por eso no se vuelve a parquear: el siguiente paso es la revisión. El merge sigue esperando lo que el plan ya pide: que el dueño confirme que corrió la migración en el proyecto real.

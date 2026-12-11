# Verify — dias-esperando Phase 1 — 2026-12-10 (run 2)

Branch `docs/dias-esperando` at `4245822`. Re-run because review rounds 1 (`3b2cb09`: the server sets the entry date from the form's hours) and 2 (`d7b10fe`: hours that fall before year 1 give a field message) changed code after run 1 ([2026-12-10-dias-esperando-verify.md](2026-12-10-dias-esperando-verify.md), at `cbee14a`).

App: **not started**. AGENTS.md (Real-app checks) says «Not available»: `npm run dev` and `npm run build` use the only Supabase project in `.env.local` (production), which does not have `entro_el` yet. The plan forbids running anything against any database (decision 10). Database: none.

Phase 1 covers AC-3, AC-4, AC-5 and AC-7. AC-1, AC-2 and AC-6 belong to Phase 2.

Commands run in this step (no database, no network):

- `npm test` → `tests 28 · pass 28 · fail 0` (5 files: `src/lib/tiempo.test.ts`, `reglas.test.ts`, `tablero.test.ts`, `nuevo-pedido.test.ts`, `base.test.ts`; 7 more than run 1, from review rounds 1 and 2).
- `npm run lint` → exit 0, no warnings.
- `npx next typegen && npx tsc --noEmit` → «Types generated successfully», `tsc` exit 0.
- `git diff --quiet cbee14a..HEAD -- supabase` → no change: the migration is the same file run 1 read.
- `grep -rn "horasEsperando\|horas_esperando" src` (without tests) → only the demo field «Horas esperando» of «Agregar pedido» (`src/lib/nuevo-pedido.ts`, `src/components/tablero/nuevo-pedido.tsx`), the `FilasNuevas.horasEsperando` number that carries it to the server (`src/lib/tablas/index.ts:35`), its use in `crearPedido` (`src/lib/acciones.ts:102`) and the optional row type in `src/lib/base.ts:50`. Nothing computes waiting time from the fixed number.
- `src/lib/acciones.ts:46`: `decidir` checks with `tarjetaDe(completo, Date.now())`, the same clock. `src/lib/acciones.ts:102`: `crearPedido` sets `entroEl = fechaDeEntrada(filas.horasEsperando, Date.now())` with the server clock and inserts that value (line 116), ignoring the browser's date.

| Criterion | Result | Evidence |
|---|---|---|
| AC-3 El tiempo avanza solo: al recargar más tarde, la misma solicitud muestra más horas sin que nadie la edite. Un pedido creado en el prototipo sin horas empieza en «0 días esperando · 0 h». Hoy el número no cambia. | BLOCKED | Something a person sees on reload: needs the real app with `entro_el` in the database. Support (not PASS): `npm test` → «el tiempo avanza solo: la misma fecha de entrada da más horas más tarde» (10 h → 15 h), «un pedido que acaba de entrar empieza en 0 h y 0 días», «el servidor pone la fecha de entrada con su propio reloj, desde las horas del formulario» (`fechaDeEntrada(0, ahora)` = `ahora`, so a new pedido with no hours starts at 0 h even if the browser clock is behind), «si las horas no sirven, el pedido entra con la hora del servidor» (-1, NaN, Infinity, 1e10, 1e8, text, undefined, null). The «N días esperando» text is Phase 2. |
| AC-4 Las marcas «! Pasó 24 horas» y «!! Pasó 48 horas» y el orden de la bandeja usan la misma fecha: una solicitud que cruza las 24 horas mientras pasa el tiempo gana la marca sin editar nada. Hoy salen de las horas fijas. | BLOCKED | Needs the real app. Support (not PASS): `npm test` → «el pedido gana la marca de 24 horas con solo pasar el tiempo, sin editar nada», «uno de COP 25 M que entró hace 49 horas tiene «Pasó 48 horas»», «uno de COP 15 M que entró hace 49 horas se queda en «Pasó 24 horas»», «ordenar pone primero el que entró antes», «en «Aprobar», primero lo de Andrés y después lo que entró antes»; `decidir` uses the same clock (`src/lib/acciones.ts:46`). |
| AC-5 Justo después de correr la migración, los pedidos de ejemplo muestran las mismas horas que hoy (E-004 en 52 h, E-011 en 47 h) más el tiempo pasado desde entonces. | BLOCKED | Needs the owner to run the migration on a database and open the app. Support (not PASS): the migration fills `entro_el = now() - make_interval(hours => horas_esperando)` only `where entro_el is null`, and `esperaDesde` gives 52 h for an entry 52 h ago (`tablero.test.ts`, «la tarjeta trae las horas que lleva esperando, medidas desde la fecha de entrada»). |
| AC-7 `supabase/migrations/002_fecha_de_entrada.sql` agrega el campo sin borrar ni cambiar `horas_esperando` ni ningún otro dato, y se puede correr dos veces sin error ni cambios nuevos. | PASS (by reading the file, as the plan's «Test seams» says; not run) | Whole file read again; unchanged since run 1. Inside `begin; … commit;` it only has: `alter table public.pedidos add column if not exists entro_el timestamptz` (repeatable); `update public.pedidos set entro_el = … where entro_el is null` (only writes `entro_el`; the second run finds no rows); `alter column entro_el set default now()` and `set not null` (repeatable, no error if already set). No `drop`, `delete`, `truncate`, no other column in a `set`; `horas_esperando` is only read. Permissions: unchanged, the table `grant` in `001` covers the new column. `horas_esperando` keeps `default 0` in `001`, so new pedidos that no longer write it do not fail. |

## Before and after
No pictures: the app could not be opened (see above). Build took no «before» pictures for the same reason (Phase Log, 2026-12-10).

## Testing Checklist
- AC-1, AC-2, AC-6: Phase 2, not checked here.
- AC-3 el tiempo avanza; pedido nuevo en 0: BLOCKED (support in tests, above; now also with the server clock).
- AC-4 marcas de 24/48 h y orden con la misma fecha: BLOCKED (support in tests, above).
- AC-5 ejemplos arrancan con sus horas de hoy: BLOCKED (needs the migration to be run).
- AC-7 migración sin borrar nada y repetible: PASS by reading.

## Console and server log
No browser, no server. Output of `npm test`, lint and types: no errors, no warnings.

## Verdict
**BLOCKED.** AC-3, AC-4 and AC-5 stay BLOCKED because there is no safe place to run the app (no test database; the real one has no `entro_el`). AC-7 PASS by reading. Nothing FAIL. The review-round changes hold: 28/28 tests, lint and types clean.

What unblocks it: the owner creates a test database with `001` and runs `002_fecha_de_entrada.sql` on it (see `docs/plans/drive-readiness.md`), then `npm run dev` against that database: E-004 at 52 h and E-011 at 47 h, rising on reload; a new pedido with no hours at 0 h; «Lleva 30 h» at 30 h.

The owner already accepted in writing to go on with this check pending (plan, decision 8 and «Open questions»). So it is not parked again. The merge still waits for what the plan already asks: the owner confirming he ran the migration on the real project.

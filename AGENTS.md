# AGENTS.md · Tablero de crédito de Ferremax (prototipo)

Prototipo de una bandeja para aprobar pedidos a crédito de Ferremax, una empresa ficticia de un curso. El contexto del negocio está en [BRIEF.md](BRIEF.md): léelo antes de cambiar algo. Las tablas y sus candados están en [DATOS.md](DATOS.md).

## The Stack

- Next.js 16.4.6 (App Router, `cacheComponents: true`, `partialPrefetching: true` en `next.config.ts`), React 19.3, TypeScript 5.
- Tailwind CSS 4 con componentes estilo shadcn (`src/components/ui/`, `components.json`). Arrastrar y soltar con `@dnd-kit/react`.
- Base de datos: Supabase (Postgres) con `@supabase/supabase-js`, usada solo desde el servidor. El esquema está en `supabase/migrations/001_primeras_tablas.sql` y `002_fecha_de_entrada.sql` (agrega `pedidos.entro_el`), que se corren en ese orden. No hay ORM.
- Gestor de paquetes: npm (`package-lock.json`). Node: no hay versión fija en el repo; README pide Node 20 o más nuevo; `npm test` necesita Node 22.18+ (D-005).

## Commands

| Para | Comando |
|---|---|
| Instalar | `npm install` |
| Servidor de desarrollo | `npm run dev` (http://localhost:3000) |
| Lint | `npm run lint` |
| Tipos | `npx next typegen && npx tsc --noEmit` (en un clon limpio, `LayoutProps`/`PageProps` no existen hasta correr `next typegen` o `next dev`) |
| Build | `npm run build` (lee Supabase al prerenderizar: necesita `.env.local`) |
| Pruebas | `npm test` (corredor de Node, sin dependencias; un archivo: `node --conditions=react-server --import ./pruebas/registrar.mjs --test src/lib/reglas.test.ts`) |

## Critical rules

- **La base solo se toca desde el servidor.** Los módulos que la usan empiezan con `import "server-only"` o `"use server"`: `src/lib/base.ts:1`, `src/lib/datos.ts:1`, `src/lib/acciones.ts:1`. Ninguna clave llega al navegador; nunca uses `NEXT_PUBLIC_` para Supabase.
- **La traducción snake_case ↔ camelCase vive en un solo archivo:** `deLaBase` y `aLaBase` en `src/lib/base.ts:62` y `src/lib/base.ts:93`.
- **Cada escritura limpia la caché con `updateTag(TABLAS)`** después de guardar: `src/lib/acciones.ts:56` y las demás acciones del mismo archivo. La lectura con `"use cache"` + `cacheTag(TABLAS)` está en `src/lib/datos.ts`.
- **Las acciones nunca lanzan al navegador:** devuelven `{ ok: true }` o `{ ok: false, mensaje }` (`Resultado` en `src/lib/acciones.ts`). El navegador las llama con `useAcciones()` de `src/lib/en-pantalla.tsx`, que muestra «Guardando…» hasta que la base confirma.
- **Para juntar tablas se usa `completar()`** (`src/lib/tablas/index.ts`): `src/lib/datos.ts:48`, `src/lib/acciones.ts:40`, `src/components/tablero/detalle-por-id.tsx:15`.
- **No se inventan reglas.** Las reglas salen de BRIEF.md (`src/lib/reglas.ts`). Lo que el brief no dice va a `PENDIENTES` (`src/lib/reglas.ts:115`) y se muestra con `<Pendiente>` (`src/components/tablero/detalle-pedido.tsx:189`, `src/components/tablero/detalle-pedido.tsx:198`).
- **Un estado nunca va solo en color:** lleva símbolo y palabra (`src/components/tablero/marcas.tsx:2`).
- **Un solo reloj para el tiempo de espera:** las horas, las marcas de 24/48 h y el orden salen de `pedidos.entro_el` con `esperaDesde()` (`src/lib/tiempo.ts`), con la hora actual como argumento. En pantalla la hora sale de `useAhora()` (`src/lib/en-pantalla.tsx`); en el servidor, de `Date.now()`. `horas_esperando` sigue en la base pero no se lee.
- **Los id nuevos y la fecha de cada decisión los pone la base** (secuencias en la migración). No se crean, cambian ni borran tablas o campos desde el código.

## Environment variables

Solo nombres; los valores viven en `.env.local`, que no se sube a git (`.gitignore`: `.env*`).

- Base de datos (solo servidor): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`.

## Tests

`npm test` corre las pruebas con el corredor que trae Node (`node --test`), sin dependencias nuevas. `pruebas/registrar.mjs` le enseña a Node a resolver los imports sin extensión y el atajo `@/`; `--conditions=react-server` deja importar `src/lib/base.ts` (que trae `server-only`) sin conectarse a nada. Las pruebas viven junto al código como `src/lib/*.test.ts` y solo prueban lógica pura: nunca tocan la base ni la red.

## Deployment

El proyecto está conectado a Vercel desde afuera del repositorio (lo confirmó el dueño el 2026-12-10; no hay `vercel.json`, Docker ni CI en el repo). **Todo lo que entra a `main` se publica solo en el link público del dueño.** Ese link usa la misma base de Supabase y no tiene login: quien lo abre ve todo y puede aprobar como Sandra (U-01). La dirección del link no está escrita en el repo.

## Sensitive areas

Ver «Sensitive areas» en el Workflow Adapter, abajo.

## Reading guide

| Si vas a… | Lee |
|---|---|
| Entender qué es y para quién | [BRIEF.md](BRIEF.md), [context/project-overview.md](context/project-overview.md) |
| Cambiar pantallas o el tablero | [context/architecture.md](context/architecture.md), `src/lib/tablero.ts`, `src/components/tablero/` |
| Tocar reglas de aprobación | [BRIEF.md](BRIEF.md) sección 4, `src/lib/reglas.ts`, `src/lib/movimientos.ts` |
| Tocar datos o la base | [DATOS.md](DATOS.md), [context/architecture.md](context/architecture.md), `supabase/migrations/` |

## Workflow Adapter

<!-- flow adapter v1. Written by /flow:setup from what it found in this
repository. Edit any line by hand; the workflow skills read this section
first and follow it over their own defaults. A line marked (assumed) was
not found in the code: check it. -->

- **Talking to the owner:** plain, everyday language in every chat
  message, in the owner's language. No jargon, file paths or commands
  unless they ask for the technical detail. Explain what something is
  for before asking them to decide or do it. Files written into the
  repository stay precise.
- **Language:** español (README, BRIEF, DATOS, comentarios y commits están en español). Chat is free.
- **Owner:** Fabio Porras. Ask business, user-visible, money, risk and data
  questions, by parking; decide technical choices alone and record the reason.
- **Base branch:** `main`.
- **Board:** `docs/plans/README.md` (Now / To try / Next / Loose ends /
  Parked / Done). Now is the ordered queue. Every plan has a row there and
  a `> **Plan status:**` line kept in sync.
- **Plans:** `docs/plans/<slug>.md`, using the plan template at the bottom
  of the board. Phases inside the plan are the tickets. Finished plans move
  to `docs/plans/done/` keeping their filename.
- **Branches and commits:** `feat/<slug>` or `fix/<slug>` from the base
  branch; one commit per phase; a plan alone goes on `docs/<slug>`.
  Commit style: una frase corta en español que dice qué cambió, sin prefijo convencional (por ejemplo «Conectar el prototipo a la base de datos (Supabase)»); el cuerpo lista los cambios.
- **Commands:**
  - Install: `npm install`
  - Tests: `npm test` (single file: `node --conditions=react-server --import ./pruebas/registrar.mjs --test <archivo>`)
  - Lint: `npm run lint`
  - Typecheck: `npx next typegen && npx tsc --noEmit`
  - Build: `npm run build` (lee Supabase al prerenderizar)
  - Docs check: none: check changed links by hand
- **Tests:** `node --test` con tipos quitados por Node (Node 22.18 o más
  nuevo), archivos `src/lib/*.test.ts`; ayuda de datos en
  `src/lib/prueba-pedido.ts`. Seams: la lógica pura sin React ni red
  (`src/lib/tiempo.ts`, `src/lib/reglas.ts`, `src/lib/tablero.ts`,
  `src/lib/movimientos.ts`, `src/lib/nuevo-pedido.ts`, `deLaBase`/`aLaBase`
  en `src/lib/base.ts`, `completar()` en `src/lib/tablas/index.ts`), con la
  hora actual pasada como argumento. Tests never touch a real database or
  the network.
- **Real-app checks:** Not available: real-app criteria are BLOCKED until a
  safe environment exists. `npm run dev` (http://localhost:3000, sin login:
  todos actúan como Sandra Beltrán, U-01) usa el único proyecto de Supabase
  de `.env.local`. Not safe: assume production.
- **Evidence:** `docs/testing/reports/<date>-<slug>-<step>.md`.
- **Living docs:** `context/<area>.md` say how each area works today; las
  tablas y sus candados viven en `DATOS.md`.
  A change that makes a line there or in this file false fixes that line
  in the same PR.
- **Decision log:** `docs/decisions/DECISIONS.md`, append-only, one entry
  per durable decision.
- **Review triage log:** `REVIEW_TRIAGE_LOG.md`.
- **Merging:** Claude merges. Three things stop a merge and nothing
  else: a red gate (tests, verify, review, CI), which Claude fixes
  without asking; something only the owner can do or see that is still
  open (a key to add, an unanswered question, a "Before it goes live"
  check the plan names); and no go-ahead yet. The go-ahead is the plan's
  `**Merge:**` line, set in the interview, or the owner saying "merge"
  in the chat.
- **What a merge does here:** a merge to `main` publishes the app on the
  owner's public Vercel link (confirmed by the owner, 2026-12-10). The
  Vercel connection lives outside the repository. Every merge is a release
  that anyone with the link sees.
- **Production check:** after a merge, the public link must answer with
  the new version. The URL is not written in the repository yet, and
  Vercel does not report deployments to GitHub here (no deployments or
  commit statuses on `main` as of 2026-12-10), so Claude cannot watch it:
  the owner opens the link.
- **Questions to the owner:** only where the answer changes something
  and the owner can judge it: what users see, a business rule, money,
  risk to real data, a sensitive area, a look before something goes
  live. Never a technical choice. Each one says in plain words what is
  being decided, what could go wrong, and what Claude recommends.

### Sensitive areas

Places where a mistake costs money, locks people out or loses data. The
interview asks about them once, in plain words, before anything is
built: what will be touched, what could go wrong, whether Claude may
build it, and whether Claude may merge it alone or the owner looks
first. The answer is a dated Decision in the plan. Nothing here is built
without that Decision, and nobody is asked a second time at the merge.

- **Conexión y claves de la base:** `src/lib/base.ts`, `.env.local`. La clave secreta salta RLS: si llega al navegador o a git, cualquiera lee y cambia todo.
- **Escrituras a la base:** `src/lib/acciones.ts` (aprobaciones, clientes, pedidos). Un error guarda decisiones equivocadas o deja filas sueltas.
- **Esquema, permisos y secuencias:** `supabase/migrations/001_primeras_tablas.sql` (RLS, `grant`/`revoke`, candado `unique` de `aprobaciones.pedido_id`). Abrir un permiso deja entrar a cualquiera con la clave publicable.
- **Reglas de aprobación de crédito:** `src/lib/reglas.ts`, `src/lib/movimientos.ts` (las revisa también el servidor en `decidir`). Cambian quién puede aprobar qué; salen solo de BRIEF.md.
- Autenticación, pagos, correo, webhooks y tareas programadas: not found.

### What the agent decides alone, and where it stops

A plan's own interview can add to these lists, never remove a stop.

**Decides alone and writes down the reason**

- Every technical choice: how to build it, file layout, naming, test
  structure and seams, which fix after a failed verify.
- The phase list. The owner can change it afterwards.
- Branch names, commit messages, one commit per phase.
- Merging a piece once its gates pass and its go-ahead exists.
- The triage class of each review finding.
- Missing test data in the test environment, added through a seed script
  or through the app as a test account.

**Stops: the piece parks and waits for the owner**

- A product question: what users see, a business rule, money, risk, data,
  scope, or a change to something the owner decided in the plan. The agent
  writes its recommendation and never acts on it.
- Any credential, token or env value. The agent never asks for a value in
  chat and never prints one.
- Actions in an external service account (hosting, database, payments,
  email, GitHub settings).
- Anything that deletes or rewrites data, in any database.
- A new dependency the plan did not name (asked once per plan).
- Closing a piece with a BLOCKED criterion: needs the owner's written yes.
- Building in a sensitive area without the owner's dated approval in the plan.
- A "Before it goes live" check the plan names: the owner looks, then
  Claude merges.

### Ready for /drive

What Claude needs to do the whole job alone with `/drive`.

- A test database separate from production: missing — `.env.local` apunta al único proyecto de Supabase; hace falta un segundo proyecto (o rama de Supabase) con los datos de ejemplo de `supabase/migrations/001_primeras_tablas.sql` y después `002_fecha_de_entrada.sql`.
- A way for the agent to log in without real credentials (test accounts): ready — no hay login; el prototipo siempre actúa como U-01 (`src/lib/tablas/usuarios.ts:15`).
- A safe place to run the app (a local test server or preview deployments): missing — `npm run dev` existe, pero usa la misma base; queda seguro cuando exista la base de prueba. Vercel podría dar previews por PR, pero no se sabe si están activas ni a qué base apuntan.
- CI that runs tests, lint and build on every PR: missing — no hay `.github/workflows/`; hace falta un flujo que corra pruebas (`npm test`), lint, tipos y build en cada PR.

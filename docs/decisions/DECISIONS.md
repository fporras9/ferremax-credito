# Decisions

Behaviour chosen on purpose, especially where the code looks wrong to a
newcomer. Append-only. Newest at the bottom.

## What this file is for

`AGENTS.md` says how the codebase is built. This file says why it behaves
the way it does: the judgement calls that are invisible in the code and
that someone will otherwise "fix".

The entries that belong here share one shape: two places do the same sort
of thing differently, and the difference is intentional. That looks exactly
like a mistake unless someone wrote it down.

## Rules

**Before "fixing" an inconsistency**, in this order:

1. Search this file for the symbol or route.
2. `git log -S'<the exact line>' -- <file>` and read the commit bodies.
3. `git log --oneline -5 -- <the consumer>`. The reason often lives with
   the code that uses the result.

Empty on all three? Then it is drift. Fix it and add an entry saying so.

**Adding an entry:** one entry at the bottom per durable decision, in the
PR that makes it. Never rewrite, reorder or delete an entry. A decision
that replaces an older one gets a new entry that names the old one. Mark
the code with a comment `// DECISION D-00N: <one line>`.

## Template

```markdown
## D-00N — <what was decided, in one line> (YYYY-MM-DD)

**Where:** <files, routes or symbols>
**What looks wrong:** <what a newcomer would want to "fix">
**Why it is this way:** <the reason, and who decided>
**If you change it:** <what breaks, or what to check first>
```

---

## D-001 — Un pedido rechazado no cuenta como «abierto» para el cupo (2026-12-10)

**Where:** `completar()` en `src/lib/tablas/index.ts` (comentario «Un pedido rechazado no cuenta como abierto»); `PENDIENTES` en `src/lib/reglas.ts`.
**What looks wrong:** al sumar los otros pedidos del cliente se saltan los rechazados, aunque nadie escribió esa regla.
**Why it is this way:** BRIEF.md no dice si un rechazado sigue abierto. El código elige no contarlo y lo muestra en /reglas como «Sin regla escrita»: «Si un pedido rechazado sigue contando como “abierto” para el cupo del cliente. El prototipo no lo cuenta.»
**If you change it:** cambia en qué columna caen los pedidos de clientes cerca del cupo. Es una regla de negocio: pregúntale al dueño y quita la línea de `PENDIENTES` cuando haya respuesta.

## D-002 — Quien usa el prototipo siempre es Sandra Beltrán (U-01) (2026-12-10)

**Where:** `USUARIO_ACTUAL` en `src/lib/tablas/usuarios.ts`; `decidir` en `src/lib/acciones.ts` guarda `usuario_id = USUARIO_ACTUAL`.
**What looks wrong:** todas las aprobaciones quedan a nombre de U-01, sin importar quién usa la página.
**Why it is this way:** el comentario lo dice: «No hay inicio de sesión: siempre es Sandra.» BRIEF.md pone a Sandra como la usuaria del recorrido (supuesto marcado en el brief).
**If you change it:** hace falta login; ver DATOS.md § «Antes de usar datos reales». `puedeMover` en `src/lib/movimientos.ts` también asume que quien mueve es Sandra.

## D-003 — generateStaticParams devuelve un id de relleno si la base no responde (2026-12-10)

**Where:** `idsParaPrerender()` en `src/lib/datos.ts`, usado por `src/app/pedido/[id]/page.tsx` y `src/app/@modal/(.)pedido/[id]/page.tsx`.
**What looks wrong:** devuelve `[{ id: "sin-base" }]` o `[{ id: "sin-pedidos" }]`, ids que no existen.
**Why it is this way:** el comentario lo dice: «Next pide al menos uno, y la página dice que no lo encontró.» Con `cacheComponents`, un arreglo vacío falla el build.
**If you change it:** no devuelvas `[]`; corre `npm run build` para confirmarlo.

## D-004 — Un merge a `main` publica el prototipo en el link público (2026-12-10)

**Where:** fuera del repositorio (proyecto de Vercel del dueño); `AGENTS.md` § Deployment y § «What a merge does here».
**What looks wrong:** el repositorio no tiene `vercel.json` ni CI, así que parece que nada se publica.
**Why it is this way:** el dueño (Fabio Porras) conectó el proyecto a Vercel desde afuera y confirmó que lo que entra a `main` sale en su link público. Ese link usa la misma base y no tiene login.
**If you change it:** cada merge es una publicación que ve cualquiera con el link; no mezcles a `main` nada que no deba verse. Si se quita la conexión, corrige `AGENTS.md`.

## D-005 — Las pruebas corren con `node --test`, sin dependencias (2026-12-10)

**Where:** `npm test` en `package.json`; `pruebas/registrar.mjs`; archivos `src/lib/*.test.ts`.
**What looks wrong:** no hay Vitest ni Jest, y hay un archivo propio que resuelve imports.
**Why it is this way:** el plan `dias-esperando` pidió pruebas sin dependencias nuevas. Node 22.18+ ya quita los tipos de TypeScript; `pruebas/registrar.mjs` solo le enseña a resolver los imports sin extensión (`./tablas`) y el atajo `@/`, como hace Next. `--conditions=react-server` deja importar `src/lib/base.ts` (que trae `server-only`) para probar `deLaBase`/`aLaBase` sin conectarse.
**If you change it:** si se agrega un corredor, que siga sin tocar la base ni la red, y actualiza `AGENTS.md` (Commands y Tests).

## D-006 — Antes de hidratar, «ahora» es la hora en que se leyeron las tablas (2026-12-10)

**Where:** `obtenerLectura()` en `src/lib/datos.ts`; `useAhora()` en `src/lib/en-pantalla.tsx`.
**What looks wrong:** la primera pintura del tablero (HTML del servidor) puede mostrar horas un poco atrasadas, que se corrigen solas al cargar.
**Why it is this way:** las horas esperando dependen de la hora actual. Si el servidor y el navegador usaran cada uno su reloj, el HTML no coincidiría al hidratar, y con `cacheComponents` un `Date.now()` suelto en el render rompe el prerender. La hora de lectura va en la misma entrada de caché que las tablas, así servidor y primer render del navegador usan el mismo número; después manda el reloj del navegador, que avanza cada minuto.
**If you change it:** no llames `Date.now()` dentro del render; usa `useAhora()`.

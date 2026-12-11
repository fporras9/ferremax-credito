# Plans

> **Start every working session here** (or type `/resume`, which reads
> this page for you). It lists every plan in the repository and where it
> stands.

## How this folder works

| Where | What lives there |
|-------|------------------|
| `docs/plans/*.md` | Plans with work still wanted: **Now** and **Next** below |
| `docs/plans/done/` | Finished or superseded plans, kept as history |
| This README | The single board: Now / To try / Next / Loose ends / Parked / Done |

**Rules**

1. Every plan opens with a `> **Plan status:**` line. Update it whenever
   the status changes. The status line is what people read, not ticked
   checkboxes.
2. When a plan finishes, `git mv` it into `done/`, keep its filename,
   update its status line, and move its row to Done.
3. Leftovers from a finished plan go to **Loose ends** (small, no plan
   needed) or **Parked** (a decision not to do it now).
4. A plan you decide not to build goes to **Parked** with a reason and a
   date. Nothing is deleted, so a parked idea can come back.
5. Docs that explain how something works are not plans. They live in
   `context/`.

Status legend: 🚧 in progress · ⏸️ waiting on the owner (a parked question;
the row stays in Now) · 📋 next (wanted, not started) · ✅ done ·
⏹️ superseded · 🅿️ parked (decided against for now)

---

## Now

The ordered queue. The agent takes the top row that is not waiting on the
owner.

| # | Plan | State | Next step |
|---|------|-------|-----------|
| 1 | [dias-esperando.md](dias-esperando.md) — días esperando y resaltado de más de 3 días | ⏸️ Phase 1 ready to ship as PR #3 (2026-12-10); merge waits for the owner to run the migration | Owner runs `002_fecha_de_entrada.sql` on the real Supabase and says so; then merge, then build Phase 2 |

## To try

One entry per merged piece, with numbered steps the owner can follow in the
real app. When the owner says he tried one, the entry goes and the plan's
Phase Log gets a dated "checked by" line.

- **[dias-esperando.md](dias-esperando.md), Phase 1 — un solo reloj desde la fecha de entrada** (PR #3; listo, se publica después de que el dueño corra la migración):
  1. Abrir el link público del tablero justo después del merge.
  2. E-004 muestra unas 52 h y E-011 unas 47 h (más el tiempo pasado desde que se corrió la migración).
  3. Recargar una hora después: las mismas solicitudes muestran una hora más, sin que nadie las edite.
  4. «Agregar pedido» sin horas: el pedido nuevo aparece en 0 h. Con «Lleva 30 h»: aparece en 30 h y con «! Pasó 24 horas».
  5. Una solicitud que cruza las 24 horas gana «! Pasó 24 horas» sola (E-011 ya la tiene); las de más de COP 20 M ganan «!! Pasó 48 horas» al pasar las 48 h.

## Next

Wanted, not started. Not ordered.

| Plan | What it is |
|------|------------|
| [drive-readiness.md](drive-readiness.md) | Lo que falta para que Claude trabaje solo: una base de prueba, un lugar seguro para correr la app y CI. Escrito por setup. |
| Antes de usar datos reales (DATOS.md § «Antes de usar datos reales») | Login, permisos por persona y respaldo. Sin plan todavía. |
| Campos que deberían calcularse (DATOS.md § «Lo que falta») | `horas_esperando` como fecha de creación, `abiertos_fuera` calculado, regla de quién aprueba en un solo lugar. Sin plan todavía. |
| Tableros para decidir (página Datos § «Tableros (próxima sesión)») | Gráficos que cruzan tablas: plata esperando, demora por persona, clientes pasados de cupo. Sin plan todavía. |

## Loose ends

Small things that need no plan. Date each one.

- 2026-12-10 · Página Datos: la fecha de `aprobaciones` (`src/components/datos/ver-tablas.tsx`, tabla «aprobaciones») se muestra sin zona horaria, así que el servidor (UTC) y el navegador (Bogotá) pueden escribir horas distintas. Viene de antes de `dias-esperando` (revisión, ronda 1).
- 2026-12-10 · `GUIA-SESION.md` (líneas 23 y 66) todavía describe `src/lib/memoria.ts` y «Prototipo · sin base de datos», que ya no existen.

## Parked

Decided against for now, with the reason and the date.

## Done

| Plan | Finished |
|------|----------|

---

## Plan template

Version 2. The `align` skill writes plans in this shape from an interview
with the owner; later steps (slice, build, verify, review, ship, drive) read it
instead of asking again. Every section is required. Write "None" when a
section is empty, never delete it. Sections marked *(slice)* are filled by
the slice step, after the interview.

```markdown
# <Name> Plan

> **Plan status:** 📋 Next — <one line: what's done, what's next>. All plans: [index](README.md).

## Overview
What we're building and why, in the owner's words where he gave them (1–2 paragraphs).

## Current State
What exists today, with file paths, and the gap. Facts found in the code, not asked.

## Goals / Non-Goals
**Goals**
- …

**Non-Goals**
- … (what looks related but is out, with a one-line reason)

## The picture
What the owner has in mind, when the piece is something people see: the images he gave or approved (a screenshot he drew on, a sketch, a reference, a mockup Claude drew and he confirmed), each as a link to a file in `docs/plans/assets/<slug>/` with one line saying what it shows. "None: nothing visible changes" when that is true.

## Decisions (YYYY-MM-DD, <owner>)
1. **<decision>.** <the answer, the owner's words in quotes when exact>. Why: <the reason>. (A decision added after the interview starts with its date.)

## What the agent decides alone, and where it stops
Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** …

**Stops (the piece parks for the owner):** …

**Merge:** Claude merges when every check passes. | Claude merges after the owner has looked at <what>, because <why Claude cannot check it for him>.

## Acceptance criteria
Observable from outside by someone who did not build it, and each one fails today.
- **AC-1.** <what someone sees or can do>.

## Test seams
Where the automated tests go, following the adapter's test rules. No real database, no network.

## Implementation Plan
*(slice)* One phase per fresh session, each demoable.
### Phase 1: <name>
Blocked by: <phase, or nothing>.
Demo: <what can be shown when it is done>.
- …
- Satisfies AC-n.

## Owner checks
**Before it goes live (stops the merge):** None. | <what the owner must see or do himself first, in plain words, and why Claude cannot do it for him: a key only he has, a real payment, a look only he can judge>.

**After it is live:** what the owner tries, and how. Short.

## Open questions
None at alignment. A question found later parks the piece: the `park` skill writes it here, dated, with the recommendation and what each answer leads to.

## Testing Checklist
- [ ] AC-1 …

## Phase Log
<!-- append one entry per session: date, what landed (commits), what changed in the plan, owner checks for that phase -->
```

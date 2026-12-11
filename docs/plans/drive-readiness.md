# Drive Readiness Plan

> **Plan status:** 📋 Next — written by setup; next: align. All plans: [index](README.md).

## Overview
Lo que falta para que Claude pueda hacer un trabajo completo solo (`/drive`): probar cambios en la app de verdad sin tocar los datos que usa el dueño, y tener comprobaciones automáticas en cada cambio.

- **Una base de prueba aparte** deja que Claude cree pedidos, apruebe y borre filas para probar sin tocar la base que usa el dueño.
- **Un lugar seguro para correr la app** (el servidor local apuntando a esa base de prueba) deja comprobar cada cambio en pantalla, no solo en el código.
- **CI en cada PR** (lint, tipos y build) atrapa errores antes del merge sin que nadie tenga que acordarse de correrlos.

## Current State
- **Base de prueba:** missing. `.env.local` tiene un solo `SUPABASE_URL`/`SUPABASE_SECRET_KEY`; es el único proyecto de Supabase del prototipo. El esquema y los datos de ejemplo para crear otro están en `supabase/migrations/001_primeras_tablas.sql`.
- **Login de prueba:** ready. No hay login; la app actúa como U-01 (`src/lib/tablas/usuarios.ts`).
- **Lugar seguro para correr la app:** missing. `npm run dev` funciona, pero usa la misma base.
- **CI:** missing. No hay `.github/workflows/`. Lint (`npm run lint`) y tipos (`npx next typegen && npx tsc --noEmit`) pasan en local. `npm run build` necesita leer Supabase, así que el CI necesitaría claves de una base de prueba.
- **Pruebas automáticas:** no hay. La lógica pura (`src/lib/reglas.ts`, `src/lib/tablero.ts`, `src/lib/movimientos.ts`) se podría probar sin red.

## Goals / Non-Goals
**Goals**
- (align)

**Non-Goals**
- (align)

## The picture
None: nothing visible changes.

## Decisions (YYYY-MM-DD, Fabio Porras)
None yet: align asks where the test copy of the data lives.

## What the agent decides alone, and where it stops
Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** None beyond the adapter.

**Stops (the piece parks for the owner):** crear un proyecto de Supabase o poner claves en GitHub (acciones en una cuenta externa).

**Merge:** (align)

## Acceptance criteria
(align)

## Test seams
(align)

## Implementation Plan
*(slice)*

## Owner checks
**Before it goes live (stops the merge):** (align)

**After it is live:** (align)

## Open questions
None at alignment.

## Testing Checklist
- [ ] (align)

## Phase Log

# Qué es el proyecto

**Tablero de crédito de Ferremax (prototipo).** Una bandeja para aprobar pedidos a crédito de Ferremax S.A.S., empresa ficticia de un curso que distribuye materiales eléctricos y repuestos industriales en Bogotá, Medellín y Cali (`BRIEF.md` §1).

**Para quién:** Sandra Beltrán, de Administración y cartera, que aprueba el crédito de pedidos hasta COP 20 millones (`BRIEF.md` §2). Pedidos más grandes o con una excepción los aprueba Andrés Molina, el gerente. Marcela Ríos aprueba lo mismo que Sandra. No hay login: la página siempre actúa como Sandra (`src/lib/tablas/usuarios.ts`).

**El problema que ataca:** la demora en aprobar crédito hace que los clientes cancelen pedidos grandes; el objetivo es que toda solicitud tenga respuesta en 24 horas y llegue a quien le toca (`BRIEF.md` §2).

## Áreas principales

| Pantalla | Ruta | Archivos |
|---|---|---|
| Tablero: 4 columnas (Falta un dato → Aprobar → Aprobados / Rechazados), filtro «Le toca a», arrastrar para aprobar o rechazar | `/` | `src/app/page.tsx`, `src/components/tablero/tablero.tsx`, `src/lib/tablero.ts` |
| Detalle de un pedido (modal sobre el tablero, o página completa al recargar) | `/pedido/[id]` | `src/app/@modal/(.)pedido/[id]/page.tsx`, `src/app/pedido/[id]/page.tsx`, `src/components/tablero/detalle-pedido.tsx` |
| Agregar pedido (y cliente nuevo) | `/pedido/nuevo` | `src/components/tablero/nuevo-pedido.tsx`, `src/lib/nuevo-pedido.ts` |
| Datos: las 4 tablas y cómo se conectan | `/datos` | `src/components/datos/ver-tablas.tsx` |
| Reglas: de dónde sale cada decisión y lo que no tiene regla escrita | `/reglas` | `src/app/reglas/page.tsx`, `src/lib/reglas.ts` |

## Datos

Datos de ejemplo, inventados (`BRIEF.md` §6), en una base Supabase: 3 usuarios, 12 clientes, 12 pedidos y las aprobaciones que se van guardando. Detalle de cada tabla y sus candados en `DATOS.md`.

## Dónde corre

Solo local (`npm run dev`, http://localhost:3000). URL pública: not found.

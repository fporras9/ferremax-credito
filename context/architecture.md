# Arquitectura

## Stack

Next.js 16.4.6 con App Router, `cacheComponents` y `partialPrefetching` (`next.config.ts`); React 19.3; TypeScript; Tailwind 4 (`src/app/globals.css`); `@dnd-kit/react` para arrastrar; Supabase (`@supabase/supabase-js`) solo en el servidor.

## Carpetas

```
src/
  app/                 páginas: / , /datos, /reglas, /pedido/[id], /pedido/nuevo
    @modal/            rutas interceptadas: el detalle y «Agregar pedido» se abren en modal
    layout.tsx         encabezado + <DatosDeLaBase> envuelve todas las páginas
  components/
    datos-de-la-base.tsx  lee las tablas (servidor) y las pasa a <ProveedorTablas>; si la base falla, pantalla simple
    tablero/           tablero, tarjetas, detalle, nuevo pedido, marcas visuales
    datos/             página Datos
    ui/                componentes base (shadcn)
  lib/
    tablas/            tipos de las 4 tablas, completar() y pedidosCompletos()
    base.ts            conexión Supabase (server-only) y traducción snake_case ↔ camelCase
    datos.ts           lectura con "use cache" + cacheTag("tablas") (server-only)
    acciones.ts        Server Actions que escriben: decidir, cambiarCartera, marcarEnviado, crearPedido
    en-pantalla.tsx    cliente: useTablas(), useGuardando(), useAcciones() con useOptimistic
    reglas.ts          reglas del brief: clasificar(), PENDIENTES, PASOS (lógica pura)
    tablero.ts         columna, responsable y acción de cada tarjeta (lógica pura)
    movimientos.ts     qué se puede arrastrar y a dónde (lógica pura; también lo usa el servidor)
    nuevo-pedido.ts    formulario «Agregar pedido»: borrador → filas nuevas (lógica pura)
supabase/migrations/   esquema SQL de las 4 tablas, permisos y datos de ejemplo
```

## Modelo de datos

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

Postgres en Supabase, esquema `public`, definido en `supabase/migrations/001_primeras_tablas.sql`. Los id (`C-013`, `E-013`, `A-001`) salen de secuencias; `aprobaciones.fecha` es `now()`; `aprobaciones.pedido_id` es `unique` (un pedido se decide una vez). RLS activo sin políticas y permisos solo para `service_role`. Campos y candados en `DATOS.md`. Las migraciones se aplican a mano en Supabase → SQL Editor (README § «La base de datos»).

## Cómo fluye una petición

**Leer.** `src/app/layout.tsx` renderiza `<DatosDeLaBase>` (`src/components/datos-de-la-base.tsx`), que llama a `obtenerTablas()` (`src/lib/datos.ts`, cacheada con la etiqueta `tablas`), que llama a `leerTablasDeLaBase()` (`src/lib/base.ts`). Las tablas pasan a `<ProveedorTablas>` (`src/lib/en-pantalla.tsx`) y cada pantalla las lee con `useTablas()` y las cruza con `completar()`. Las reglas (`clasificar()` → `tarjetaDe()`) deciden la columna de cada pedido; nada de eso se guarda.

**Escribir.** Una pantalla llama a `useAcciones().decidir(...)` (o las otras). `useOptimistic` muestra el cambio con «Guardando…»; la Server Action de `src/lib/acciones.ts` revisa (en `decidir`, con las mismas reglas de `src/lib/movimientos.ts` y datos sin caché), escribe en Supabase y llama a `updateTag("tablas")`. La respuesta de la acción trae la página ya rerenderizada; si la base dijo que no, la pantalla vuelve atrás y muestra `{ ok: false, mensaje }`.

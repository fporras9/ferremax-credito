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
    tiempo.ts          el único reloj: horas y días esperando desde pedidos.entro_el y «ahora» (lógica pura)
    movimientos.ts     qué se puede arrastrar y a dónde (lógica pura; también lo usa el servidor)
    nuevo-pedido.ts    formulario «Agregar pedido»: borrador → filas nuevas (lógica pura)
supabase/migrations/   esquema SQL de las 4 tablas, permisos y datos de ejemplo (001); fecha de entrada de los pedidos (002)
pruebas/registrar.mjs  deja que `node --test` corra los .ts de src/ (imports sin extensión y `@/`)
```

## Modelo de datos

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

Postgres en Supabase, esquema `public`, definido en `supabase/migrations/001_primeras_tablas.sql` y `002_fecha_de_entrada.sql` (agrega `pedidos.entro_el`, default `now()`; `horas_esperando` queda sin usar). Los id (`C-013`, `E-013`, `A-001`) salen de secuencias; `aprobaciones.fecha` es `now()`; `aprobaciones.pedido_id` es `unique` (un pedido se decide una vez). RLS activo sin políticas y permisos solo para `service_role`. Campos y candados en `DATOS.md`. Las migraciones se aplican a mano en Supabase → SQL Editor (README § «La base de datos»).

## Cómo fluye una petición

**Leer.** `src/app/layout.tsx` renderiza `<DatosDeLaBase>` (`src/components/datos-de-la-base.tsx`), que llama a `obtenerLectura()` (`src/lib/datos.ts`, cacheada con la etiqueta `tablas`; devuelve las tablas y la hora en que se leyeron, `leidasEl`), que llama a `leerTablasDeLaBase()` (`src/lib/base.ts`). Las tablas pasan a `<ProveedorTablas>` (`src/lib/en-pantalla.tsx`) y cada pantalla las lee con `useTablas()` y las cruza con `completar()`. Las reglas (`clasificar()` → `tarjetaDe()`) deciden la columna de cada pedido; nada de eso se guarda.

**Escribir.** Una pantalla llama a `useAcciones().decidir(...)` (o las otras). `useOptimistic` muestra el cambio con «Guardando…»; la Server Action de `src/lib/acciones.ts` revisa (en `decidir`, con las mismas reglas de `src/lib/movimientos.ts` y datos sin caché), escribe en Supabase y llama a `updateTag("tablas")`. La respuesta de la acción trae la página ya rerenderizada; si la base dijo que no, la pantalla vuelve atrás y muestra `{ ok: false, mensaje }`.

## El tiempo de espera

Cada pedido guarda cuándo entró a la bandeja (`pedidos.entro_el`). Las horas y días esperando, las marcas «! Pasó 24 horas» / «!! Pasó 48 horas» y el orden de la bandeja salen de `esperaDesde(entroEl, ahora)` en `src/lib/tiempo.ts`; `clasificar()`, `tarjetaDe()` y `armarTablero()` reciben `ahora` (milisegundos) como argumento. En pantalla, `useAhora()` (`src/lib/en-pantalla.tsx`) da la hora: en el servidor y al hidratar es la hora en que se leyeron las tablas (`obtenerLectura()` en `src/lib/datos.ts`, en la misma entrada de caché), para que el HTML coincida; después es el reloj del navegador, que avanza cada minuto. En el servidor (`decidir`, `crearPedido`) se usa `Date.now()`. «Agregar pedido» manda las horas del campo de demostración y `crearPedido` guarda `entro_el = Date.now() − esas horas` con `fechaDeEntrada()` (`src/lib/tiempo.ts`): la fecha que arma el navegador solo sirve para la vista previa, así un reloj atrasado no hace nacer un pedido con horas.

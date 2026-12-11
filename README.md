# Tablero de crédito · Ferremax (prototipo)

Un tablero para aprobar pedidos a crédito. Muestra quién tiene que aprobar cada pedido, en qué paso va y por qué.

**Es un prototipo, con base de datos.** Los datos son de ejemplo, pero viven en una base de datos (Supabase): lo que muevas, apruebes, rechaces o crees **se queda aunque recargues la página**.

## Cómo tenerlo en tu computador

### Lo que necesitas antes

- [Node.js](https://nodejs.org) 20 o más nuevo (la versión «LTS»). Para correr las pruebas (`npm test`) hace falta 22.18 o más nuevo.
- [Git](https://git-scm.com/downloads).
- Una cuenta en [GitHub](https://github.com).

### 1. Haz tu propia copia en GitHub («fork»)

Así tienes un repositorio tuyo, donde puedes cambiar lo que quieras sin tocar el original.

1. Entra a <https://github.com/Lfrancos/mi-prototipo>.
2. Arriba a la derecha, botón **Fork** → **Create fork**.
3. Ahora tienes `https://github.com/TU-USUARIO/mi-prototipo`.

### 2. Bájala a tu computador («clonar»)

En la terminal (en Windows, PowerShell):

```bash
git clone https://github.com/TU-USUARIO/mi-prototipo.git
cd mi-prototipo
```

Cambia `TU-USUARIO` por tu usuario de GitHub.

Luego pásate a la versión de la sesión. Es fija: no cambia aunque el original siga avanzando.

```bash
git remote add original https://github.com/Lfrancos/mi-prototipo.git
git fetch original tag sesion-1
git switch -c mi-trabajo sesion-1
git push -u origin mi-trabajo
```

Trabajas en tu rama `mi-trabajo`.

### 3. Ábrelo

```bash
npm install
npm run dev
```

Antes de `npm run dev`, crea el archivo `.env.local` con las claves de tu proyecto de Supabase (ver «La base de datos» más abajo).

Abre <http://localhost:3000>. `npm install` solo se hace la primera vez.

### 4. Guarda tus cambios en tu GitHub

Cuando cambies algo y quieras guardarlo:

```bash
git add .
git commit -m "Qué cambié, en pocas palabras"
git push
```

Se sube a tu copia, no al original.

> **Solo quiero mirarlo, sin GitHub:** en la página del repositorio, botón verde **Code** → **Download ZIP**. Descomprime la carpeta, ábrela en la terminal y sigue el paso 3. Así no puedes guardar cambios en GitHub.

## Qué hay en pantalla

| Menú | Qué muestra |
|---|---|
| **Tablero** | Los pedidos en 4 columnas: Falta un dato → Aprobar → Aprobados / Rechazados. Arrastra una tarjeta para aprobarla o rechazarla. |
| **Datos** | Las 4 tablas de donde sale todo, y cómo se conectan. |
| **Reglas** | De dónde sale cada decisión. Todo viene de [BRIEF.md](BRIEF.md). |

## Las 4 tablas

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

| Tabla | Qué guarda | Tipo en el código |
|---|---|---|
| `usuarios` | Quién decide: Sandra, Marcela, Andrés. | [src/lib/tablas/usuarios.ts](src/lib/tablas/usuarios.ts) |
| `clientes` | Cupo, plazo, NIT, cartera vencida. Un cliente, una fila. | [src/lib/tablas/clientes.ts](src/lib/tablas/clientes.ts) |
| `pedidos` | Cada pedido, con `clienteId` para saber de quién es. | [src/lib/tablas/pedidos.ts](src/lib/tablas/pedidos.ts) |
| `aprobaciones` | Quién aprobó o rechazó qué pedido, y cuándo. Empieza vacía. | [src/lib/tablas/aprobaciones.ts](src/lib/tablas/aprobaciones.ts) |

Los datos viven en la base (`public.usuarios`, `public.clientes`…). Los archivos de `src/lib/tablas/` solo dicen la forma de cada fila. Todos los datos son inventados.

## Dónde está cada cosa

```
src/
  lib/
    tablas/        ← la forma de las 4 tablas (solo tipos)
    base.ts        ← la conexión con la base (solo servidor) y la traducción snake_case ↔ camelCase
    datos.ts       ← lo que el servidor lee de la base para armar las páginas (con caché)
    acciones.ts    ← lo que cambia una persona: aprobar, cartera, mensaje, crear pedido (Server Actions)
    en-pantalla.tsx ← las tablas en el navegador: useTablas() y el «Guardando…»
    reglas.ts      ← las reglas del brief (quién aprueba, qué falta)
    tablero.ts     ← en qué columna cae cada pedido
    tiempo.ts      ← cuántas horas lleva esperando cada pedido, desde su fecha de entrada
  app/             ← las páginas: /, /datos, /reglas, /pedido/[id], /pedido/nuevo
  components/      ← lo que se ve
```

## La base de datos

Las 4 tablas viven en Supabase. Se crean con [supabase/migrations/001_primeras_tablas.sql](supabase/migrations/001_primeras_tablas.sql) y después [supabase/migrations/002_fecha_de_entrada.sql](supabase/migrations/002_fecha_de_entrada.sql), en ese orden (Supabase → SQL Editor → Run). La 002 agrega la fecha de entrada de cada pedido; sin ella el tablero carga pero las horas de espera salen mal y no se pueden agregar pedidos.

Las claves van en `.env.local`, que no se sube a GitHub:

```
SUPABASE_URL=https://TU-PROYECTO.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```

La clave es la **secreta** (Supabase → Project Settings → API Keys → Secret keys), no la «publishable». Solo la usa el servidor: el navegador nunca habla directo con la base.

Qué cambió al conectarla:

- `src/lib/acciones.ts`: cada acción (aprobar, rechazar, cartera vencida, mensaje enviado, crear pedido) escribe en la base. Antes de guardar una decisión, el servidor revisa las mismas reglas del tablero.
- `src/lib/datos.ts`: lee las 4 tablas de la base, con caché. Cada acción limpia esa caché, así lo nuevo se ve sin recargar.
- Los id nuevos (E-013, C-013, A-001) y la fecha de cada decisión los pone la base. Un pedido solo se decide una vez.

Las pantallas y las reglas no cambiaron. Lo que muevas se queda aunque recargues.

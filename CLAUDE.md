@AGENTS.md

# mi-prototipo

Lee [BRIEF.md](BRIEF.md) antes de hacer cualquier cambio. Es el contexto de este proyecto.

- Los datos viven en una base de datos (Supabase), en 4 tablas de `public` (usuarios, clientes, pedidos, aprobaciones). Siguen siendo datos de ejemplo y se marcan en pantalla como «datos de ejemplo». `src/lib/tablas/` solo trae los tipos de cada fila.
- Los cambios se guardan en la base y no se borran al recargar. Cada cambio es una Server Action en `src/lib/acciones.ts`; la lectura está en `src/lib/datos.ts` (con caché, etiqueta `tablas`, que cada acción limpia con `updateTag`).
- La conexión vive solo en el servidor (`src/lib/base.ts`, con `import "server-only"`), con `SUPABASE_URL` y `SUPABASE_SECRET_KEY` de `.env.local`. Ninguna clave llega al navegador y el navegador nunca habla directo con la base. Ese mismo archivo es el único que traduce los campos de snake_case (base) a camelCase (código).
- Los id nuevos (E-013, C-013, A-001) y la fecha de cada decisión los pone la base. No se crean, cambian ni borran tablas o campos desde el código. Sin localStorage, sin escribir archivos en el servidor y sin otros sistemas externos.
- Un dato vive en una sola tabla. Para juntar tablas se usa `completar()` en `src/lib/tablas/index.ts`.
- No inventes reglas que el brief no trae. Lo que falte se muestra en pantalla como pendiente.

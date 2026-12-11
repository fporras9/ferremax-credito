# DATOS.md · Prototipo de aprobación de crédito de Ferremax

Ruta Ferremax de Fabio Porras · S09 Producto · 8 dic 2026.
Todo es de ejemplo: Ferremax es un caso ficticio del curso y los 12 pedidos están inventados (BRIEF.md, sección 6). Valores en millones de COP.

## Cómo se conectan las tablas

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

- Un cliente tiene muchos pedidos.
- Un pedido tiene como mucho una aprobación (o ninguna, mientras espera).
- Cada aprobación la hizo un usuario.

## Las tablas

### usuarios

Una fila es una persona que usa el sistema o que decide créditos. Hoy son 3: Sandra Beltrán, Marcela Ríos y Andrés Molina.

| Campo | Qué es | Candado |
|---|---|---|
| id | U-01, U-02… | Único y obligatorio |
| nombre | Nombre de la persona | Obligatorio |
| iniciales | Para el avatar en pantalla | Obligatorio |
| rol | Cargo en Ferremax | Obligatorio |
| aprueba | Qué puede aprobar, en palabras («Hasta COP 20 millones») | Obligatorio |

Se conecta con: aprobaciones (quién decidió).

### clientes

Una fila es un cliente del maestro de clientes. Aparece una sola vez, aunque tenga muchos pedidos.

| Campo | Qué es | Candado |
|---|---|---|
| id | C-001, C-002… | Único y obligatorio; lo pone la base |
| nombre | Razón social de ejemplo | Obligatorio |
| cupo | Cupo de crédito, en millones | Puede estar vacío (= sin cupo en el maestro); si tiene valor, no es negativo |
| plazo_dias | Plazo de crédito en días | Puede estar vacío (= sin plazo); si tiene valor, mayor que 0 |
| tiene_nit | Si el cliente tiene NIT en el maestro | Obligatorio (sí o no) |
| cartera_vencida | Si tiene facturas vencidas. Lo confirma Sandra Beltrán | Obligatorio (sí o no) |
| abiertos_fuera | Valor de otros pedidos a crédito abiertos que no están en la bandeja | Obligatorio; no negativo |

Se conecta con: pedidos (un cliente, muchos pedidos).

### pedidos

Una fila es un pedido a crédito que espera aprobación.

| Campo | Qué es | Candado |
|---|---|---|
| id | E-001, E-002… | Único y obligatorio; lo pone la base (el próximo es E-013) |
| cliente_id | A qué cliente pertenece | Obligatorio; se elige de la tabla clientes |
| sede | Sede que despacha | Obligatorio; lista cerrada: Bogotá, Medellín, Cali |
| valor | Valor del pedido, en millones | Obligatorio; mayor que 0 |
| horas_esperando | Ya no se usa (migración 002). Eran las horas fijas contra una fecha de corte; se deja en la base sin borrar | Obligatorio; no negativo |
| entro_el | Fecha y hora en que el pedido entró a la bandeja. De aquí salen las horas que lleva esperando | Obligatorio; si no se manda, la base pone la hora del momento |
| mensaje_enviado | Sandra marcó como enviado el mensaje a quien debe aprobar | Obligatorio (sí o no) |
| origen | «prototipo» si lo creó alguien con «Agregar pedido»; vacío si es dato de ejemplo | Lista cerrada: vacío o «prototipo» |

Se conecta con: clientes (su cliente) y aprobaciones (su decisión, si ya la tiene).

### aprobaciones

Una fila es una decisión sobre un pedido: aprobado o rechazado. Empieza vacía.

| Campo | Qué es | Candado |
|---|---|---|
| id | A-001, A-002… | Único y obligatorio; lo pone la base |
| pedido_id | Qué pedido se decidió | Obligatorio; se elige de la tabla pedidos; **único: un pedido solo se decide una vez** |
| usuario_id | Quién decidió | Obligatorio; se elige de la tabla usuarios |
| decision | Qué se decidió | Obligatorio; lista cerrada: aprobado, rechazado |
| fecha | Cuándo se decidió | Obligatorio; la pone la base |

Se conecta con: pedidos y usuarios.

## Las cuatro acciones que escriben datos

Están en `src/lib/acciones.ts`. Son Server Actions: corren en el servidor, escriben en Supabase y la clave secreta nunca llega al navegador.

| Acción | Qué hace | Tabla donde escribe |
|---|---|---|
| decidir | Aprueba o rechaza un pedido | aprobaciones (agrega una fila) |
| cambiarCartera | Cambia «cartera vencida» de un cliente | clientes (cambia un campo) |
| marcarEnviado | Marca que se envió el mensaje a quien debe aprobar | pedidos (cambia un campo) |
| crearPedido | Agrega un pedido y, si el cliente es nuevo, también el cliente | pedidos y, a veces, clientes |

Arrastrar una tarjeta no cambia «el estado del pedido»: agrega una fila en aprobaciones. La columna de cada tarjeta la calculan las reglas (`src/lib/reglas.ts`) con los datos de las tablas.

## Quién puede ver y cambiar

Desde afuera nadie entra: la base tiene RLS activo sin políticas y no da permisos a `anon` ni `authenticated` (la clave publicable). Solo el servidor del prototipo, con la clave secreta, lee y escribe. Dentro del prototipo no hay login: quien abre la página ve todo y actúa como Sandra Beltrán (U-01).

- **usuarios:** la ve cualquiera que abra el prototipo. Nadie la cambia desde la app; solo se cambia en Supabase.
- **clientes:** la ve cualquiera que abra el prototipo. Desde la app se cambia «cartera vencida» y se agregan clientes nuevos con «Agregar pedido».
- **pedidos:** la ve cualquiera que abra el prototipo. Desde la app se agregan pedidos y se marca «mensaje enviado».
- **aprobaciones:** la ve cualquiera que abra el prototipo. Desde la app se agrega una fila por pedido, siempre a nombre de U-01; nadie la cambia ni la borra desde la app, y la base no deja decidir dos veces el mismo pedido.

## Antes de usar datos reales

- **Login:** hoy no hay inicio de sesión y todos actúan como Sandra Beltrán. Cada persona debe entrar con su propia cuenta, y `usuario_id` debe salir de esa cuenta, no de un valor fijo.
- **Permisos por persona:** hoy el servidor revisa las reglas del tablero, pero no quién está decidiendo. Falta que la base o el servidor solo dejen aprobar a quien le toca (Sandra o Marcela hasta COP 20 millones; Andrés lo demás) y que cada persona vea solo lo que necesita.
- **Respaldo:** hoy no hay copia de seguridad configurada ni probada. Falta activar los respaldos de Supabase y probar una vez que se puede restaurar.

## La revisión con tres preguntas

1. **Si cambio un dato, ¿lo cambio en un solo lugar?** Casi siempre sí: el cupo y la cartera viven solo en clientes, y la decisión solo en aprobaciones. Falla en dos campos: `usuarios.aprueba` repite en palabras la regla que vive en `src/lib/reglas.ts`, y `clientes.abiertos_fuera` es un total que debería salir de sumar los pedidos abiertos.
2. **¿Puedo guardar una cosa sin inventarme otra?** Sí. Un pedido necesita un cliente que exista; si el cliente es nuevo, `crearPedido` lo crea primero. Una aprobación necesita un pedido y un usuario que existan.
3. **Si borro una cosa, ¿pierdo otra que no quería borrar?** No, si la base no deja borrar: un cliente con pedidos no se puede borrar, y un pedido con aprobación tampoco. Así no se pierde el registro de quién decidió.

## Lo que falta

Campos que hoy se guardan y deberían calcularse:

- **horas_esperando** ya no se lee: desde la migración 002 el tiempo sale de `entro_el`. Queda en la base hasta que alguien decida borrarlo.
- **abiertos_fuera** debería calcularse con los pedidos a crédito abiertos del cliente (no entregados ni cancelados), cuando esos pedidos vivan en la base.
- **usuarios.aprueba** es un texto para la pantalla; la regla de quién aprueba qué debería vivir en un solo lugar.
- **iniciales** se puede sacar del nombre.

Sin regla escrita (BRIEF.md): qué pasa con un pedido rechazado y con qué criterio se rechaza.

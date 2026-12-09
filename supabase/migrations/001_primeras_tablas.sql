-- 001 · Primeras tablas del prototipo de crédito de Ferremax (S09).
-- Las mismas 4 tablas de src/lib/tablas, con los candados de DATOS.md.
-- Datos de ejemplo, inventados (BRIEF.md, sección 6). Valores en millones de COP.

-- Numeración de los ID nuevos: el próximo cliente es C-013, el próximo pedido E-013
-- y la primera aprobación A-001. Las secuencias no repiten aunque dos personas creen a la vez.
create sequence public.clientes_seq start 13;
create sequence public.pedidos_seq start 13;
create sequence public.aprobaciones_seq start 1;

create table public.usuarios (
  id        text primary key,
  nombre    text not null,
  iniciales text not null,
  rol       text not null,
  aprueba   text not null
);

create table public.clientes (
  id              text primary key default ('C-' || lpad(nextval('public.clientes_seq')::text, 3, '0')),
  nombre          text not null,
  cupo            numeric check (cupo is null or cupo >= 0),
  plazo_dias      integer check (plazo_dias is null or plazo_dias > 0),
  tiene_nit       boolean not null default true,
  cartera_vencida boolean not null default false,
  abiertos_fuera  numeric not null default 0 check (abiertos_fuera >= 0)
);

create table public.pedidos (
  id              text primary key default ('E-' || lpad(nextval('public.pedidos_seq')::text, 3, '0')),
  cliente_id      text not null references public.clientes (id) on delete restrict,
  sede            text not null check (sede in ('Bogotá', 'Medellín', 'Cali')),
  valor           numeric not null check (valor > 0),
  horas_esperando integer not null default 0 check (horas_esperando >= 0),
  mensaje_enviado boolean not null default false,
  origen          text check (origen is null or origen = 'prototipo')
);

create table public.aprobaciones (
  id         text primary key default ('A-' || lpad(nextval('public.aprobaciones_seq')::text, 3, '0')),
  pedido_id  text not null unique references public.pedidos (id) on delete restrict,
  usuario_id text not null references public.usuarios (id) on delete restrict,
  decision   text not null check (decision in ('aprobado', 'rechazado')),
  fecha      timestamptz not null default now()
);

-- Nadie entra a la base desde el navegador: RLS activo y ninguna política.
alter table public.usuarios     enable row level security;
alter table public.clientes     enable row level security;
alter table public.pedidos      enable row level security;
alter table public.aprobaciones enable row level security;

-- Solo el servidor (service_role) lee y escribe.
revoke all on public.usuarios, public.clientes, public.pedidos, public.aprobaciones from anon, authenticated;
grant select, insert, update, delete on public.usuarios, public.clientes, public.pedidos, public.aprobaciones to service_role;
revoke all on sequence public.clientes_seq, public.pedidos_seq, public.aprobaciones_seq from anon, authenticated;
grant usage, select on sequence public.clientes_seq, public.pedidos_seq, public.aprobaciones_seq to service_role;

-- Datos de ejemplo (los mismos del código).
insert into public.usuarios (id, nombre, iniciales, rol, aprueba) values
  ('U-01', 'Sandra Beltrán', 'SB', 'Administración y cartera', 'Hasta COP 20 millones'),
  ('U-02', 'Marcela Ríos',   'MR', 'Jefa de operaciones',      'Hasta COP 20 millones'),
  ('U-03', 'Andrés Molina',  'AM', 'Gerente general',          'Más de COP 20 millones y excepciones');

insert into public.clientes (id, nombre, cupo, plazo_dias, tiene_nit, cartera_vencida, abiertos_fuera) values
  ('C-001', 'Constructora Ejemplo A',  30,   30,   true,  false, 5),
  ('C-002', 'Eléctricos Ejemplo B',    40,   30,   true,  false, 10),
  ('C-003', 'Minera Ejemplo C',        120,  45,   true,  false, 20),
  ('C-004', 'Constructora Ejemplo D',  200,  45,   true,  false, 30),
  ('C-005', 'Industria Ejemplo E',     15,   30,   true,  false, 8),
  ('C-006', 'Contratista Ejemplo F',   25,   30,   true,  true,  0),
  ('C-007', 'Industria Ejemplo G',     20,   null, true,  false, 0),
  ('C-008', 'Contratista Ejemplo H',   null, 30,   true,  false, 0),
  ('C-009', 'Constructora Ejemplo I',  10,   30,   false, false, 0),
  ('C-010', 'Minera Ejemplo J',        60,   45,   true,  false, 0),
  ('C-011', 'Eléctricos Ejemplo K',    10,   30,   true,  false, 2),
  ('C-012', 'Industria Ejemplo L',     50,   30,   true,  false, 30);

insert into public.pedidos (id, cliente_id, sede, valor, horas_esperando, mensaje_enviado) values
  ('E-001', 'C-001', 'Bogotá',   4.2,  6,  false),
  ('E-002', 'C-002', 'Medellín', 12.5, 30, false),
  ('E-003', 'C-003', 'Cali',     48.0, 20, false),
  ('E-004', 'C-004', 'Bogotá',   85.0, 52, false),
  ('E-005', 'C-005', 'Medellín', 9.0,  10, false),
  ('E-006', 'C-006', 'Cali',     3.1,  26, false),
  ('E-007', 'C-007', 'Bogotá',   6.8,  3,  false),
  ('E-008', 'C-008', 'Medellín', 7.5,  15, false),
  ('E-009', 'C-009', 'Cali',     2.2,  40, false),
  ('E-010', 'C-010', 'Bogotá',   20.0, 12, false),
  ('E-011', 'C-011', 'Medellín', 1.6,  47, false),
  ('E-012', 'C-012', 'Cali',     18.0, 2,  false);

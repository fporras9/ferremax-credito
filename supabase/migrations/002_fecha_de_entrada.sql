-- 002 · Fecha de entrada de cada pedido (plan docs/plans/dias-esperando.md, fase 1).
--
-- El tiempo de espera deja de ser un número fijo de horas (horas_esperando) y sale de la
-- fecha y hora en que el pedido entró a la bandeja (entro_el). Las horas suben solas.
--
-- Qué hace:
--   1. Agrega a public.pedidos el campo entro_el (fecha y hora con zona).
--   2. A cada pedido que ya existe y no tiene fecha le pone «ahora menos sus horas_esperando»,
--      así el tablero arranca igual que hoy (E-004 en 52 h, E-011 en 47 h) y después envejece.
--   3. Los pedidos nuevos entran con la hora del momento (default now()), y el campo queda obligatorio.
--
-- Qué NO hace: no borra ni cambia horas_esperando ni ningún otro dato o campo. horas_esperando
-- se queda en la base, solo que el código ya no lo lee.
--
-- Se puede correr dos veces: la segunda vez no cambia nada (el campo ya existe y todos los
-- pedidos ya tienen fecha). La corre el dueño en Supabase → SQL Editor, primero en una base
-- de prueba y después en la real, antes del merge (decisiones 7, 8 y 10 del plan).

begin;

alter table public.pedidos add column if not exists entro_el timestamptz;

update public.pedidos
   set entro_el = now() - make_interval(hours => horas_esperando)
 where entro_el is null;

alter table public.pedidos alter column entro_el set default now();
alter table public.pedidos alter column entro_el set not null;

commit;

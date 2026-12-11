import "server-only"

// LA CONEXIÓN CON LA BASE DE DATOS (Supabase). Solo vive en el servidor:
// las claves nunca llegan al navegador y el navegador nunca habla directo con la base.
//
// Este es el único archivo que traduce: en la base los campos van en snake_case (plazo_dias)
// y en el código en camelCase (plazoDias).

import { createClient } from "@supabase/supabase-js"

import type { Aprobacion, Cliente, Decision, FilasNuevas, Pedido, Sede, Tablas, Usuario } from "./tablas"

/** Si la base tarda más que esto, se da por caída. */
const ESPERA_MS = 10_000

function conectar() {
  const url = process.env.SUPABASE_URL
  const clave = process.env.SUPABASE_SECRET_KEY
  if (!url || !clave) throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local")
  return createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (entrada, opciones) => fetch(entrada, { ...opciones, signal: AbortSignal.timeout(ESPERA_MS) }) },
  })
}

let conexion: ReturnType<typeof conectar> | null = null
export function base() {
  conexion ??= conectar()
  return conexion
}

/* ---------- Filas tal como están en la base ---------- */

type FilaUsuario = { id: string; nombre: string; iniciales: string; rol: string; aprueba: string }
type FilaCliente = {
  id: string
  nombre: string
  cupo: number | string | null
  plazo_dias: number | null
  tiene_nit: boolean
  cartera_vencida: boolean
  abiertos_fuera: number | string
}
type FilaPedido = {
  id: string
  cliente_id: string
  sede: string
  valor: number | string
  /** Ya no se usa: el tiempo sale de entro_el (migración 002). Se deja en la base sin borrar. */
  horas_esperando?: number
  entro_el: string
  mensaje_enviado: boolean
  origen: string | null
}
type FilaAprobacion = { id: string; pedido_id: string; usuario_id: string; decision: string; fecha: string }

/* ---------- De la base al código ---------- */

// Los campos numeric pueden llegar como texto: se pasan a número.
const num = (v: number | string) => Number(v)

export const deLaBase = {
  usuario: (f: FilaUsuario): Usuario => ({ id: f.id, nombre: f.nombre, iniciales: f.iniciales, rol: f.rol, aprueba: f.aprueba }),
  cliente: (f: FilaCliente): Cliente => ({
    id: f.id,
    nombre: f.nombre,
    cupo: f.cupo === null ? null : num(f.cupo),
    plazoDias: f.plazo_dias,
    tieneNit: f.tiene_nit,
    carteraVencida: f.cartera_vencida,
    abiertosFuera: num(f.abiertos_fuera),
  }),
  pedido: (f: FilaPedido): Pedido => ({
    id: f.id,
    clienteId: f.cliente_id,
    sede: f.sede as Sede,
    valor: num(f.valor),
    entroEl: f.entro_el,
    mensajeEnviado: f.mensaje_enviado,
    ...(f.origen === "prototipo" ? { origen: "prototipo" as const } : {}),
  }),
  aprobacion: (f: FilaAprobacion): Aprobacion => ({
    id: f.id,
    pedidoId: f.pedido_id,
    usuarioId: f.usuario_id,
    decision: f.decision as Decision,
    fecha: f.fecha,
  }),
}

/* ---------- Del código a la base (sin id: lo pone la base) ---------- */

export const aLaBase = {
  cliente: (c: NonNullable<FilasNuevas["cliente"]>) => ({
    nombre: c.nombre,
    cupo: c.cupo,
    plazo_dias: c.plazoDias,
    tiene_nit: c.tieneNit,
    cartera_vencida: c.carteraVencida,
    abiertos_fuera: c.abiertosFuera,
  }),
  pedido: (p: FilasNuevas["pedido"]) => ({
    cliente_id: p.clienteId,
    sede: p.sede,
    valor: p.valor,
    entro_el: p.entroEl,
    mensaje_enviado: p.mensajeEnviado,
    origen: "prototipo",
  }),
  aprobacion: (a: Omit<Aprobacion, "id" | "fecha">) => ({
    pedido_id: a.pedidoId,
    usuario_id: a.usuarioId,
    decision: a.decision,
  }),
  campos: {
    carteraVencida: "cartera_vencida",
    mensajeEnviado: "mensaje_enviado",
  },
} as const

/* ---------- Leer las 4 tablas ---------- */

/** Lee las 4 tablas, sin caché. Si la base no responde, lanza un error. */
export async function leerTablasDeLaBase(): Promise<Tablas> {
  const db = base()
  const [u, c, p, a] = await Promise.all([
    db.from("usuarios").select("*").order("id"),
    db.from("clientes").select("*").order("id"),
    db.from("pedidos").select("*").order("id"),
    db.from("aprobaciones").select("*").order("id"),
  ])
  const error = u.error ?? c.error ?? p.error ?? a.error
  if (error) throw new Error(`La base de datos no respondió: ${error.message}`)
  return {
    usuarios: (u.data as FilaUsuario[]).map(deLaBase.usuario),
    clientes: (c.data as FilaCliente[]).map(deLaBase.cliente),
    pedidos: (p.data as FilaPedido[]).map(deLaBase.pedido),
    aprobaciones: (a.data as FilaAprobacion[]).map(deLaBase.aprobacion),
  }
}

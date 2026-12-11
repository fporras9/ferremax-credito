// Las 4 tablas juntas, y cómo se conectan.
//
//   clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
//
// Un cliente tiene muchos pedidos. Un pedido tiene como mucho una aprobación.
// Cada aprobación la hizo un usuario.

// Los datos viven en la base de datos. Estos archivos solo traen la forma de cada fila.

import type { Aprobacion, Decision } from "./aprobaciones"
import type { Cliente } from "./clientes"
import type { Pedido, Sede } from "./pedidos"
import type { Usuario } from "./usuarios"

export type { Aprobacion, Cliente, Decision, Pedido, Sede, Usuario }
export { SEDES } from "./pedidos"
export { USUARIO_ACTUAL } from "./usuarios"

export type Tablas = {
  usuarios: Usuario[]
  clientes: Cliente[]
  pedidos: Pedido[]
  aprobaciones: Aprobacion[]
}

/** Las tablas vacías: lo que hay antes de leer la base. */
export const TABLAS_VACIAS: Tablas = { usuarios: [], clientes: [], pedidos: [], aprobaciones: [] }

/** Lo nuevo que trae «Agregar pedido»: un pedido y, si el cliente es nuevo, también el cliente. Los id los pone la base. */
export type FilasNuevas = {
  /** null = el pedido es de un cliente que ya existe (pedido.clienteId). */
  cliente: Omit<Cliente, "id"> | null
  pedido: Omit<Pedido, "id">
  /** Horas del campo de demostración. El servidor pone `entroEl` con su reloj desde aquí; `pedido.entroEl` solo sirve para verlo antes de guardar. */
  horasEsperando: number
}

/** Un pedido con los datos de su cliente y su aprobación: lo que necesitan las reglas y la pantalla. */
export type PedidoCompleto = {
  id: string
  clienteId: string
  /** Nombre del cliente. */
  cliente: string
  sede: Sede
  valor: number
  /** Cuándo entró a la bandeja (ISO). Las horas esperando se calculan con src/lib/tiempo.ts. */
  entroEl: string
  mensajeEnviado: boolean
  origen?: "prototipo"
  cupo: number | null
  /** Otros pedidos a crédito abiertos del mismo cliente, en millones. */
  otrosAbiertos: number
  plazoDias: number | null
  tieneNit: boolean
  carteraVencida: boolean
  decision: Decision | null
  decididoPor: Usuario | null
}

/**
 * Cruza las tablas para un pedido (en SQL sería un JOIN).
 * «Otros abiertos» = lo abierto fuera de la bandeja + los demás pedidos del mismo cliente en la bandeja.
 * Un pedido rechazado no cuenta como abierto (ver «Sin regla escrita» en /reglas).
 */
export function completar(pedido: Pedido, t: Tablas): PedidoCompleto {
  const cliente = t.clientes.find((c) => c.id === pedido.clienteId)
  if (!cliente) throw new Error(`El pedido ${pedido.id} apunta a un cliente que no existe: ${pedido.clienteId}`)

  const aprobacion = t.aprobaciones.find((a) => a.pedidoId === pedido.id) ?? null
  const decisionDe = (id: string) => t.aprobaciones.find((a) => a.pedidoId === id)?.decision
  const otrosEnBandeja = t.pedidos
    .filter((p) => p.clienteId === cliente.id && p.id !== pedido.id && decisionDe(p.id) !== "rechazado")
    .reduce((suma, p) => suma + p.valor, 0)

  return {
    id: pedido.id,
    clienteId: cliente.id,
    cliente: cliente.nombre,
    sede: pedido.sede,
    valor: pedido.valor,
    entroEl: pedido.entroEl,
    mensajeEnviado: pedido.mensajeEnviado,
    origen: pedido.origen,
    cupo: cliente.cupo,
    otrosAbiertos: cliente.abiertosFuera + otrosEnBandeja,
    plazoDias: cliente.plazoDias,
    tieneNit: cliente.tieneNit,
    carteraVencida: cliente.carteraVencida,
    decision: aprobacion?.decision ?? null,
    decididoPor: aprobacion ? (t.usuarios.find((u) => u.id === aprobacion.usuarioId) ?? null) : null,
  }
}

export function pedidosCompletos(t: Tablas): PedidoCompleto[] {
  return t.pedidos.map((p) => completar(p, t))
}

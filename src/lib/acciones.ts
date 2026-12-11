"use server"

// LO ÚNICO QUE CAMBIA UNA PERSONA. Son Server Actions: corren en el servidor y escriben en la base de datos.
// Después de escribir, limpian la caché (updateTag) para que el dato nuevo se vea sin recargar.
// Nunca lanzan un error al navegador: devuelven { ok: false, mensaje } con un texto claro.

import { updateTag } from "next/cache"

import { aLaBase, base, leerTablasDeLaBase } from "./base"
import { TABLAS } from "./datos"
import { puedeMover } from "./movimientos"
import { completar, USUARIO_ACTUAL, type Decision, type FilasNuevas } from "./tablas"
import { tarjetaDe } from "./tablero"

export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; mensaje: string }

const YA_DECIDIDO = "Este pedido ya fue decidido."
const NO_RESPONDIO = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."

type ErrorDeLaBase = { code?: string; message: string }

const no = (mensaje: string) => ({ ok: false as const, mensaje })

/** Sin código = no hubo respuesta (red, tiempo de espera). Con código = la base contestó que no. */
function mensajeDe(error: ErrorDeLaBase) {
  if (!error.code) return NO_RESPONDIO
  if (error.code === "23505") return YA_DECIDIDO
  return `No se pudo guardar: la base de datos no aceptó el cambio (${error.message}).`
}

/** aprobaciones: agrega una fila con quién decidió. El id y la fecha los pone la base. */
export async function decidir(pedidoId: string, decision: Decision): Promise<Resultado> {
  if (decision !== "aprobado" && decision !== "rechazado") return no("Esa decisión no existe.")
  try {
    // Las mismas reglas del tablero, con los datos de la base (sin caché).
    const tablas = await leerTablasDeLaBase()
    const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
    if (!pedido) return no(`No encontramos el pedido ${pedidoId}.`)
    const completo = completar(pedido, tablas)
    if (completo.decision !== null) {
      updateTag(TABLAS) // la pantalla estaba vieja: que muestre lo que de verdad hay
      return no(YA_DECIDIDO)
    }
    // El mismo reloj que la pantalla, con la hora del servidor.
    const m = puedeMover(tarjetaDe(completo, Date.now()), decision)
    if (!m.ok) return no(m.motivo)

    const { error } = await base()
      .from("aprobaciones")
      .insert(aLaBase.aprobacion({ pedidoId, usuarioId: USUARIO_ACTUAL, decision }))
    if (error) {
      if (error.code === "23505") updateTag(TABLAS)
      return no(mensajeDe(error))
    }
    updateTag(TABLAS)
    return { ok: true }
  } catch {
    return no(NO_RESPONDIO)
  }
}

/** clientes: cambia «cartera vencida». Afecta a todos los pedidos de ese cliente. */
export async function cambiarCartera(clienteId: string, carteraVencida: boolean): Promise<Resultado> {
  try {
    const { data, error } = await base()
      .from("clientes")
      .update({ [aLaBase.campos.carteraVencida]: carteraVencida === true })
      .eq("id", clienteId)
      .select("id")
    if (error) return no(mensajeDe(error))
    if (data.length === 0) return no(`No encontramos el cliente ${clienteId}.`)
    updateTag(TABLAS)
    return { ok: true }
  } catch {
    return no(NO_RESPONDIO)
  }
}

/** pedidos: marca el mensaje como enviado. */
export async function marcarEnviado(pedidoId: string): Promise<Resultado> {
  try {
    const { data, error } = await base()
      .from("pedidos")
      .update({ [aLaBase.campos.mensajeEnviado]: true })
      .eq("id", pedidoId)
      .select("id")
    if (error) return no(mensajeDe(error))
    if (data.length === 0) return no(`No encontramos el pedido ${pedidoId}.`)
    updateTag(TABLAS)
    return { ok: true }
  } catch {
    return no(NO_RESPONDIO)
  }
}

/** pedidos (y clientes, si es nuevo): agrega las filas. Devuelve el id que puso la base (E-013…). */
export async function crearPedido(filas: FilasNuevas): Promise<Resultado<{ pedidoId: string }>> {
  try {
    // La fecha de entrada llega del navegador (ahora − las horas del campo de demostración).
    // Si no es una fecha o queda en el futuro, el pedido entra con la hora del servidor.
    const ahora = Date.now()
    const entro = Date.parse(filas.pedido.entroEl)
    const entroEl = Number.isFinite(entro) && entro <= ahora ? new Date(entro).toISOString() : new Date(ahora).toISOString()

    const db = base()
    let clienteId = filas.pedido.clienteId
    let clienteNuevo: string | null = null

    if (filas.cliente) {
      const { data, error } = await db.from("clientes").insert(aLaBase.cliente(filas.cliente)).select("id").single()
      if (error) return no(mensajeDe(error))
      clienteId = clienteNuevo = data.id as string
    }

    const { data, error } = await db
      .from("pedidos")
      .insert(aLaBase.pedido({ ...filas.pedido, clienteId, entroEl }))
      .select("id")
      .single()
    if (error) {
      // No dejar un cliente suelto si el pedido no se guardó.
      if (clienteNuevo) await db.from("clientes").delete().eq("id", clienteNuevo)
      return no(mensajeDe(error))
    }

    updateTag(TABLAS)
    return { ok: true, pedidoId: data.id as string }
  } catch {
    return no(NO_RESPONDIO)
  }
}

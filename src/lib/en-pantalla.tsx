"use client"

// LAS TABLAS EN PANTALLA.
// El servidor lee la base de datos (src/lib/datos.ts) y se las pasa a <ProveedorTablas>.
// Las pantallas las leen con useTablas(), como antes.
//
// Cuando una persona cambia algo, la pantalla lo muestra enseguida con «Guardando…»
// mientras la Server Action (src/lib/acciones.ts) escribe en la base.
// Si la base confirma, queda así. Si no, vuelve a como estaba y llega el mensaje.

import { createContext, startTransition, useContext, useMemo, useOptimistic } from "react"

import * as servidor from "./acciones"
import type { Resultado } from "./acciones"
import { TABLAS_VACIAS, USUARIO_ACTUAL, type Decision, type FilasNuevas, type Tablas } from "./tablas"

/** Id provisional de un pedido o cliente mientras la base le pone el suyo. */
export const ID_PROVISIONAL = { pedido: "E-…", cliente: "C-…" }

const NO_RESPONDIO = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."

type Cambio =
  | { tipo: "decidir"; pedidoId: string; decision: Decision }
  | { tipo: "cartera"; clienteId: string; carteraVencida: boolean }
  | { tipo: "enviado"; pedidoId: string }
  | { tipo: "crear"; filas: FilasNuevas }

/** Qué se está guardando: el id del pedido o del cliente que cambia. */
function claveDe(c: Cambio) {
  if (c.tipo === "cartera") return c.clienteId
  if (c.tipo === "crear") return ID_PROVISIONAL.pedido
  return c.pedidoId
}

/** Agrega las filas nuevas a las tablas, con id provisionales. Sirve para la vista previa y para «Guardando…». */
export function conFilas(t: Tablas, filas: FilasNuevas) {
  const clienteId = filas.cliente ? ID_PROVISIONAL.cliente : filas.pedido.clienteId
  const pedidoId = ID_PROVISIONAL.pedido
  return {
    pedidoId,
    tablas: {
      ...t,
      clientes: filas.cliente ? [...t.clientes, { ...filas.cliente, id: clienteId }] : t.clientes,
      pedidos: [...t.pedidos, { ...filas.pedido, id: pedidoId, clienteId }],
    },
  }
}

/** Cómo se ven las tablas si el cambio se guarda. */
function aplicar(t: Tablas, c: Cambio): Tablas {
  switch (c.tipo) {
    case "decidir":
      return {
        ...t,
        aprobaciones: [
          ...t.aprobaciones,
          { id: "A-…", pedidoId: c.pedidoId, usuarioId: USUARIO_ACTUAL, decision: c.decision, fecha: new Date().toISOString() },
        ],
      }
    case "cartera":
      return { ...t, clientes: t.clientes.map((x) => (x.id === c.clienteId ? { ...x, carteraVencida: c.carteraVencida } : x)) }
    case "enviado":
      return { ...t, pedidos: t.pedidos.map((p) => (p.id === c.pedidoId ? { ...p, mensajeEnviado: true } : p)) }
    case "crear":
      return conFilas(t, c.filas).tablas
  }
}

type Vista = { tablas: Tablas; guardando: ReadonlySet<string> }

type Contexto = Vista & {
  ejecutar: <T>(cambio: Cambio, accion: () => Promise<Resultado<T>>) => Promise<Resultado<T>>
}

const SIN_GUARDAR: ReadonlySet<string> = new Set()

const ContextoTablas = createContext<Contexto>({
  tablas: TABLAS_VACIAS,
  guardando: SIN_GUARDAR,
  ejecutar: async () => ({ ok: false, mensaje: NO_RESPONDIO }),
})

export function ProveedorTablas({ tablas, children }: { tablas: Tablas; children: React.ReactNode }) {
  const real = useMemo<Vista>(() => ({ tablas, guardando: SIN_GUARDAR }), [tablas])
  const [vista, agregar] = useOptimistic(real, (actual: Vista, c: Cambio) => ({
    tablas: aplicar(actual.tablas, c),
    guardando: new Set(actual.guardando).add(claveDe(c)),
  }))

  const valor = useMemo<Contexto>(
    () => ({
      ...vista,
      // El cambio se ve mientras la acción corre. Al terminar, manda lo que diga la base.
      ejecutar: (cambio, accion) =>
        new Promise((resolver) => {
          startTransition(async () => {
            agregar(cambio)
            try {
              resolver(await accion())
            } catch {
              resolver({ ok: false, mensaje: NO_RESPONDIO })
            }
          })
        }),
    }),
    [vista, agregar],
  )

  return <ContextoTablas.Provider value={valor}>{children}</ContextoTablas.Provider>
}

/** Las 4 tablas, como están ahora (con lo que se está guardando). */
export function useTablas(): Tablas {
  return useContext(ContextoTablas).tablas
}

/** Ids de pedidos o clientes que se están guardando en este momento. */
export function useGuardando(): ReadonlySet<string> {
  return useContext(ContextoTablas).guardando
}

/** Lo único que cambia una persona. Cada acción devuelve { ok } o { ok: false, mensaje }. */
export function useAcciones() {
  const { ejecutar } = useContext(ContextoTablas)
  return useMemo(
    () => ({
      decidir: (pedidoId: string, decision: Decision) =>
        ejecutar({ tipo: "decidir", pedidoId, decision }, () => servidor.decidir(pedidoId, decision)),
      cambiarCartera: (clienteId: string, carteraVencida: boolean) =>
        ejecutar({ tipo: "cartera", clienteId, carteraVencida }, () => servidor.cambiarCartera(clienteId, carteraVencida)),
      marcarEnviado: (pedidoId: string) =>
        ejecutar({ tipo: "enviado", pedidoId }, () => servidor.marcarEnviado(pedidoId)),
      crearPedido: (filas: FilasNuevas) => ejecutar({ tipo: "crear", filas }, () => servidor.crearPedido(filas)),
    }),
    [ejecutar],
  )
}

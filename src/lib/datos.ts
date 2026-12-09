import "server-only"

// Lo que el servidor lee de la base de datos para armar las páginas.
// Se guarda en caché con la etiqueta TABLAS. Cada acción (src/lib/acciones.ts) limpia esa etiqueta
// con updateTag, así el dato nuevo se ve enseguida y también después de recargar.

import { cacheLife, cacheTag } from "next/cache"

import { leerTablasDeLaBase } from "./base"
import { completar, type PedidoCompleto, type Tablas } from "./tablas"

export const TABLAS = "tablas"

/** Las 4 tablas, como están en la base. */
export async function obtenerTablas(): Promise<Tablas> {
  "use cache"
  cacheTag(TABLAS)
  cacheLife("minutes")
  return leerTablasDeLaBase()
}

/**
 * Para generateStaticParams. Los pedidos nuevos (E-013…) se arman al abrirlos.
 * Si la base no responde, devuelve un id de relleno: Next pide al menos uno, y la página dice que no lo encontró.
 */
export async function idsParaPrerender(): Promise<{ id: string }[]> {
  try {
    const ids = (await obtenerTablas()).pedidos.map((p) => ({ id: p.id }))
    return ids.length > 0 ? ids : [{ id: "sin-pedidos" }]
  } catch {
    return [{ id: "sin-base" }]
  }
}

export async function obtenerPedido(id: string): Promise<PedidoCompleto | null> {
  const tablas = await obtenerTablas()
  const pedido = tablas.pedidos.find((p) => p.id === id)
  return pedido ? completar(pedido, tablas) : null
}

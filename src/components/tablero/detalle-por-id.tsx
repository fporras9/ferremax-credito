"use client"

import Link from "next/link"

import { useTablas } from "@/lib/en-pantalla"
import { completar } from "@/lib/tablas"

import { DetallePedido } from "./detalle-pedido"

/** Busca el pedido en las tablas (leídas de la base) y lo cruza con su cliente y su aprobación. */
export function DetallePorId({ id, Titulo }: { id: string; Titulo?: "h1" | "h2" }) {
  const tablas = useTablas()
  const pedido = tablas.pedidos.find((p) => p.id === id)

  if (pedido) return <DetallePedido pedido={completar(pedido, tablas)} Titulo={Titulo} />

  return (
    <div className="space-y-2 text-sm">
      <p className="text-base font-semibold">No encontramos el pedido {id}.</p>
      <p className="text-muted-foreground">
        No está en la base de datos. Revisa el número del pedido.
      </p>
      <Link href="/" className="underline underline-offset-4">
        Volver al tablero
      </Link>
    </div>
  )
}

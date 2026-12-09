// Clic en una tarjeta: Next.js intercepta /pedido/[id] y lo muestra en un modal encima del tablero.
// Si se recarga la página, se abre app/pedido/[id]/page.tsx completa.

import { Suspense } from "react"

import { CargandoDetalle } from "@/components/tablero/cargando-detalle"
import { DetalleDesdeRuta } from "@/components/tablero/detalle-desde-ruta"
import { ModalPedido } from "@/components/tablero/modal-pedido"
import { idsParaPrerender } from "@/lib/datos"

export async function generateStaticParams() {
  return idsParaPrerender()
}

export default function PedidoEnModal({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ModalPedido>
      <Suspense fallback={<CargandoDetalle />}>
        <DetalleDesdeRuta params={params} Titulo="h2" />
      </Suspense>
    </ModalPedido>
  )
}

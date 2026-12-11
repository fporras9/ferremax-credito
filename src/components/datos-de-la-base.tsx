// Lee las 4 tablas de la base y se las pasa a las pantallas.
// Si la base no responde, muestra una pantalla simple en vez de la pantalla técnica de Next.

import { obtenerLectura } from "@/lib/datos"
import { ProveedorTablas } from "@/lib/en-pantalla"
import type { Tablas } from "@/lib/tablas"

export async function DatosDeLaBase({ children }: { children: React.ReactNode }) {
  let lectura: { tablas: Tablas; leidasEl: number }
  try {
    lectura = await obtenerLectura()
  } catch {
    return <SinBase />
  }
  return (
    <ProveedorTablas tablas={lectura.tablas} leidasEl={lectura.leidasEl}>
      {children}
    </ProveedorTablas>
  )
}

function SinBase() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 md:px-6">
      <div className="space-y-2 rounded-[4px] border bg-card p-6" role="alert">
        <h1 className="text-lg font-semibold">La base de datos no respondió</h1>
        <p className="text-sm text-muted-foreground">
          No pudimos leer los pedidos. Espera un momento y recarga la página.
        </p>
      </div>
    </div>
  )
}

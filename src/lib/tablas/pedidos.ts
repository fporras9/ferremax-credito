// TABLA: pedidos
// Cada pedido a crédito que espera aprobación. Se conecta con su cliente por clienteId.
// Los datos viven en la base de datos (public.pedidos). Aquí solo está la forma de la fila.
// Datos de ejemplo, inventados (BRIEF.md, sección 6). Valores en millones de COP.

export type Sede = "Bogotá" | "Medellín" | "Cali"

export const SEDES: Sede[] = ["Bogotá", "Medellín", "Cali"]

export type Pedido = {
  id: string
  /** → clientes.id */
  clienteId: string
  /** Sede que despacha el pedido. */
  sede: Sede
  /** Valor del pedido, en millones de COP. */
  valor: number
  /** En una base de datos sería la fecha de creación. Aquí es un número fijo, contra una fecha de corte simulada. */
  horasEsperando: number
  /** Sandra marcó como enviado el mensaje para quien debe aprobar. */
  mensajeEnviado: boolean
  /** "prototipo" = lo creó alguien con «Agregar pedido». Sin valor = dato de ejemplo. */
  origen?: "prototipo"
}

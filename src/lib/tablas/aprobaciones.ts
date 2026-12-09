// TABLA: aprobaciones
// Cada vez que alguien aprueba o rechaza un pedido, se agrega una fila en la base de datos (public.aprobaciones).
// Aquí solo está la forma de la fila. El id (A-001…) y la fecha los pone la base.

export type Decision = "aprobado" | "rechazado"

export type Aprobacion = {
  id: string
  /** → pedidos.id */
  pedidoId: string
  /** → usuarios.id: quién decidió. */
  usuarioId: string
  decision: Decision
  /** Cuándo se decidió (fecha y hora). */
  fecha: string
}

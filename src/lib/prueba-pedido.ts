// Solo para las pruebas: arma un PedidoCompleto con valores por defecto.
import type { PedidoCompleto } from "./tablas"

export const HORA = 3_600_000
export const AHORA = Date.parse("2026-12-10T15:00:00.000Z")
export const haceHoras = (h: number, ahora = AHORA) => new Date(ahora - h * HORA).toISOString()

export function pedidoDePrueba(cambios: Partial<PedidoCompleto> = {}): PedidoCompleto {
  return {
    id: "E-900",
    clienteId: "C-900",
    cliente: "Cliente de prueba",
    sede: "Bogotá",
    valor: 5,
    entroEl: haceHoras(1),
    mensajeEnviado: false,
    cupo: 100,
    otrosAbiertos: 0,
    plazoDias: 30,
    tieneNit: true,
    carteraVencida: false,
    decision: null,
    decididoPor: null,
    ...cambios,
  }
}

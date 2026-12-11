// Cuánto lleva esperando un pedido. Lógica pura, sin React ni reloj propio:
// la hora actual («ahora», en milisegundos) siempre llega como argumento.
// Es el único reloj del prototipo: las marcas de 24 y 48 horas, el orden de la bandeja
// y las horas que se ven salen de aquí, desde la fecha en que el pedido entró (pedidos.entro_el).

const HORA_MS = 3_600_000

export type Espera = {
  /** Horas completas, hacia abajo. */
  horas: number
  /** Días completos de calendario (24 h), hacia abajo. */
  dias: number
  /** true si lleva más de `h` horas (al minuto, no a la hora completa). */
  pasoDe: (h: number) => boolean
}

export function esperaDesde(entroEl: string, ahora: number): Espera {
  // Si el reloj de quien mira va atrasado, la fecha de entrada puede quedar en el futuro: cuenta como 0.
  const ms = Math.max(0, ahora - Date.parse(entroEl))
  const horas = Math.floor(ms / HORA_MS)
  return { horas, dias: Math.floor(horas / 24), pasoDe: (h) => ms > h * HORA_MS }
}

/** Fecha de entrada de un pedido que ya llevaba `horas` esperando en el momento `ahora`. */
export function entroHace(horas: number, ahora: number): string {
  return new Date(ahora - horas * HORA_MS).toISOString()
}

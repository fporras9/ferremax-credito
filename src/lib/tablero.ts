// Arma el tablero: en qué columna va cada pedido, a quién le toca y qué hay que hacer.
// Lógica pura, sin React. Usa las reglas de reglas.ts y las decisiones guardadas.

import type { PedidoCompleto, Sede } from "./tablas"
import { clasificar, entraronAntes, type Decide, type Estado, type Motivo } from "./reglas"
import { esperaDesde, type Espera } from "./tiempo"

/* ---------- Personas ---------- */

export type Persona = { nombre: string; corto: string; iniciales: string; rol: string }

export const PERSONAS = {
  sandra: { nombre: "Sandra Beltrán", corto: "Sandra", iniciales: "SB", rol: "Administración y cartera" },
  marcela: { nombre: "Marcela Ríos", corto: "Marcela", iniciales: "MR", rol: "Jefa de operaciones" },
  andres: { nombre: "Andrés Molina", corto: "Andrés", iniciales: "AM", rol: "Gerente general" },
  vendedor: { nombre: "Vendedor asignado", corto: "Vendedor", iniciales: "V", rol: "Ventas" },
  bodega: { nombre: "Bodega", corto: "Bodega", iniciales: "B", rol: "Alistamiento por sede" },
} satisfies Record<string, Persona>

/** A quién le toca actuar sobre un pedido pendiente. Sandra y Marcela comparten: aprueba la que esté. */
export type Responsable = "vendedor" | "sandra-marcela" | "andres"

export const RESPONSABLES: Record<Responsable, { titulo: string; personas: Persona[] }> = {
  vendedor: { titulo: "Vendedor", personas: [PERSONAS.vendedor] },
  "sandra-marcela": { titulo: "Sandra o Marcela", personas: [PERSONAS.sandra, PERSONAS.marcela] },
  andres: { titulo: "Andrés Molina", personas: [PERSONAS.andres] },
}

/* ---------- Columnas: una por paso ---------- */

export type ColumnaId = "falta-dato" | "aprobar" | "aprobado" | "rechazado"

export type Columna = {
  id: ColumnaId
  paso: string
  titulo: string
  /** Una sola línea: qué tienen en común las tarjetas de esta columna. */
  resumen: string
  personas: Persona[]
}

export const COLUMNAS: Columna[] = [
  {
    id: "falta-dato",
    paso: "Paso 1",
    titulo: "Falta un dato",
    resumen: "Sin cupo o sin NIT. Se le pide el dato al vendedor.",
    personas: [PERSONAS.vendedor],
  },
  {
    id: "aprobar",
    paso: "Paso 2",
    titulo: "Aprobar",
    resumen: "Hasta 20 M: Sandra o Marcela. Más de 20 M o con excepción: Andrés.",
    personas: [PERSONAS.sandra, PERSONAS.marcela, PERSONAS.andres],
  },
  {
    id: "aprobado",
    paso: "Paso 3",
    titulo: "Aprobados",
    resumen: "Entran a la cola de alistamiento de su sede.",
    personas: [PERSONAS.bodega],
  },
  {
    id: "rechazado",
    paso: "Fin",
    titulo: "Rechazados",
    resumen: "Salen del tablero. No pasa nada más.",
    personas: [],
  },
]

/* ---------- Tarjetas ---------- */

export type EstadoTarjeta = Estado | "aprobado" | "rechazado"

export type Accion = { texto: string; decide: Decide }

export type Tarjeta = {
  pedido: PedidoCompleto
  columna: ColumnaId
  /** A quién le toca. null = ya está decidido. */
  responsable: Responsable | null
  estado: EstadoTarjeta
  motivos: Motivo[]
  carteraVencida: boolean
  /** Cuánto lleva esperando, medido desde la fecha de entrada con la hora de quien mira. */
  espera: Espera
  /** Lo siguiente que hay que hacer, en una línea. null = nada. */
  accion: Accion | null
}

export function datosQueFaltan(p: PedidoCompleto) {
  return [p.cupo === null && "el cupo", !p.tieneNit && "el NIT"].filter(Boolean).join(" y ")
}

/** `ahora` es la hora actual en milisegundos (el único reloj: src/lib/tiempo.ts). */
export function tarjetaDe(pedido: PedidoCompleto, ahora: number): Tarjeta {
  const decision = pedido.decision
  const c = clasificar(pedido, ahora)
  const base = { pedido, motivos: c.motivos, carteraVencida: pedido.carteraVencida, espera: esperaDesde(pedido.entroEl, ahora) }

  if (decision === "aprobado") {
    return { ...base, columna: "aprobado", responsable: null, estado: "aprobado", accion: { texto: `En la cola de ${pedido.sede}`, decide: "regla" } }
  }
  if (decision === "rechazado") {
    return { ...base, columna: "rechazado", responsable: null, estado: "rechazado", accion: null }
  }
  if (c.bloque === "falta-dato") {
    return { ...base, columna: "falta-dato", responsable: "vendedor", estado: c.estado, accion: { texto: `Pedir ${datosQueFaltan(pedido)} al vendedor`, decide: "persona" } }
  }

  const responsable: Responsable = c.bloque === "andres" ? "andres" : "sandra-marcela"
  let accion: Accion
  if (c.estado === "paso-48") {
    accion = { texto: "Llamar a Andrés y avisar al vendedor", decide: "persona" }
  } else if (responsable === "andres") {
    accion = c.estado === "paso-24"
      ? { texto: "Escribirle a Andrés Molina", decide: "persona" }
      : { texto: "Esperar la decisión de Andrés", decide: "persona" }
  } else {
    accion = { texto: "Aprobar o rechazar", decide: "persona" }
  }

  return { ...base, columna: "aprobar", responsable, estado: c.estado, accion }
}

/* ---------- Filtro «Le toca a» ---------- */

export type Filtro = "todos" | "sandra" | "marcela" | "andres" | "vendedor"

export const FILTROS: { id: Filtro; texto: string; persona?: Persona }[] = [
  { id: "todos", texto: "Todos" },
  { id: "sandra", texto: "Sandra", persona: PERSONAS.sandra },
  { id: "marcela", texto: "Marcela", persona: PERSONAS.marcela },
  { id: "andres", texto: "Andrés", persona: PERSONAS.andres },
  { id: "vendedor", texto: "Vendedor", persona: PERSONAS.vendedor },
]

export function leerFiltro(valor: string | null | undefined): Filtro {
  return FILTROS.some((f) => f.id === valor) ? (valor as Filtro) : "todos"
}

/** El filtro solo mira lo pendiente. Lo ya decidido (aprobados, rechazados) se ve siempre. */
export function pasaFiltro(t: Tarjeta, filtro: Filtro) {
  if (filtro === "todos" || t.responsable === null) return true
  if (filtro === "sandra" || filtro === "marcela") return t.responsable === "sandra-marcela"
  return t.responsable === filtro
}

/* ---------- Tablero completo ---------- */

export type Tablero = Record<ColumnaId, Tarjeta[]>

/** Paso 7: primero los que le tocan a Andrés Molina; después, los que más llevan esperando (entraron antes). */
function ordenBandeja(a: Tarjeta, b: Tarjeta) {
  const andres = Number(b.responsable === "andres") - Number(a.responsable === "andres")
  return andres !== 0 ? andres : entraronAntes(a.pedido, b.pedido)
}

export function armarTablero(pedidos: PedidoCompleto[], ahora: number, filtro: Filtro = "todos") {
  const todas = pedidos.map((p) => tarjetaDe(p, ahora))
  const tablero: Tablero = { "falta-dato": [], aprobar: [], aprobado: [], rechazado: [] }
  for (const t of todas) {
    if (pasaFiltro(t, filtro)) tablero[t.columna].push(t)
  }
  tablero["falta-dato"].sort(ordenBandeja)
  tablero.aprobar.sort(ordenBandeja)

  const pendientes = todas.filter((t) => t.responsable !== null)
  const conteo = Object.fromEntries(
    FILTROS.map((f) => [f.id, pendientes.filter((t) => pasaFiltro(t, f.id)).length]),
  ) as Record<Filtro, number>

  // El siguiente pedido de Sandra no depende del filtro.
  const siguiente = todas.filter((t) => t.responsable === "sandra-marcela").sort(ordenBandeja)[0] ?? null

  return { tablero, conteo, siguiente, todas }
}

export function porSede(tarjetas: Tarjeta[], sede: Sede) {
  return tarjetas.filter((t) => t.pedido.sede === sede)
}

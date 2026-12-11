// Reglas escritas de BRIEF.md, sección 4. Aquí no hay reglas inventadas:
// lo que el brief marca como SIN REGLA ESCRITA queda en PENDIENTES.
// Este archivo no usa React: es lógica pura, la misma que usará la base de datos después.

import type { PedidoCompleto } from "./tablas"
import { esperaDesde } from "./tiempo"

export const TOPE_MILLONES = 20

export const POLITICA = "Política de aprobación de crédito"
export const COLA_DOC = "Cola de alistamiento en bodega"

export type Bloque = "andres" | "sandra" | "falta-dato"

/** Ancla de cada regla en la página /reglas. */
export type ReglaId = "dato-faltante" | "monto" | "cupo" | "cartera" | "plazo" | "hasta-20"

export type Motivo = {
  regla: ReglaId
  /** Etiqueta corta para la tarjeta del tablero. */
  etiqueta: string
  /** Qué regla aplicó, en palabras de la pantalla. */
  texto: string
  /** Detalle con las cifras, si aplica. */
  detalle?: string
  /** Quién decide este paso: ■ Regla o ● Persona. */
  decide: "regla" | "persona"
  fuente: string
}

export type Estado = "en-plazo" | "paso-24" | "paso-48" | "falta-dato"

export type Clasificado = {
  pedido: PedidoCompleto
  bloque: Bloque
  motivos: Motivo[]
  estado: Estado
}

export const cifra = (n: number) =>
  n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** `ahora` es la hora actual en milisegundos: las marcas de 24 y 48 horas se miden desde la fecha de entrada. */
export function clasificar(pedido: PedidoCompleto, ahora: number): Clasificado {
  // Paso 2: si falta cupo o NIT, ni se aprueba ni se rechaza.
  const faltantes: Motivo[] = []
  if (pedido.cupo === null) {
    faltantes.push({ regla: "dato-faltante", etiqueta: "Sin cupo", texto: "Sin cupo en el maestro de clientes", decide: "regla", fuente: POLITICA })
  }
  if (!pedido.tieneNit) {
    faltantes.push({ regla: "dato-faltante", etiqueta: "Sin NIT", texto: "Sin NIT en el maestro de clientes", decide: "regla", fuente: POLITICA })
  }
  if (faltantes.length > 0) {
    return { pedido, bloque: "falta-dato", motivos: faltantes, estado: "falta-dato" }
  }

  const cupo = pedido.cupo as number
  const comprometido = pedido.valor + pedido.otrosAbiertos
  const calculoCupo = `${cifra(pedido.valor)} + ${cifra(pedido.otrosAbiertos)} abiertos = ${cifra(comprometido)} de un cupo de ${cifra(cupo)}`

  const motivosAndres: Motivo[] = []
  if (pedido.valor > TOPE_MILLONES) {
    motivosAndres.push({ regla: "monto", etiqueta: "Más de 20 M", texto: "Vale más de COP 20 millones", detalle: `COP ${cifra(pedido.valor)} millones`, decide: "regla", fuente: POLITICA })
  }
  if (comprometido > cupo) {
    motivosAndres.push({ regla: "cupo", etiqueta: "Se pasa del cupo", texto: "Se pasa del cupo", detalle: calculoCupo, decide: "regla", fuente: POLITICA })
  }
  if (pedido.carteraVencida) {
    motivosAndres.push({ regla: "cartera", etiqueta: "Cartera vencida", texto: "Cartera vencida", detalle: "La confirma Sandra Beltrán", decide: "persona", fuente: POLITICA })
  }
  if (pedido.plazoDias === null) {
    motivosAndres.push({ regla: "plazo", etiqueta: "Sin plazo", texto: "Sin plazo de crédito en el maestro", decide: "regla", fuente: POLITICA })
  }

  const { horas } = esperaDesde(pedido.entroEl, ahora)
  const estado: Estado =
    horas >= 48 && pedido.valor > TOPE_MILLONES
      ? "paso-48"
      : horas >= 24
        ? "paso-24"
        : "en-plazo"

  if (motivosAndres.length > 0) {
    return { pedido, bloque: "andres", motivos: motivosAndres, estado }
  }

  return {
    pedido,
    bloque: "sandra",
    motivos: [
      {
        regla: "hasta-20",
        etiqueta: "Hasta 20 M",
        texto: "Hasta COP 20 millones y sin excepciones",
        detalle: `No se pasa del cupo: ${calculoCupo}`,
        decide: "regla",
        fuente: POLITICA,
      },
    ],
    estado,
  }
}

/** Paso 7: dentro de cada bloque, primero los que más llevan esperando (los que entraron antes). */
export function ordenar(lista: Clasificado[]): Clasificado[] {
  return [...lista].sort((a, b) => entraronAntes(a.pedido, b.pedido))
}

/** Para ordenar: negativo si `a` entró antes que `b` (lleva más esperando). */
export function entraronAntes(a: PedidoCompleto, b: PedidoCompleto) {
  return Date.parse(a.entroEl) - Date.parse(b.entroEl)
}

/** Lo que el brief marca como SIN REGLA ESCRITA o SUPUESTO. Se muestra en pantalla como pendiente. */
export const PENDIENTES: string[] = [
  "Quién le pide el dato que falta al vendedor.",
  "Con qué criterio se rechaza un pedido.",
  "Qué pasa con un pedido rechazado. El prototipo solo cambia su estado.",
  "Si un pedido rechazado sigue contando como «abierto» para el cupo del cliente. El prototipo no lo cuenta.",
  "Qué pasa a las 24 horas con un pedido al que le falta un dato.",
  "El texto y el canal del mensaje para quien debe aprobar. El borrador es una plantilla provisional.",
  "El orden de la bandeja es una propuesta sin confirmar.",
  "La fecha del pedido: los datos de ejemplo no la traen, así que la fecha comprometida (pedido + 72 horas) no se puede calcular.",
  "El nombre del vendedor asignado: los datos de ejemplo no lo traen.",
  "La lista de estados del pedido es un supuesto. Los documentos no traen una.",
  "Que Sandra Beltrán sea «quien revisa la bandeja» es un supuesto. La política no da el nombre.",
]

/** Tabla «¿Quién decide?» del brief, sección 3. */
export type Decide = "regla" | "ia" | "persona" | "sin-regla"

export const PASOS: { n: number; paso: string; decide: Decide; fuente: string }[] = [
  { n: 1, paso: "Entra a la bandeja el pedido a crédito con solicitud, sin aprobación y sin cancelar", decide: "regla", fuente: "Skill revisar-aprobaciones-credito" },
  { n: 2, paso: "Si al cliente le falta cupo o NIT: ni se aprueba ni se rechaza; se pide el dato al vendedor", decide: "regla", fuente: `${POLITICA}. Quién lo pide: sin regla escrita` },
  { n: 3, paso: "Excepción «se pasa del cupo»", decide: "regla", fuente: POLITICA },
  { n: 4, paso: "Excepción «sin plazo»", decide: "regla", fuente: POLITICA },
  { n: 5, paso: "Excepción «cartera vencida» (la confirma Sandra Beltrán)", decide: "persona", fuente: POLITICA },
  { n: 6, paso: "A quién le toca aprobar", decide: "regla", fuente: POLITICA },
  { n: 7, paso: "Orden de la bandeja", decide: "regla", fuente: `${POLITICA} (propuesta sin confirmar)` },
  { n: 8, paso: "Marcar el pedido que pasó 24 horas, y el de más de COP 20 millones que pasó 48", decide: "regla", fuente: POLITICA },
  { n: 9, paso: "Redactar el borrador del mensaje para quien debe aprobar", decide: "ia", fuente: "Sin regla escrita (supuesto)" },
  { n: 10, paso: "Enviar el mensaje; a las 48 horas, llamar al gerente y avisarle al vendedor", decide: "persona", fuente: POLITICA },
  { n: 11, paso: "Aprobar o rechazar", decide: "persona", fuente: `${POLITICA}. Criterio para rechazar: sin regla escrita` },
  { n: 12, paso: "El pedido aprobado entra a la cola de alistamiento de su sede", decide: "regla", fuente: COLA_DOC },
  { n: 13, paso: "Qué pasa con el pedido rechazado", decide: "sin-regla", fuente: "Sin regla escrita" },
]

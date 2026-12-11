// Formulario «Agregar pedido». Lógica pura, sin React.
// Un pedido nuevo es una fila en «pedidos». Si el cliente no existe, también es una fila en «clientes».

import type { Cliente, FilasNuevas, Sede } from "./tablas"
import { entroHace } from "./tiempo"

/** Lo que la persona escribe. Los números van como texto para aceptar «12,5». */
export type Borrador = {
  /** "" = cliente nuevo. Si no, el id de un cliente que ya existe en la tabla clientes. */
  clienteId: string
  cliente: string
  sede: Sede
  valor: string
  tieneCupo: boolean
  cupo: string
  abiertosFuera: string
  tienePlazo: boolean
  plazoDias: string
  tieneNit: boolean
  carteraVencida: boolean
  /** Para la demostración: cuántas horas lleva ya esperando. Se guarda como fecha de entrada (ahora − estas horas). */
  horasEsperando: string
}

export const BORRADOR_VACIO: Borrador = {
  clienteId: "",
  cliente: "",
  sede: "Bogotá",
  valor: "",
  tieneCupo: true,
  cupo: "",
  abiertosFuera: "0",
  tienePlazo: true,
  plazoDias: "30",
  tieneNit: true,
  carteraVencida: false,
  horasEsperando: "0",
}

/** Casos listos para mostrar cómo el tablero clasifica cada pedido. Datos inventados. */
export const PRUEBAS: { nombre: string; borrador: Borrador }[] = [
  { nombre: "Normal", borrador: { ...BORRADOR_VACIO, cliente: "Ferretería Ejemplo M", valor: "5", cupo: "30" } },
  { nombre: "Sin cupo", borrador: { ...BORRADOR_VACIO, cliente: "Contratista Ejemplo N", sede: "Medellín", valor: "6,5", tieneCupo: false } },
  { nombre: "Sin NIT", borrador: { ...BORRADOR_VACIO, cliente: "Taller Ejemplo O", sede: "Cali", valor: "3", cupo: "15", tieneNit: false } },
  { nombre: "Más de 20 M", borrador: { ...BORRADOR_VACIO, cliente: "Minera Ejemplo P", sede: "Cali", valor: "35", cupo: "150", plazoDias: "45" } },
  { nombre: "Se pasa del cupo", borrador: { ...BORRADOR_VACIO, cliente: "Industria Ejemplo Q", sede: "Medellín", valor: "8", cupo: "20", abiertosFuera: "15" } },
  { nombre: "Sin plazo", borrador: { ...BORRADOR_VACIO, cliente: "Eléctricos Ejemplo R", valor: "4", cupo: "25", tienePlazo: false } },
  { nombre: "Lleva 30 h", borrador: { ...BORRADOR_VACIO, cliente: "Constructora Ejemplo S", valor: "9", cupo: "40", horasEsperando: "30" } },
  // Cliente que ya existe: su pedido E-005 (9 M) también cuenta para el cupo de 15 M.
  { nombre: "Otro pedido de Industria Ejemplo E", borrador: { ...BORRADOR_VACIO, clienteId: "C-005", sede: "Medellín", valor: "3" } },
]

/** Lo que «leería» la IA de una foto. Es una demostración: no lee la foto. */
export const LEIDO_DE_FOTO: Borrador = {
  ...BORRADOR_VACIO,
  cliente: "Distribuidora Ejemplo T",
  sede: "Bogotá",
  valor: "14,2",
  tieneCupo: false,
}

/** Copia al borrador los datos de un cliente que ya existe (para mostrarlos en el formulario). */
export function conCliente(b: Borrador, c: Cliente | undefined): Borrador {
  if (!c) return { ...b, clienteId: "" }
  return {
    ...b,
    clienteId: c.id,
    cliente: c.nombre,
    tieneCupo: c.cupo !== null,
    cupo: c.cupo === null ? "" : String(c.cupo).replace(".", ","),
    abiertosFuera: String(c.abiertosFuera).replace(".", ","),
    tienePlazo: c.plazoDias !== null,
    plazoDias: c.plazoDias === null ? "" : String(c.plazoDias),
    tieneNit: c.tieneNit,
    carteraVencida: c.carteraVencida,
  }
}

const numero = (texto: string) => {
  // Acepta «12,5» y «12.5». Los valores van en millones, así que no hay separador de miles.
  const limpio = texto.trim().replace(",", ".")
  if (limpio === "") return null
  const n = Number(limpio)
  return Number.isFinite(n) ? n : null
}

export type Errores = Partial<Record<keyof Borrador, string>>

/** Convierte el borrador en filas nuevas para las tablas, o dice qué falta. `ahora` es la hora actual en milisegundos. */
export function construir(b: Borrador, ahora: number): { filas: FilasNuevas | null; errores: Errores } {
  const errores: Errores = {}
  const clienteNuevo = b.clienteId === ""
  const valor = numero(b.valor)
  const cupo = b.tieneCupo ? numero(b.cupo) : null
  const abiertos = numero(b.abiertosFuera) ?? 0
  const plazo = b.tienePlazo ? numero(b.plazoDias) : null
  const horas = numero(b.horasEsperando) ?? 0

  if (valor === null || valor <= 0) errores.valor = "Escribe el valor en millones, por ejemplo 12,5."
  const entroEl = entroHace(horas, ahora)
  if (horas < 0) errores.horasEsperando = "No puede ser negativo."
  else if (entroEl === null) errores.horasEsperando = "Escribe un número de horas más pequeño."
  if (clienteNuevo) {
    if (!b.cliente.trim()) errores.cliente = "Escribe el nombre del cliente."
    if (b.tieneCupo && (cupo === null || cupo < 0)) errores.cupo = "Escribe el cupo o marca «No tiene cupo»."
    if (abiertos < 0) errores.abiertosFuera = "No puede ser negativo."
    if (b.tienePlazo && (plazo === null || plazo <= 0)) errores.plazoDias = "Escribe los días o marca «Sin plazo»."
  }

  if (Object.keys(errores).length > 0) return { filas: null, errores }

  return {
    filas: {
      cliente: clienteNuevo
        ? {
            nombre: b.cliente.trim(),
            cupo,
            plazoDias: plazo,
            tieneNit: b.tieneNit,
            carteraVencida: b.carteraVencida,
            abiertosFuera: abiertos,
          }
        : null,
      pedido: {
        clienteId: b.clienteId,
        sede: b.sede,
        valor: valor as number,
        entroEl: entroEl as string,
        mensajeEnviado: false,
        origen: "prototipo",
      },
      horasEsperando: horas,
    },
    errores,
  }
}

/** Preguntas para pensar el producto. No son reglas: son ideas para conversar. */
export const PARA_PENSAR = [
  "¿Quién crea el pedido en la vida real: el vendedor desde el celular, en la visita?",
  "¿Y si basta una foto de la orden o un pantallazo de WhatsApp, y la IA llena el resto?",
  "Si el cliente ya existe, sus datos salen de la tabla «clientes»: nadie los vuelve a escribir.",
  "Si falta un dato, ¿el sistema se lo pide al vendedor solo, sin que nadie lo persiga?",
]

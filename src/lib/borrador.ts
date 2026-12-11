// ◆ IA · borrador. Es una plantilla provisional: no llama a ningún modelo ni envía nada.
// El texto y el canal del mensaje no tienen regla escrita (ver PENDIENTES).

import { millones } from "./formato"
import type { Tarjeta } from "./tablero"

export function aQuienLeToca(responsable: Tarjeta["responsable"]) {
  return responsable === "andres" ? "Andrés Molina" : "Sandra Beltrán o Marcela Ríos, la que esté"
}

export function textoBorrador(t: Tarjeta) {
  const p = t.pedido
  const horas = t.espera.horas
  const motivos = t.motivos.map((m) => m.texto.toLowerCase()).join("; ")
  return [
    `Para: ${aQuienLeToca(t.responsable)}`,
    `Asunto: Pedido ${p.id} lleva ${horas} horas esperando aprobación de crédito`,
    "",
    t.responsable === "andres" ? "Hola, Andrés." : "Hola.",
    `El pedido ${p.id} de ${p.cliente} (${p.sede}), por ${millones(p.valor)}, lleva ${horas} horas esperando la aprobación de crédito.`,
    `Le toca a ${aQuienLeToca(t.responsable)} porque: ${motivos}.`,
    "La política pide responder toda solicitud en 24 horas. ¿Lo puede revisar?",
    "",
    "Sandra Beltrán",
    "Administración y cartera",
  ].join("\n")
}

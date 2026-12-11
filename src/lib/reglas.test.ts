import assert from "node:assert/strict"
import { test } from "node:test"

import { AHORA, HORA, haceHoras, pedidoDePrueba } from "./prueba-pedido"
import { clasificar, ordenar } from "./reglas"

test("un pedido que entró hace 23 horas está en plazo", () => {
  assert.equal(clasificar(pedidoDePrueba({ entroEl: haceHoras(23) }), AHORA).estado, "en-plazo")
})

test("un pedido que entró hace 25 horas tiene «Pasó 24 horas»", () => {
  assert.equal(clasificar(pedidoDePrueba({ entroEl: haceHoras(25) }), AHORA).estado, "paso-24")
})

test("uno de COP 25 M que entró hace 49 horas tiene «Pasó 48 horas»", () => {
  assert.equal(clasificar(pedidoDePrueba({ valor: 25, entroEl: haceHoras(49) }), AHORA).estado, "paso-48")
})

test("uno de COP 15 M que entró hace 49 horas se queda en «Pasó 24 horas»", () => {
  assert.equal(clasificar(pedidoDePrueba({ valor: 15, entroEl: haceHoras(49) }), AHORA).estado, "paso-24")
})

test("el pedido gana la marca de 24 horas con solo pasar el tiempo, sin editar nada", () => {
  const p = pedidoDePrueba({ entroEl: haceHoras(23) })
  assert.equal(clasificar(p, AHORA).estado, "en-plazo")
  assert.equal(clasificar(p, AHORA + HORA).estado, "paso-24")
})

test("ordenar pone primero el que entró antes", () => {
  const lista = [
    clasificar(pedidoDePrueba({ id: "E-1", entroEl: haceHoras(5) }), AHORA),
    clasificar(pedidoDePrueba({ id: "E-2", entroEl: haceHoras(30) }), AHORA),
    clasificar(pedidoDePrueba({ id: "E-3", entroEl: haceHoras(12) }), AHORA),
  ]
  assert.deepEqual(ordenar(lista).map((c) => c.pedido.id), ["E-2", "E-3", "E-1"])
})

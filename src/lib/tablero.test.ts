import assert from "node:assert/strict"
import { test } from "node:test"

import { AHORA, haceHoras, pedidoDePrueba } from "./prueba-pedido"
import { armarTablero, tarjetaDe } from "./tablero"

test("en «Aprobar», primero lo de Andrés y después lo que entró antes", () => {
  const pedidos = [
    pedidoDePrueba({ id: "E-1", entroEl: haceHoras(5) }),
    pedidoDePrueba({ id: "E-2", entroEl: haceHoras(40) }),
    pedidoDePrueba({ id: "E-3", valor: 30, entroEl: haceHoras(2) }), // más de 20 M: le toca a Andrés
    pedidoDePrueba({ id: "E-4", entroEl: haceHoras(20) }),
  ]
  const { tablero } = armarTablero(pedidos, AHORA)
  assert.deepEqual(tablero.aprobar.map((t) => t.pedido.id), ["E-3", "E-2", "E-4", "E-1"])
})

test("el siguiente pedido de Sandra es el que más lleva esperando según su fecha de entrada", () => {
  const pedidos = [
    pedidoDePrueba({ id: "E-1", entroEl: haceHoras(5) }),
    pedidoDePrueba({ id: "E-2", entroEl: haceHoras(8) }),
  ]
  assert.equal(armarTablero(pedidos, AHORA).siguiente?.pedido.id, "E-2")
})

test("la tarjeta trae las horas que lleva esperando, medidas desde la fecha de entrada", () => {
  const t = tarjetaDe(pedidoDePrueba({ entroEl: haceHoras(52) }), AHORA)
  assert.equal(t.espera.horas, 52)
  assert.equal(t.estado, "paso-24")
})

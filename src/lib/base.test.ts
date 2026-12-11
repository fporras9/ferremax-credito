import assert from "node:assert/strict"
import { test } from "node:test"

import { aLaBase, deLaBase } from "./base"

test("deLaBase traduce entro_el a entroEl y deja de leer horas_esperando", () => {
  const p = deLaBase.pedido({
    id: "E-004",
    cliente_id: "C-004",
    sede: "Bogotá",
    valor: "85.0",
    horas_esperando: 52,
    entro_el: "2026-12-08T11:00:00+00:00",
    mensaje_enviado: false,
    origen: null,
  })
  assert.equal(p.entroEl, "2026-12-08T11:00:00+00:00")
  assert.equal("horasEsperando" in p, false)
})

test("aLaBase traduce entroEl a entro_el y no escribe horas_esperando", () => {
  const fila = aLaBase.pedido({
    clienteId: "C-001",
    sede: "Cali",
    valor: 3,
    entroEl: "2026-12-10T15:00:00.000Z",
    mensajeEnviado: false,
    origen: "prototipo",
  })
  assert.equal(fila.entro_el, "2026-12-10T15:00:00.000Z")
  assert.equal("horas_esperando" in fila, false)
})

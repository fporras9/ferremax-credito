import assert from "node:assert/strict"
import { test } from "node:test"

import { BORRADOR_VACIO, construir, PRUEBAS } from "./nuevo-pedido"
import { AHORA, haceHoras } from "./prueba-pedido"

test("«Lleva 30 h» se vuelve una fecha de entrada de hace 30 horas", () => {
  const lleva30 = PRUEBAS.find((p) => p.nombre === "Lleva 30 h")!.borrador
  const { filas } = construir(lleva30, AHORA)
  assert.equal(filas?.pedido.entroEl, haceHoras(30))
})

test("un pedido sin horas entra ahora", () => {
  const { filas } = construir({ ...BORRADOR_VACIO, cliente: "Cliente nuevo", valor: "5", cupo: "30" }, AHORA)
  assert.equal(filas?.pedido.entroEl, new Date(AHORA).toISOString())
})

test("horas negativas siguen dando error", () => {
  const { filas, errores } = construir({ ...BORRADOR_VACIO, cliente: "X", valor: "5", cupo: "30", horasEsperando: "-1" }, AHORA)
  assert.equal(filas, null)
  assert.ok(errores.horasEsperando)
})

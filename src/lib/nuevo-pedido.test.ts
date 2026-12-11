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

test("las horas del formulario viajan al servidor como número, para que él ponga la fecha", () => {
  const lleva30 = PRUEBAS.find((p) => p.nombre === "Lleva 30 h")!.borrador
  assert.equal(construir(lleva30, AHORA).filas?.horasEsperando, 30)
  assert.equal(construir({ ...BORRADOR_VACIO, cliente: "X", valor: "5", cupo: "30" }, AHORA).filas?.horasEsperando, 0)
})

test("un número de horas enorme da error en el campo y no rompe el formulario", () => {
  const { filas, errores } = construir({ ...BORRADOR_VACIO, cliente: "X", valor: "5", cupo: "30", horasEsperando: "10000000000" }, AHORA)
  assert.equal(filas, null)
  assert.ok(errores.horasEsperando)
})

test("horas que caen antes del año 1 dan error en el campo (la base no guardaría esa fecha)", () => {
  const { filas, errores } = construir({ ...BORRADOR_VACIO, cliente: "X", valor: "5", cupo: "30", horasEsperando: "100000000" }, AHORA)
  assert.equal(filas, null)
  assert.ok(errores.horasEsperando)
})

import assert from "node:assert/strict"
import { test } from "node:test"

import { entroHace, esperaDesde, fechaDeEntrada } from "./tiempo"

const HORA = 3_600_000
const AHORA = Date.parse("2026-12-10T15:00:00.000Z")
const hace = (ms: number) => new Date(AHORA - ms).toISOString()

test("un pedido que entró hace 25 horas lleva 25 h y 1 día completo", () => {
  const e = esperaDesde(hace(25 * HORA), AHORA)
  assert.equal(e.horas, 25)
  assert.equal(e.dias, 1)
})

test("las horas y los días se redondean hacia abajo: 47 h 59 min son 47 h y 1 día", () => {
  const e = esperaDesde(hace(47 * HORA + 59 * 60_000), AHORA)
  assert.equal(e.horas, 47)
  assert.equal(e.dias, 1)
})

test("72 horas exactas son 3 días y no pasan de 72 horas", () => {
  const e = esperaDesde(hace(72 * HORA), AHORA)
  assert.equal(e.horas, 72)
  assert.equal(e.dias, 3)
  assert.equal(e.pasoDe(72), false)
})

test("72 horas y 1 minuto siguen mostrando 72 h pero ya pasan de 72 horas", () => {
  const e = esperaDesde(hace(72 * HORA + 60_000), AHORA)
  assert.equal(e.horas, 72)
  assert.equal(e.pasoDe(72), true)
})

test("un pedido que acaba de entrar empieza en 0 h y 0 días", () => {
  const e = esperaDesde(hace(0), AHORA)
  assert.equal(e.horas, 0)
  assert.equal(e.dias, 0)
})

test("una fecha de entrada en el futuro (reloj adelantado) cuenta como 0 h", () => {
  const e = esperaDesde(hace(-2 * HORA), AHORA)
  assert.equal(e.horas, 0)
  assert.equal(e.dias, 0)
})

test("el tiempo avanza solo: la misma fecha de entrada da más horas más tarde", () => {
  const entro = hace(10 * HORA)
  assert.equal(esperaDesde(entro, AHORA).horas, 10)
  assert.equal(esperaDesde(entro, AHORA + 5 * HORA).horas, 15)
})

test("un número de horas que no cabe en una fecha no da fecha (no revienta)", () => {
  assert.equal(entroHace(1e10, AHORA), null)
  assert.equal(entroHace(30, AHORA), hace(30 * HORA))
})

test("una fecha antes del año 1 tampoco sirve (la base no la guarda): no da fecha", () => {
  // 1e8 h atrás cabe en JavaScript (año -9382) pero no en Postgres.
  assert.equal(entroHace(1e8, AHORA), null)
  const anio1 = Date.parse("0001-01-01T00:00:00.000Z")
  const horasHastaAnio1 = Math.floor((AHORA - anio1) / HORA)
  assert.equal(entroHace(horasHastaAnio1, AHORA), new Date(AHORA - horasHastaAnio1 * HORA).toISOString())
  assert.equal(entroHace(horasHastaAnio1 + 1, AHORA), null)
})

test("el servidor pone la fecha de entrada con su propio reloj, desde las horas del formulario", () => {
  // El navegador va 2 h atrasado: lo que mande como fecha no importa, solo las horas.
  assert.equal(fechaDeEntrada(0, AHORA), new Date(AHORA).toISOString())
  assert.equal(fechaDeEntrada(30, AHORA), hace(30 * HORA))
})

test("si las horas no sirven, el pedido entra con la hora del servidor", () => {
  for (const malo of [-1, Number.NaN, Infinity, 1e10, 1e8, "30", undefined, null]) {
    assert.equal(fechaDeEntrada(malo, AHORA), new Date(AHORA).toISOString())
  }
})

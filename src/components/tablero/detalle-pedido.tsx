"use client"

// Todo lo de un pedido. Se usa igual en el modal y en la página completa /pedido/[id].
// Orden de lectura: quién es → a quién le toca → qué hay que hacer → por qué → datos.

import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { textoBorrador } from "@/lib/borrador"
import { millones } from "@/lib/formato"
import { useAcciones, useAhora, useGuardando } from "@/lib/en-pantalla"
import type { Decision, PedidoCompleto } from "@/lib/tablas"
import { COLUMNAS, RESPONSABLES, tarjetaDe, type Tarjeta } from "@/lib/tablero"
import { cn } from "@/lib/utils"

import { Avatares, EtiquetaEstado, Guardando, Pendiente, QuienDecide } from "./marcas"

type Aviso = { tipo: "ok" | "no"; texto: string }

export function DetallePedido({ pedido, Titulo = "h1" }: { pedido: PedidoCompleto; Titulo?: "h1" | "h2" }) {
  const t = tarjetaDe(pedido, useAhora())
  const columna = COLUMNAS.find((c) => c.id === t.columna)!
  const leToca = t.responsable ? RESPONSABLES[t.responsable] : null

  const acciones = useAcciones()
  const enCurso = useGuardando()
  const guardando = enCurso.has(pedido.id) || enCurso.has(pedido.clienteId)
  const [aviso, setAviso] = useState<Aviso | null>(null)

  // Lo nuevo se ve enseguida con «Guardando…». Si la base dice que no, vuelve atrás y sale el motivo.
  async function guardar(accion: Promise<{ ok: true } | { ok: false; mensaje: string }>, siSale?: string) {
    setAviso(null)
    const r = await accion
    if (!r.ok) setAviso({ tipo: "no", texto: r.mensaje })
    else if (siSale) setAviso({ tipo: "ok", texto: siSale })
  }
  const decidir = (d: Decision) =>
    guardar(
      acciones.decidir(pedido.id, d),
      d === "aprobado" ? `✓ ${pedido.id} aprobado. Entró a la cola de ${pedido.sede}.` : `✕ ${pedido.id} rechazado.`,
    )
  // La cartera vencida es del cliente: cambia la fila en «clientes» y afecta a todos sus pedidos.
  const cambiarCartera = (v: boolean) => guardar(acciones.cambiarCartera(pedido.clienteId, v))
  const marcarEnviado = () => guardar(acciones.marcarEnviado(pedido.id))

  return (
    <div className="space-y-5">
      {/* 1. Quién es */}
      <div className="space-y-1 pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold">{pedido.id}</span>
          {guardando ? <Guardando /> : <EtiquetaEstado estado={t.estado} />}
          <span className="rounded-[4px] border border-dashed border-foreground/30 px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {pedido.origen === "prototipo" ? "creado en el prototipo" : "datos de ejemplo"}
          </span>
        </div>
        <Titulo className="text-xl font-semibold tracking-tight">{pedido.cliente}</Titulo>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Dato etiqueta="Valor" valor={millones(pedido.valor)} mono />
          <Dato etiqueta="Sede" valor={pedido.sede} />
          <Dato etiqueta="Esperando" valor={`${t.espera.horas} h`} mono />
        </p>
      </div>

      {aviso && (
        <p
          role="status"
          className={cn(
            "rounded-[4px] px-3 py-2 text-sm",
            aviso.tipo === "ok" ? "bg-aprobado-fondo text-aprobado" : "bg-foreground text-background",
          )}
        >
          {aviso.tipo === "no" && <span className="font-semibold">No se puede · </span>}
          {aviso.texto}
        </p>
      )}

      {/* 2. A quién le toca */}
      <div className="flex items-center gap-3 rounded-[4px] border bg-muted/50 p-3">
        <Avatares personas={leToca?.personas ?? columna.personas} />
        <div className="leading-tight">
          <p className="text-[11px] tracking-wide text-muted-foreground uppercase">{columna.paso}</p>
          <p className="text-sm font-semibold">
            {t.columna === "falta-dato"
              ? "Le toca al vendedor completar el dato"
              : leToca
                ? `${columna.titulo} · le toca a ${leToca.titulo}`
                : columna.titulo}
          </p>
        </div>
      </div>

      {/* 3. Qué hay que hacer */}
      <Seccion titulo="Qué hay que hacer">
        <QueHacer
          t={t}
          onDecidir={decidir}
          onEnviado={marcarEnviado}
          enviado={pedido.mensajeEnviado}
          guardando={guardando}
          guardandoPedido={enCurso.has(pedido.id)}
        />
      </Seccion>

      {/* 4. Por qué */}
      <Seccion titulo={t.columna === "falta-dato" ? "Por qué está detenido" : "Por qué le toca a quien le toca"}>
        <ul className="divide-y rounded-[4px] border">
          {t.motivos.map((m) => (
            <li key={m.texto} className="flex items-start gap-3 p-3 text-sm">
              <QuienDecide decide={m.decide} conPalabra={false} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{m.texto}</p>
                {m.detalle && <p className="font-mono text-xs">{m.detalle}</p>}
                <p className="text-xs text-muted-foreground">Fuente: «{m.fuente}»</p>
              </div>
              <Link href={`/reglas#${m.regla}`} className="shrink-0 text-xs underline underline-offset-4">
                Ver regla
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* 5. Datos del cliente */}
      <Seccion titulo="Datos del cliente en el maestro">
        <p className="-mt-1 text-xs text-muted-foreground">
          Vienen de la tabla «clientes», fila{" "}
          <Link href={`/datos#${pedido.clienteId}`} className="font-mono underline underline-offset-4">
            {pedido.clienteId}
          </Link>
          .
        </p>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border bg-border text-sm sm:grid-cols-4">
          <Celda etiqueta="Cupo" valor={pedido.cupo === null ? "— sin cupo" : millones(pedido.cupo)} falta={pedido.cupo === null} />
          <Celda etiqueta="Otros abiertos" valor={millones(pedido.otrosAbiertos)} />
          <Celda etiqueta="Plazo" valor={pedido.plazoDias === null ? "— sin plazo" : `${pedido.plazoDias} días`} falta={pedido.plazoDias === null} />
          <Celda etiqueta="NIT" valor={pedido.tieneNit ? "Sí" : "— sin NIT"} falta={!pedido.tieneNit} />
        </dl>
        <label className="mt-2 flex items-center justify-between gap-3 rounded-[4px] border p-3 text-sm">
          <span>
            <span className="font-medium">Cartera vencida</span>
            <span className="block text-xs text-muted-foreground">
              <QuienDecide decide="persona" conPalabra={false} /> La confirma Sandra. Si cambia, el pedido se mueve de columna.
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="font-medium">{t.carteraVencida ? "Sí" : "No"}</span>
            <Switch
              checked={t.carteraVencida}
              onCheckedChange={cambiarCartera}
              disabled={t.columna === "aprobado" || t.columna === "rechazado" || guardando}
              aria-label={`Cartera vencida de ${pedido.cliente}`}
            />
          </span>
        </label>
      </Seccion>
    </div>
  )
}

function QueHacer({
  t,
  enviado,
  onEnviado,
  onDecidir,
  guardando,
  guardandoPedido,
}: {
  t: Tarjeta
  enviado: boolean
  onEnviado: () => void
  onDecidir: (d: Decision) => void
  guardando: boolean
  /** Solo lo del pedido (no lo del cliente). */
  guardandoPedido: boolean
}) {
  const { pedido, columna, estado, responsable } = t

  if (columna === "aprobado") {
    return (
      <Caja>
        <p className="font-medium">✓ Aprobado. Entró a la cola de alistamiento de {pedido.sede}.</p>
        <p className="text-xs text-muted-foreground">
          <QuienDecide decide="regla" conPalabra={false} /> Lo dice «Cola de alistamiento en bodega». Aprobó: {pedido.decididoPor?.nombre ?? "—"}.
        </p>
        <Pendiente>fecha comprometida: los datos de ejemplo no traen la fecha del pedido.</Pendiente>
      </Caja>
    )
  }

  if (columna === "rechazado") {
    return (
      <Caja>
        <p className="font-medium">✕ Rechazado. Salió del tablero.</p>
        <Pendiente>qué pasa después de un rechazo no está escrito.</Pendiente>
      </Caja>
    )
  }

  if (columna === "falta-dato") {
    const datos = [pedido.cupo === null && "el cupo", !pedido.tieneNit && "el NIT"].filter(Boolean).join(" y ")
    return (
      <Caja>
        <Paso n={1} principal>
          Pedirle {datos} al vendedor.
        </Paso>
        <p className="text-xs text-muted-foreground">No se puede aprobar ni rechazar hasta tener el dato.</p>
        <Pendiente>quién le pide el dato al vendedor no está escrito.</Pendiente>
      </Caja>
    )
  }

  const pasos: React.ReactNode[] = []
  if (estado === "paso-48") {
    pasos.push(<Paso key="48" n={pasos.length + 1} principal>Llamar a Andrés Molina y avisarle al vendedor asignado.</Paso>)
  }
  if (estado === "paso-24" || estado === "paso-48") {
    pasos.push(
      <div key="24" className="space-y-2">
        <Paso n={pasos.length + 1} principal={estado === "paso-24"}>
          Escribirle a {responsable === "andres" ? "Andrés Molina" : "quien debe aprobar"}.{" "}
          {enviado && <span className="ml-1 rounded-[4px] bg-aprobado-fondo px-1.5 py-0.5 text-xs text-aprobado">✓ Enviado</span>}
        </Paso>
        <Borrador t={t} enviado={enviado} onEnviado={onEnviado} guardando={guardandoPedido} />
      </div>,
    )
  }
  if (responsable === "andres") {
    pasos.push(
      <Paso key="andres" n={pasos.length + 1}>
        Esperar: lo aprueba o rechaza Andrés Molina. Sandra no puede aprobar por él.
      </Paso>,
    )
  } else {
    pasos.push(<Decidir key="decidir" n={pasos.length + 1} pedido={pedido} onDecidir={onDecidir} guardando={guardando} />)
  }

  return <Caja>{pasos}</Caja>
}

function Decidir({
  n,
  pedido,
  onDecidir,
  guardando,
}: {
  n: number
  pedido: PedidoCompleto
  onDecidir: (d: Decision) => void
  guardando: boolean
}) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <div className="space-y-2">
      <Paso n={n} principal>
        Aprobar o rechazar.
      </Paso>
      {confirmando ? (
        <div className="space-y-2 rounded-[4px] border border-foreground/30 bg-card p-3">
          <p className="font-medium">
            ¿Rechazar el pedido <span className="font-mono">{pedido.id}</span>?
          </p>
          <Pendiente>con qué criterio se rechaza no está escrito. El prototipo solo cambia el estado.</Pendiente>
          <div className="flex gap-2">
            <Button size="sm" disabled={guardando} onClick={() => onDecidir("rechazado")}>
              ✕ Sí, rechazar
            </Button>
            <Button size="sm" variant="outline" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 pl-7">
          <Button disabled={guardando} onClick={() => onDecidir("aprobado")}>
            ✓ Aprobar
          </Button>
          <Button variant="outline" disabled={guardando} onClick={() => setConfirmando(true)}>
            Rechazar
          </Button>
        </div>
      )}
    </div>
  )
}

function Borrador({
  t,
  enviado,
  onEnviado,
  guardando,
}: {
  t: Tarjeta
  enviado: boolean
  onEnviado: () => void
  guardando: boolean
}) {
  const [abierto, setAbierto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const texto = textoBorrador(t)

  if (!abierto) {
    return (
      <div className="pl-7">
        <Button size="sm" variant="outline" onClick={() => setAbierto(true)}>
          ◆ Ver borrador del mensaje
        </Button>
      </div>
    )
  }

  return (
    <div className="ml-7 space-y-2 rounded-[4px] border bg-card p-3">
      <p className="text-xs font-medium">
        <span aria-hidden>◆</span> IA · borrador. Es una plantilla: no la escribió un modelo y no se envía sola.
      </p>
      <Textarea readOnly value={texto} rows={9} className="rounded-[4px] text-xs" />
      <Pendiente>el texto y el canal del mensaje no tienen regla escrita.</Pendiente>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(texto)
            setCopiado(true)
          }}
        >
          {copiado ? "✓ Copiado" : "Copiar texto"}
        </Button>
        <Button size="sm" disabled={enviado || guardando} onClick={onEnviado}>
          {guardando && enviado ? "Guardando…" : enviado ? "✓ Marcado como enviado" : "● Marcar como enviado"}
        </Button>
      </div>
    </div>
  )
}

/* ---------- piezas de maquetación ---------- */

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{titulo}</h3>
      {children}
    </section>
  )
}

function Caja({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3 rounded-[4px] border border-foreground/20 bg-card p-3 text-sm">{children}</div>
}

function Paso({ n, principal, children }: { n: number; principal?: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("flex gap-2", principal && "font-medium")}>
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-[11px] text-background">
        {n}
      </span>
      <span>{children}</span>
    </p>
  )
}

function Dato({ etiqueta, valor, mono }: { etiqueta: string; valor: string; mono?: boolean }) {
  return (
    <span>
      <span className="text-muted-foreground">{etiqueta}: </span>
      <span className={cn("font-medium", mono && "font-mono")}>{valor}</span>
    </span>
  )
}

function Celda({ etiqueta, valor, falta }: { etiqueta: string; valor: string; falta?: boolean }) {
  return (
    <div className={cn("bg-card p-2.5", falta && "bg-aviso-fondo text-aviso")}>
      <dt className="text-[11px] text-muted-foreground">{etiqueta}</dt>
      <dd className="font-mono font-medium">{valor}</dd>
    </div>
  )
}


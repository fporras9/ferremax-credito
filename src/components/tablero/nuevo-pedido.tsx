"use client"

// «Agregar pedido». Se usa igual en el modal y en la página completa /pedido/nuevo.
// Crea una fila en «pedidos» y, si el cliente es nuevo, otra en «clientes».
// Mientras se llena, la vista previa muestra en qué columna caería y por qué.

import { Camera } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { millones } from "@/lib/formato"
import { conFilas, ID_PROVISIONAL, useAcciones, useAhora, useGuardando, useTablas } from "@/lib/en-pantalla"
import {
  BORRADOR_VACIO,
  conCliente,
  construir,
  LEIDO_DE_FOTO,
  PARA_PENSAR,
  PRUEBAS,
  type Borrador,
} from "@/lib/nuevo-pedido"
import { completar, SEDES, type FilasNuevas, type Sede, type Tablas } from "@/lib/tablas"
import { COLUMNAS, RESPONSABLES, tarjetaDe } from "@/lib/tablero"
import { cn } from "@/lib/utils"

import { Avatares, Chip, EtiquetaEstado, QuienDecide } from "./marcas"

export function NuevoPedido({ enModal = false }: { enModal?: boolean }) {
  const router = useRouter()
  const tablas = useTablas()
  const [b, setB] = useState<Borrador>(BORRADOR_VACIO)
  const [intentado, setIntentado] = useState(false)
  const ahora = useAhora()
  const { filas, errores } = construir(b, ahora)
  const { crearPedido } = useAcciones()
  // Mientras la base lo guarda, el pedido ya se ve en el tablero con «Guardando…».
  const guardando = useGuardando().has(ID_PROVISIONAL.pedido)
  const [noSePudo, setNoSePudo] = useState<string | null>(null)
  const existe = b.clienteId !== ""

  const cambiar = <K extends keyof Borrador>(campo: K, valor: Borrador[K]) => setB((prev) => ({ ...prev, [campo]: valor }))
  const error = (campo: keyof Borrador) => (intentado ? errores[campo] : undefined)
  const usarBorrador = (nuevo: Borrador) =>
    setB(nuevo.clienteId ? conCliente(nuevo, tablas.clientes.find((c) => c.id === nuevo.clienteId)) : nuevo)

  async function crear() {
    setIntentado(true)
    if (!filas || guardando) return
    setNoSePudo(null)
    const r = await crearPedido(filas)
    // El número (E-013…) lo pone la base.
    if (r.ok) router.replace(`/?creado=${r.pedidoId}`, { scroll: false })
    else setNoSePudo(r.mensaje)
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1 pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold">{ID_PROVISIONAL.pedido}</span>
          <span className="rounded-[4px] border border-dashed border-foreground/30 px-1.5 py-0.5 text-[11px] text-muted-foreground">
            prototipo · se guarda en la base de datos · el número lo pone la base
          </span>
        </div>
        <h2 className="text-xl font-semibold tracking-tight">Agregar pedido</h2>
        <p className="text-sm text-muted-foreground">
          En la vida real lo crea el vendedor. Aquí lo creas para ver en qué columna cae y por qué.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
        <form id="form-nuevo-pedido" action={crear} noValidate className="space-y-5">
          <Foto onLeer={() => setB(LEIDO_DE_FOTO)} />

          <Grupo titulo="Prueba rápida" bajada="Llena el formulario con un caso típico.">
            <div className="flex flex-wrap gap-1.5">
              {PRUEBAS.map((p) => (
                <button
                  key={p.nombre}
                  type="button"
                  onClick={() => usarBorrador(p.borrador)}
                  className="rounded-full border bg-card px-2.5 py-1 text-xs hover:border-foreground/40"
                >
                  {p.nombre}
                </button>
              ))}
            </div>
          </Grupo>

          <Grupo
            titulo="El cliente"
            bajada={
              existe
                ? `Ya existe: sus datos vienen de la tabla «clientes» (fila ${b.clienteId}). Nadie los vuelve a escribir.`
                : "Cliente nuevo: se agrega una fila a la tabla «clientes»."
            }
          >
            <Campo id="np-cliente-id" etiqueta="¿De quién es el pedido?">
              <select
                id="np-cliente-id"
                className={entrada()}
                value={b.clienteId}
                onChange={(e) => setB((prev) => conCliente(prev, tablas.clientes.find((c) => c.id === e.target.value)))}
              >
                <option value="">+ Cliente nuevo</option>
                {tablas.clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} · {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>

            {!existe && (
              <Campo id="np-cliente" etiqueta="Nombre del cliente" error={error("cliente")}>
                <input
                  id="np-cliente"
                  className={entrada(error("cliente"))}
                  value={b.cliente}
                  onChange={(e) => cambiar("cliente", e.target.value)}
                  placeholder="Constructora Ejemplo Z"
                  autoComplete="off"
                />
              </Campo>
            )}

            <div className={cn("grid gap-3 sm:grid-cols-2", existe && "rounded-[4px] bg-muted/50 p-3")}>
              <Campo id="np-cupo" etiqueta="Cupo (millones)" error={error("cupo")}>
                <input
                  id="np-cupo"
                  className={cn(entrada(error("cupo")), "font-mono")}
                  inputMode="decimal"
                  value={b.tieneCupo ? b.cupo : ""}
                  disabled={existe || !b.tieneCupo}
                  onChange={(e) => cambiar("cupo", e.target.value)}
                  placeholder={b.tieneCupo ? "30" : "— no tiene"}
                />
                <Casilla marcada={!b.tieneCupo} desactivada={existe} onCambiar={(v) => cambiar("tieneCupo", !v)}>
                  No tiene cupo
                </Casilla>
              </Campo>
              <Campo
                id="np-abiertos"
                etiqueta="Abiertos fuera de la bandeja (millones)"
                ayuda="Pedidos ya aprobados y sin entregar."
                error={error("abiertosFuera")}
              >
                <input
                  id="np-abiertos"
                  className={cn(entrada(error("abiertosFuera")), "font-mono")}
                  inputMode="decimal"
                  value={b.abiertosFuera}
                  disabled={existe}
                  onChange={(e) => cambiar("abiertosFuera", e.target.value)}
                />
              </Campo>
              <Campo id="np-plazo" etiqueta="Plazo de crédito (días)" error={error("plazoDias")}>
                <input
                  id="np-plazo"
                  className={cn(entrada(error("plazoDias")), "font-mono")}
                  inputMode="numeric"
                  value={b.tienePlazo ? b.plazoDias : ""}
                  disabled={existe || !b.tienePlazo}
                  onChange={(e) => cambiar("plazoDias", e.target.value)}
                  placeholder={b.tienePlazo ? "30" : "— sin plazo"}
                />
                <Casilla marcada={!b.tienePlazo} desactivada={existe} onCambiar={(v) => cambiar("tienePlazo", !v)}>
                  Sin plazo
                </Casilla>
              </Campo>
              <div className="space-y-2 pt-5">
                <Casilla marcada={!b.tieneNit} desactivada={existe} onCambiar={(v) => cambiar("tieneNit", !v)}>
                  Sin NIT en el maestro
                </Casilla>
                <Casilla marcada={b.carteraVencida} desactivada={existe} onCambiar={(v) => cambiar("carteraVencida", v)}>
                  Cartera vencida <span className="text-muted-foreground">(la confirma Sandra)</span>
                </Casilla>
              </div>
            </div>
          </Grupo>

          <Grupo titulo="El pedido" bajada="Se agrega una fila a la tabla «pedidos».">
            <div className="grid gap-3 sm:grid-cols-[9rem_12rem]">
              <Campo id="np-sede" etiqueta="Sede">
                <select id="np-sede" className={entrada()} value={b.sede} onChange={(e) => cambiar("sede", e.target.value as Sede)}>
                  {SEDES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Campo>
              <Campo id="np-valor" etiqueta="Valor (millones COP)" ayuda="Ejemplo: 12,5" error={error("valor")}>
                <input
                  id="np-valor"
                  className={cn(entrada(error("valor")), "font-mono")}
                  inputMode="decimal"
                  value={b.valor}
                  onChange={(e) => cambiar("valor", e.target.value)}
                  placeholder="12,5"
                />
              </Campo>
            </div>
          </Grupo>

          <Grupo titulo="Para la demostración" bajada="En la vida real las horas se cuentan solas.">
            <Campo id="np-horas" etiqueta="Horas esperando" error={error("horasEsperando")}>
              <input
                id="np-horas"
                className={cn(entrada(error("horasEsperando")), "font-mono sm:max-w-32")}
                inputMode="numeric"
                value={b.horasEsperando}
                onChange={(e) => cambiar("horasEsperando", e.target.value)}
              />
            </Campo>
          </Grupo>
        </form>

        <aside className="space-y-4 md:sticky md:top-0 md:self-start">
          <VistaPrevia tablas={tablas} filas={filas} />
          <div className="space-y-2 rounded-[4px] border border-dashed border-foreground/30 p-3">
            <p className="text-xs font-semibold">Para pensar</p>
            <ul className="list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
              {PARA_PENSAR.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        {intentado && !filas && <p className="mr-auto text-sm text-vencido">! Revisa los campos marcados.</p>}
        {noSePudo && (
          <p role="status" className="mr-auto rounded-[4px] bg-foreground px-3 py-2 text-sm text-background">
            <span className="font-semibold">No se puede · </span>
            {noSePudo}
          </p>
        )}
        {enModal ? (
          <Button variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
        ) : (
          <Button variant="outline" render={<Link href="/" />} nativeButton={false}>
            Cancelar
          </Button>
        )}
        <Button type="submit" form="form-nuevo-pedido" disabled={guardando}>
          {guardando ? "Guardando…" : "+ Crear pedido"}
        </Button>
      </div>
    </div>
  )
}

/* ---------- Foto (idea para pensar; no lee la foto) ---------- */

function Foto({ onLeer }: { onLeer: () => void }) {
  const [url, setUrl] = useState<string | null>(null)
  const actual = useRef<string | null>(null)

  useEffect(() => () => {
    if (actual.current) URL.revokeObjectURL(actual.current)
  }, [])

  function poner(archivo: File | undefined) {
    if (actual.current) URL.revokeObjectURL(actual.current)
    actual.current = archivo ? URL.createObjectURL(archivo) : null
    setUrl(actual.current)
  }

  if (!url) {
    return (
      <label className="flex cursor-pointer items-center gap-3 rounded-[4px] border-2 border-dashed border-foreground/20 bg-muted/40 p-4 hover:border-foreground/40">
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => poner(e.target.files?.[0])} />
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card">
          <Camera className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block text-sm font-medium">¿Y si basta con una foto? Sube o toma una</span>
          <span className="block text-xs text-muted-foreground">
            La orden de compra, una nota a mano o un pantallazo de WhatsApp.
          </span>
        </span>
      </label>
    )
  }

  return (
    <div className="flex gap-3 rounded-[4px] border p-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- vista local de un archivo del usuario, no pasa por el servidor */}
      <img src={url} alt="Foto del pedido" className="size-24 shrink-0 rounded-[4px] border object-cover" />
      <div className="min-w-0 space-y-2">
        <p className="text-xs">
          <span className="font-medium">
            <span aria-hidden>◆</span> IA · demostración.
          </span>{" "}
          En la versión real, la IA leería la foto y llenaría el formulario. Aquí no la lee: llena datos de ejemplo.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" type="button" onClick={onLeer}>
            ◆ Llenar con lo que «leería»
          </Button>
          <Button size="sm" type="button" variant="outline" onClick={() => poner(undefined)}>
            Quitar foto
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---------- Vista previa: dónde caería ---------- */

function VistaPrevia({ tablas, filas }: { tablas: Tablas; filas: FilasNuevas | null }) {
  const ahora = useAhora()
  if (!filas) {
    return (
      <div className="space-y-1 rounded-[4px] border bg-muted/50 p-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Así quedaría</p>
        <p className="text-sm text-muted-foreground">Escribe el cliente y el valor para ver dónde cae.</p>
      </div>
    )
  }

  // Simula cómo quedarían las tablas con las filas nuevas, y cruza el pedido con su cliente.
  const simulado = conFilas(tablas, filas)
  const pedido = completar(simulado.tablas.pedidos.find((p) => p.id === simulado.pedidoId)!, simulado.tablas)
  const id = pedido.id
  const t = tarjetaDe(pedido, ahora)
  const columna = COLUMNAS.find((c) => c.id === t.columna)!
  const leToca = t.responsable ? RESPONSABLES[t.responsable] : null

  return (
    <div className="space-y-2 rounded-[4px] border bg-muted/50 p-3" aria-live="polite">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Así quedaría</p>
      <p className="text-sm">
        <span className="text-muted-foreground">{columna.paso} ·</span> <span className="font-semibold">{columna.titulo}</span>
      </p>
      <div className={cn("space-y-2 rounded-[4px] border bg-card p-3 shadow-xs", t.responsable === "sandra-marcela" && "bg-mia")}>
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-sm font-semibold">{id}</span>
          <EtiquetaEstado estado={t.estado} corto />
        </div>
        <div>
          <p className="text-sm leading-snug font-medium">{pedido.cliente}</p>
          <p className="text-xs text-muted-foreground">
            <span className="font-mono text-foreground">{millones(pedido.valor)}</span> · {pedido.sede}
          </p>
        </div>
        {leToca && (
          <p className="flex items-center gap-2 text-xs">
            <Avatares personas={leToca.personas} /> Le toca a <span className="font-medium">{leToca.titulo}</span>
          </p>
        )}
        <div className="flex flex-wrap gap-1">
          {t.motivos.map((m) => (
            <Chip key={m.etiqueta}>{m.etiqueta}</Chip>
          ))}
        </div>
        {t.accion && (
          <p className="flex items-center gap-1.5 border-t pt-2 text-xs font-medium">
            <QuienDecide decide={t.accion.decide} conPalabra={false} />
            {t.accion.texto}
          </p>
        )}
      </div>
      <ul className="space-y-1 text-xs">
        {t.motivos.map((m) => (
          <li key={m.texto}>
            <QuienDecide decide={m.decide} conPalabra={false} /> {m.texto}
            {m.detalle && <span className="block pl-4 font-mono text-[11px] text-muted-foreground">{m.detalle}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- piezas del formulario ---------- */

const entrada = (error?: string) =>
  cn(
    "h-9 w-full rounded-[4px] border bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-muted disabled:text-muted-foreground",
    error && "border-vencido",
  )

function Grupo({ titulo, bajada, children }: { titulo: string; bajada?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2">
        <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">{titulo}</span>
        {bajada && <span className="block text-xs text-muted-foreground">{bajada}</span>}
      </legend>
      {children}
    </fieldset>
  )
}

function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  children,
}: {
  id: string
  etiqueta: string
  ayuda?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <span className="block text-xs text-vencido">! {error}</span>
      ) : (
        ayuda && <span className="block text-xs text-muted-foreground">{ayuda}</span>
      )}
    </div>
  )
}

function Casilla({
  marcada,
  desactivada = false,
  onCambiar,
  children,
}: {
  marcada: boolean
  desactivada?: boolean
  onCambiar: (v: boolean) => void
  children: React.ReactNode
}) {
  return (
    <label className={cn("flex w-fit items-center gap-2 text-sm", desactivada ? "text-muted-foreground" : "cursor-pointer")}>
      <input
        type="checkbox"
        className="size-4 accent-foreground"
        checked={marcada}
        disabled={desactivada}
        onChange={(e) => onCambiar(e.target.checked)}
      />
      {children}
    </label>
  )
}

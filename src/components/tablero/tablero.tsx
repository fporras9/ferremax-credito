"use client"

import {
  DragDropProvider,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDragOperation,
  useDroppable,
} from "@dnd-kit/react"
import { PointerActivationConstraints } from "@dnd-kit/dom"
import { GripVertical } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { millones } from "@/lib/formato"
import { useAcciones, useAhora, useGuardando, useTablas } from "@/lib/en-pantalla"
import { puedeMover, sePuedeArrastrar } from "@/lib/movimientos"
import {
  armarTablero,
  COLUMNAS,
  FILTROS,
  leerFiltro,
  porSede,
  RESPONSABLES,
  type Columna,
  type ColumnaId,
  type Filtro,
  type Tarjeta,
} from "@/lib/tablero"
import { pedidosCompletos, SEDES, type Decision } from "@/lib/tablas"
import { cn } from "@/lib/utils"

import { Avatar, Avatares, Chip, EtiquetaEstado, Guardando, Leyenda, Pendiente, QuienDecide } from "./marcas"

// Mouse: arrastra después de moverse 6 px (un clic normal abre la tarjeta).
// Teclado: Espacio arrastra, flechas mueven, Espacio suelta, Escape cancela. Enter abre la tarjeta.
const SENSORES = [
  PointerSensor.configure({ activationConstraints: [new PointerActivationConstraints.Distance({ value: 6 })] }),
  KeyboardSensor.configure({
    keyboardCodes: {
      start: ["Space"],
      cancel: ["Escape"],
      end: ["Space", "Tab"],
      up: ["ArrowUp"],
      down: ["ArrowDown"],
      left: ["ArrowLeft"],
      right: ["ArrowRight"],
    },
  }),
]

/** Lee el filtro de la URL (?le-toca=andres). Va dentro de <Suspense> en la página. */
export function TableroSegunUrl() {
  const url = useSearchParams()
  return <Tablero filtro={leerFiltro(url.get("le-toca"))} creado={url.get("creado")} />
}

type Aviso = { tipo: "ok" | "no"; texto: string }

export function Tablero({ filtro, creado = null }: { filtro: Filtro; creado?: string | null }) {
  const router = useRouter()
  const tablas = useTablas()
  const pedidos = pedidosCompletos(tablas)
  const { tablero, conteo, siguiente, todas } = armarTablero(pedidos, useAhora(), filtro)
  const creados = pedidos.filter((p) => p.origen === "prototipo").length
  const { decidir } = useAcciones()
  const guardando = useGuardando()
  const porId = new Map(todas.map((t) => [t.pedido.id, t]))

  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [porRechazar, setPorRechazar] = useState<Tarjeta | null>(null)
  const ultimoArrastre = useRef(0)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4500)
    return () => clearTimeout(t)
  }, [aviso])

  // La tarjeta ya se ve en la columna nueva con «Guardando…». El aviso sale cuando la base contesta.
  async function guardarDecision(t: Tarjeta, d: Decision) {
    const r = await decidir(t.pedido.id, d)
    if (r.ok) {
      setAviso({
        tipo: "ok",
        texto: d === "aprobado" ? `✓ ${t.pedido.id} aprobado. Entró a la cola de ${t.pedido.sede}.` : `✕ ${t.pedido.id} rechazado.`,
      })
    } else {
      setAviso({ tipo: "no", texto: `${t.pedido.id}: ${r.mensaje}` })
    }
  }

  const cambiarFiltro = (f: Filtro) => router.replace(f === "todos" ? "/" : `/?le-toca=${f}`, { scroll: false })

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-5 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tablero de crédito</h1>
          <p className="text-sm text-muted-foreground">
            {pedidos.length - creados} pedidos de ejemplo
            {creados > 0 && ` y ${creados} ${creados === 1 ? "creado" : "creados"} por ti`}. Arrastra a «Aprobados» o «Rechazados» los que te tocan.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Leyenda />
          <Button render={<Link href="/pedido/nuevo" scroll={false} />} nativeButton={false}>
            + Agregar pedido
          </Button>
        </div>
      </div>

      {creado && porId.get(creado) && (
        <AvisoCreado tarjeta={porId.get(creado)!} onCerrar={() => router.replace("/", { scroll: false })} />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <BarraFiltro filtro={filtro} conteo={conteo} onCambiar={cambiarFiltro} />
        {siguiente && (
          <Link
            href={`/pedido/${siguiente.pedido.id}`}
            scroll={false}
            className="ml-auto flex items-center gap-2 rounded-[4px] border border-foreground/15 bg-mia px-3 py-1.5 text-sm hover:border-foreground/40"
          >
            Tu siguiente pedido
            <span className="font-mono font-semibold">{siguiente.pedido.id}</span>
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>

      <DragDropProvider
        sensors={SENSORES}
        onDragStart={() => {
          ultimoArrastre.current = Date.now()
        }}
        onDragEnd={(evento) => {
          ultimoArrastre.current = Date.now()
          if (evento.canceled) return
          const { source, target } = evento.operation
          const t = source ? porId.get(String(source.id)) : undefined
          if (!t || !target || guardando.has(t.pedido.id)) return
          const destino = target.id as ColumnaId
          if (destino === t.columna) return

          const m = puedeMover(t, destino)
          if (!m.ok) {
            setAviso({ tipo: "no", texto: `${t.pedido.id}: ${m.motivo}` })
          } else if (m.decision === "rechazado") {
            setPorRechazar(t)
          } else {
            guardarDecision(t, "aprobado")
          }
        }}
      >
        <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
          <div className="grid min-w-max auto-cols-[minmax(260px,1fr)] grid-flow-col items-start gap-3 xl:min-w-0">
            {COLUMNAS.map((col) => (
              <ColumnaTablero
                key={col.id}
                columna={col}
                tarjetas={tablero[col.id]}
                porId={porId}
                filtrado={filtro !== "todos" && (col.id === "falta-dato" || col.id === "aprobar")}
                acabaDeArrastrar={() => Date.now() - ultimoArrastre.current < 400}
                destacado={creado}
                guardando={guardando}
              />
            ))}
          </div>
        </div>
      </DragDropProvider>

      <ConfirmarRechazo
        tarjeta={porRechazar}
        onCancelar={() => setPorRechazar(null)}
        onConfirmar={(t) => {
          setPorRechazar(null)
          guardarDecision(t, "rechazado")
        }}
      />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {aviso && (
          <p
            className={cn(
              "pointer-events-auto max-w-lg rounded-[4px] px-4 py-2.5 text-sm shadow-lg",
              aviso.tipo === "ok" ? "bg-aprobado-fondo text-aprobado" : "bg-foreground text-background",
            )}
          >
            {aviso.tipo === "no" && <span className="font-semibold">No se puede · </span>}
            {aviso.texto}
          </p>
        )}
      </div>
    </div>
  )
}

/* ---------- Aviso después de crear un pedido ---------- */

function AvisoCreado({ tarjeta, onCerrar }: { tarjeta: Tarjeta; onCerrar: () => void }) {
  const columna = COLUMNAS.find((c) => c.id === tarjeta.columna)!
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.querySelector(`[data-pedido="${tarjeta.pedido.id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" })
  }, [tarjeta.pedido.id])

  return (
    <div ref={ref} role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[4px] border border-aprobado/40 bg-aprobado-fondo px-3 py-2 text-sm text-aprobado">
      <span className="font-medium">
        ✓ Pedido <span className="font-mono">{tarjeta.pedido.id}</span> creado.
      </span>
      <span className="text-foreground">
        Quedó en «{columna.paso} · {columna.titulo}»{tarjeta.accion ? `: ${tarjeta.accion.texto.toLowerCase()}.` : "."}
      </span>
      <span className="ml-auto flex gap-3">
        <Link href={`/pedido/${tarjeta.pedido.id}`} scroll={false} className="font-medium underline underline-offset-4">
          Ver pedido
        </Link>
        <button type="button" onClick={onCerrar} className="underline underline-offset-4">
          Cerrar
        </button>
      </span>
    </div>
  )
}

/* ---------- Filtro «Le toca a» ---------- */

function BarraFiltro({ filtro, conteo, onCambiar }: { filtro: Filtro; conteo: Record<Filtro, number>; onCambiar: (f: Filtro) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por a quién le toca">
      <span className="text-sm text-muted-foreground">Le toca a:</span>
      {FILTROS.map((f) => {
        const activo = f.id === filtro
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(f.id)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full border pr-3 text-sm transition-colors",
              f.persona ? "pl-0.5" : "pl-3",
              activo ? "border-foreground bg-foreground text-background" : "bg-card hover:border-foreground/40",
            )}
          >
            {f.persona && <Avatar persona={f.persona} className={cn("size-6 border-0", activo && "bg-background/20")} />}
            {f.texto}
            <span className={cn("font-mono text-xs", activo ? "text-background/70" : "text-muted-foreground")}>{conteo[f.id]}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Columna (zona donde se suelta) ---------- */

function ColumnaTablero({
  columna,
  tarjetas,
  porId,
  filtrado,
  acabaDeArrastrar,
  destacado,
  guardando,
}: {
  columna: Columna
  tarjetas: Tarjeta[]
  porId: Map<string, Tarjeta>
  filtrado: boolean
  acabaDeArrastrar: () => boolean
  destacado: string | null
  guardando: ReadonlySet<string>
}) {
  const { ref, isDropTarget } = useDroppable({ id: columna.id })
  const { source } = useDragOperation()
  const arrastrada = source ? porId.get(String(source.id)) : undefined
  const movimiento = arrastrada ? puedeMover(arrastrada, columna.id) : null
  const esOrigen = arrastrada?.columna === columna.id
  const permitido = movimiento?.ok === true

  return (
    <section
      ref={ref}
      aria-labelledby={`col-${columna.id}`}
      className={cn(
        "flex min-h-40 flex-col gap-2 rounded-[4px] border bg-muted/60 p-2 transition-[opacity,border-color,background-color]",
        arrastrada && !esOrigen && !permitido && "opacity-50",
        permitido && "border-2 border-dashed border-aprobado/60 bg-aprobado-fondo/40",
        permitido && isDropTarget && "border-solid border-aprobado bg-aprobado-fondo",
      )}
    >
      <header className="space-y-1.5 px-1 pt-1 pb-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{columna.paso}</span>
          <span className="ml-auto">
            <Avatares personas={columna.personas} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <h2 id={`col-${columna.id}`} className="text-sm font-semibold">
            {columna.titulo}
          </h2>
          <span className="rounded-full bg-card px-2 font-mono text-xs">{tarjetas.length}</span>
          {filtrado && <span className="text-[11px] text-muted-foreground">filtrado</span>}
        </div>
        <p className="text-xs text-muted-foreground">{columna.resumen}</p>
      </header>

      {permitido && (
        <p className="rounded-[4px] bg-card px-2 py-1.5 text-center text-xs font-medium text-aprobado">
          Suelta aquí para {columna.id === "aprobado" ? "aprobar" : "rechazar"}
        </p>
      )}
      {arrastrada && !esOrigen && movimiento && !movimiento.ok && isDropTarget && (
        <p className="rounded-[4px] bg-card px-2 py-1.5 text-xs">{movimiento.motivo}</p>
      )}

      {tarjetas.length === 0 ? (
        <p className="rounded-[4px] border border-dashed border-foreground/20 p-4 text-center text-xs text-muted-foreground">
          Sin pedidos
        </p>
      ) : columna.id === "aprobado" ? (
        SEDES.map((sede) => {
          const lista = porSede(tarjetas, sede)
          if (lista.length === 0) return null
          return (
            <div key={sede} className="space-y-2">
              <p className="px-1 text-xs font-semibold">
                Cola de {sede} <span className="font-mono font-normal">({lista.length})</span>
              </p>
              {lista.map((t) => (
                <TarjetaPedido
                  key={t.pedido.id}
                  tarjeta={t}
                  acabaDeArrastrar={acabaDeArrastrar}
                  destacada={t.pedido.id === destacado}
                  guardando={guardando.has(t.pedido.id) || guardando.has(t.pedido.clienteId)}
                />
              ))}
            </div>
          )
        })
      ) : (
        tarjetas.map((t) => (
          <TarjetaPedido
            key={t.pedido.id}
            tarjeta={t}
            acabaDeArrastrar={acabaDeArrastrar}
            destacada={t.pedido.id === destacado}
            guardando={guardando.has(t.pedido.id) || guardando.has(t.pedido.clienteId)}
          />
        ))
      )}
    </section>
  )
}

/* ---------- Tarjeta (se arrastra) ---------- */

function TarjetaPedido({
  tarjeta,
  acabaDeArrastrar,
  destacada = false,
  guardando = false,
}: {
  tarjeta: Tarjeta
  acabaDeArrastrar: () => boolean
  destacada?: boolean
  /** La base todavía no confirma el cambio: no se arrastra ni se abre. */
  guardando?: boolean
}) {
  const { pedido, estado, motivos, accion, columna, responsable, espera } = tarjeta
  const arrastrable = sePuedeArrastrar(tarjeta) && !guardando
  const { ref, isDragging } = useDraggable({ id: pedido.id, disabled: !arrastrable })
  const enCurso = responsable !== null
  const leToca = responsable ? RESPONSABLES[responsable] : null
  const esMia = responsable === "sandra-marcela"

  return (
    // El enlace mismo es lo que se arrastra: dnd-kit no arranca un arrastre que empieza
    // dentro de un enlace, salvo que ese enlace sea el elemento arrastrable.
    <Link
        ref={ref}
        href={`/pedido/${pedido.id}`}
        scroll={false}
        draggable={false}
        data-pedido={pedido.id}
        onClick={(e) => {
          // Al terminar de arrastrar, el navegador dispara un clic: no abrir el modal.
          if (acabaDeArrastrar() || guardando) e.preventDefault()
        }}
        aria-busy={guardando || undefined}
        className={cn(
          "block space-y-2 rounded-[4px] border bg-card p-3 shadow-xs transition-colors select-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          arrastrable && "cursor-grab active:cursor-grabbing",
          isDragging && "opacity-60 shadow-lg",
          esMia && "bg-mia",
          destacada && "ring-2 ring-foreground ring-offset-2",
          columna === "rechazado" && "opacity-80",
          guardando && "cursor-progress border-dashed",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="flex items-center gap-1">
            {arrastrable && <GripVertical aria-hidden className="-ml-1 size-3.5 text-muted-foreground" />}
            <span className="font-mono text-sm font-semibold">{pedido.id}</span>
            {pedido.origen === "prototipo" && <span className="ml-1 rounded-[4px] bg-foreground px-1 text-[10px] font-medium text-background">Nuevo</span>}
          </span>
          {guardando ? <Guardando /> : <EtiquetaEstado estado={estado} corto />}
        </div>

        <div>
          <p className="text-sm leading-snug font-medium">{pedido.cliente}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="font-mono text-foreground">{millones(pedido.valor)}</span>
            <span aria-hidden>·</span>
            <span>{pedido.sede}</span>
            {enCurso && (
              <>
                <span aria-hidden>·</span>
                <span className="font-mono">{espera.horas} h</span>
              </>
            )}
          </p>
        </div>

        {columna === "aprobar" && leToca && (
          <p className="flex items-center gap-2 text-xs">
            <Avatares personas={leToca.personas} />
            <span>
              Le toca a <span className="font-medium">{esMia ? "ti (o a Marcela)" : leToca.titulo}</span>
            </span>
          </p>
        )}

        {enCurso && !esMia && (
          <div className="flex flex-wrap gap-1">
            {motivos.map((m) => (
              <Chip key={m.etiqueta}>{m.etiqueta}</Chip>
            ))}
          </div>
        )}

        {accion && (
          <p className="flex items-center gap-1.5 border-t pt-2 text-xs font-medium">
            <QuienDecide decide={accion.decide} conPalabra={false} />
            {accion.texto}
          </p>
        )}
      </Link>
  )
}

/* ---------- Confirmar rechazo al soltar ---------- */

function ConfirmarRechazo({
  tarjeta,
  onCancelar,
  onConfirmar,
}: {
  tarjeta: Tarjeta | null
  onCancelar: () => void
  onConfirmar: (t: Tarjeta) => void
}) {
  return (
    <Dialog open={tarjeta !== null} onOpenChange={(abierto) => !abierto && onCancelar()}>
      <DialogContent className="rounded-[4px] sm:max-w-md">
        {tarjeta && (
          <>
            <DialogHeader>
              <DialogTitle>
                ¿Rechazar el pedido <span className="font-mono">{tarjeta.pedido.id}</span>?
              </DialogTitle>
              <DialogDescription>
                {tarjeta.pedido.cliente} · {tarjeta.pedido.sede} · {millones(tarjeta.pedido.valor)}
              </DialogDescription>
            </DialogHeader>
            <Pendiente>con qué criterio se rechaza y qué pasa después no está escrito. El prototipo solo cambia el estado.</Pendiente>
            <DialogFooter>
              <Button variant="outline" onClick={onCancelar}>
                Cancelar
              </Button>
              <Button onClick={() => onConfirmar(tarjeta)}>✕ Sí, rechazar</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

"use client"

// Muestra las tablas como están AHORA en la base de datos.
// Si apruebas un pedido en el tablero y vuelves aquí, aparece una fila nueva en «aprobaciones».
// Si recargas, sigue ahí.

import Link from "next/link"

import { Pendiente } from "@/components/tablero/marcas"
import { millones } from "@/lib/formato"
import { useAhora, useTablas } from "@/lib/en-pantalla"
import { USUARIO_ACTUAL } from "@/lib/tablas"
import { esperaDesde } from "@/lib/tiempo"
import { cn } from "@/lib/utils"

const INDICE = [
  { id: "relaciones", texto: "Cómo se conectan" },
  { id: "usuarios", texto: "usuarios" },
  { id: "clientes", texto: "clientes" },
  { id: "pedidos", texto: "pedidos" },
  { id: "aprobaciones", texto: "aprobaciones" },
  { id: "tableros", texto: "Tableros (próxima sesión)" },
]

export function VerTablas() {
  const t = useTablas()
  const ahora = useAhora()
  const nombreCliente = (id: string) => t.clientes.find((c) => c.id === id)?.nombre ?? "—"
  const nombreUsuario = (id: string) => t.usuarios.find((u) => u.id === id)?.nombre ?? "—"
  // Un cliente nuevo llega con «Agregar pedido»: todos sus pedidos son del prototipo.
  const clienteNuevo = (id: string) => {
    const suyos = t.pedidos.filter((p) => p.clienteId === id)
    return suyos.length > 0 && suyos.every((p) => p.origen === "prototipo")
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-6 md:px-6">
      <header className="space-y-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Datos</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Todo lo que ves en el tablero sale de estas 4 tablas. Cada dato vive en un solo lugar: el cupo está en
            «clientes», no en cada pedido. Viven en la base de datos: lo que cambies se queda aunque recargues.
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs">
            <span className="inline-block size-3 rounded-[2px] border bg-aprobado-fondo" /> Filas que se agregaron con el
            prototipo. Quedan guardadas en la base.
          </p>
        </div>
        <nav aria-label="En esta página" className="flex flex-wrap gap-2">
          {INDICE.map((i) => (
            <a key={i.id} href={`#${i.id}`} className="rounded-[4px] border bg-card px-2 py-1 font-mono text-xs hover:border-foreground/40">
              {i.texto}
            </a>
          ))}
        </nav>
      </header>

      <section id="relaciones" className="scroll-mt-20 space-y-3">
        <Titulo titulo="Cómo se conectan" bajada="Las tablas se unen por el id. Una flecha = «apunta a»." />
        <Diagrama
          conteo={{
            usuarios: t.usuarios.length,
            clientes: t.clientes.length,
            pedidos: t.pedidos.length,
            aprobaciones: t.aprobaciones.length,
          }}
        />
        <ul className="grid gap-2 text-sm md:grid-cols-3">
          <Relacion>
            Un <b>cliente</b> tiene muchos <b>pedidos</b>. Cada pedido guarda <code>clienteId</code>.
          </Relacion>
          <Relacion>
            Un <b>pedido</b> tiene como mucho una <b>aprobación</b>. La aprobación guarda <code>pedidoId</code>.
          </Relacion>
          <Relacion>
            Cada <b>aprobación</b> la hizo un <b>usuario</b>. La aprobación guarda <code>usuarioId</code>.
          </Relacion>
        </ul>
      </section>

      <Tabla
        id="usuarios"
        archivo="base de datos · public.usuarios"
        bajada="Quién usa el sistema y decide."
        columnas={["id", "nombre", "rol", "aprueba"]}
        filas={t.usuarios.map((u) => ({
          id: u.id,
          celdas: [
            <Id key="id" id={u.id} />,
            <span key="n">
              {u.nombre}
              {u.id === USUARIO_ACTUAL && <span className="ml-1.5 text-xs text-muted-foreground">(tú, en el prototipo)</span>}
            </span>,
            u.rol,
            u.aprueba,
          ],
        }))}
      />

      <Tabla
        id="clientes"
        archivo="base de datos · public.clientes"
        bajada="El maestro de clientes. Cada cliente aparece una vez, aunque tenga muchos pedidos."
        columnas={["id", "nombre", "cupo", "plazoDias", "tieneNit", "carteraVencida", "abiertosFuera"]}
        filas={t.clientes.map((c) => ({
          id: c.id,
          nuevo: clienteNuevo(c.id),
          celdas: [
            <Id key="id" id={c.id} />,
            c.nombre,
            <Num key="cupo" falta={c.cupo === null}>{c.cupo === null ? "vacío" : millones(c.cupo)}</Num>,
            <Num key="plazo" falta={c.plazoDias === null}>{c.plazoDias === null ? "vacío" : `${c.plazoDias} días`}</Num>,
            <SiNo key="nit" valor={c.tieneNit} malo={false} />,
            <SiNo key="cartera" valor={c.carteraVencida} malo />,
            <Num key="abiertos">{millones(c.abiertosFuera)}</Num>,
          ],
        }))}
      />

      <Tabla
        id="pedidos"
        archivo="base de datos · public.pedidos"
        bajada="Cada pedido a crédito. clienteId dice de quién es: de ahí salen cupo, plazo, NIT y cartera."
        columnas={["id", "clienteId", "sede", "valor", "entroEl", "mensajeEnviado"]}
        filas={t.pedidos.map((p) => ({
          id: p.id,
          nuevo: p.origen === "prototipo",
          celdas: [
            <Link key="id" href={`/pedido/${p.id}`} className="font-mono underline underline-offset-4">
              {p.id}
            </Link>,
            <Ref key="c" id={p.clienteId} texto={nombreCliente(p.clienteId)} />,
            p.sede,
            <Num key="v">{millones(p.valor)}</Num>,
            <Num key="h">
              {new Date(p.entroEl).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short", timeZone: "America/Bogota" })} · {esperaDesde(p.entroEl, ahora).horas} h
            </Num>,
            <SiNo key="m" valor={p.mensajeEnviado} malo={false} />,
          ],
        }))}
      />

      <Tabla
        id="aprobaciones"
        archivo="base de datos · public.aprobaciones"
        bajada="Una fila cada vez que alguien aprueba o rechaza. Arrastra una tarjeta en el tablero y vuelve aquí."
        columnas={["id", "pedidoId", "usuarioId", "decision", "fecha"]}
        vacia="Todavía nadie ha decidido nada. Aprueba o rechaza un pedido en el tablero y aparecerá aquí."
        filas={t.aprobaciones.map((a) => ({
          id: a.id,
          nuevo: true,
          celdas: [
            <Id key="id" id={a.id} />,
            <Ref key="p" id={a.pedidoId} texto={nombreCliente(t.pedidos.find((p) => p.id === a.pedidoId)?.clienteId ?? "")} />,
            <Ref key="u" id={a.usuarioId} texto={nombreUsuario(a.usuarioId)} />,
            a.decision === "aprobado" ? "✓ aprobado" : "✕ rechazado",
            <span key="f" className="font-mono text-xs">
              {new Date(a.fecha).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" })}
            </span>,
          ],
        }))}
      />

      <section id="tableros" className="scroll-mt-20 space-y-3">
        <Titulo
          titulo="Tableros (próxima sesión)"
          bajada="Preguntas para decidir que solo se responden cruzando tablas. Con la base de datos, se vuelven gráficos."
        />
        <ul className="grid gap-2 md:grid-cols-2">
          {PREGUNTAS.map((p) => (
            <li key={p.pregunta} className="space-y-1.5 rounded-[4px] border bg-card p-3 text-sm">
              <p className="font-medium">{p.pregunta}</p>
              <p className="flex flex-wrap gap-1">
                {p.tablas.map((n) => (
                  <a key={n} href={`#${n}`} className="rounded-[4px] bg-muted px-1.5 py-0.5 font-mono text-[11px]">
                    {n}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
        <Pendiente>
          los tableros no están construidos todavía.
        </Pendiente>
      </section>
    </div>
  )
}

const PREGUNTAS = [
  { pregunta: "¿Cuánta plata está esperando aprobación, y a quién le toca?", tablas: ["pedidos", "clientes", "aprobaciones"] },
  { pregunta: "¿Cuánto se demora cada persona en decidir?", tablas: ["pedidos", "aprobaciones", "usuarios"] },
  { pregunta: "¿Qué clientes viven pasados de su cupo?", tablas: ["clientes", "pedidos"] },
  { pregunta: "¿Cuántos pedidos se detienen por falta de un dato, y cuál dato falta más?", tablas: ["clientes", "pedidos"] },
  { pregunta: "¿Qué sede tiene más pedidos esperando?", tablas: ["pedidos", "aprobaciones"] },
  { pregunta: "¿Cuántos pedidos aprueba Andrés frente a Sandra y Marcela?", tablas: ["aprobaciones", "usuarios", "pedidos"] },
]

function Diagrama({ conteo }: { conteo: Record<"usuarios" | "clientes" | "pedidos" | "aprobaciones", number> }) {
  const caja = (nombre: keyof typeof conteo, campos: string[]) => (
    <a
      href={`#${nombre}`}
      className="block min-w-36 rounded-[4px] border-2 border-foreground/80 bg-card text-left hover:bg-muted/50"
    >
      <span className="flex items-baseline justify-between gap-2 border-b-2 border-foreground/80 px-2 py-1">
        <span className="font-mono text-sm font-semibold">{nombre}</span>
        <span className="font-mono text-[11px] text-muted-foreground">{conteo[nombre]} filas</span>
      </span>
      <span className="block space-y-0.5 px-2 py-1.5 font-mono text-[11px]">
        {campos.map((c) => (
          <span key={c} className={cn("block", c.endsWith("Id") && "font-semibold")}>
            {c.endsWith("Id") ? `→ ${c}` : c}
          </span>
        ))}
      </span>
    </a>
  )
  const flecha = (texto: string) => (
    <span className="flex flex-col items-center px-1 text-center text-[11px] text-muted-foreground">
      <span className="hidden text-lg leading-none text-foreground md:block">⟵</span>
      <span className="text-lg leading-none text-foreground md:hidden">↑</span>
      {texto}
    </span>
  )

  return (
    <div className="flex flex-col items-stretch gap-2 overflow-x-auto rounded-[4px] border bg-muted/30 p-4 md:flex-row md:items-center">
      {caja("clientes", ["id", "nombre", "cupo", "plazoDias", "…"])}
      {flecha("1 cliente · muchos pedidos")}
      {caja("pedidos", ["id", "clienteId", "sede", "valor", "…"])}
      {flecha("1 pedido · 0 o 1 aprobación")}
      {caja("aprobaciones", ["id", "pedidoId", "usuarioId", "decision", "fecha"])}
      <span className="flex flex-col items-center px-1 text-center text-[11px] text-muted-foreground">
        <span className="hidden text-lg leading-none text-foreground md:block">⟶</span>
        <span className="text-lg leading-none text-foreground md:hidden">↓</span>
        la hizo un usuario
      </span>
      {caja("usuarios", ["id", "nombre", "rol", "aprueba"])}
    </div>
  )
}

function Tabla({
  id,
  archivo,
  bajada,
  columnas,
  filas,
  vacia,
}: {
  id: string
  archivo: string
  bajada: string
  columnas: string[]
  filas: { id: string; nuevo?: boolean; celdas: React.ReactNode[] }[]
  vacia?: string
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Titulo titulo={id} bajada={bajada} mono />
        <span className="font-mono text-[11px] text-muted-foreground">
          {filas.length} {filas.length === 1 ? "fila" : "filas"} · {archivo}
        </span>
      </div>
      <div className="overflow-x-auto rounded-[4px] border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              {columnas.map((c) => (
                <th key={c} className="px-3 py-2 text-left font-mono text-[11px] font-semibold whitespace-nowrap">
                  {c.endsWith("Id") ? `→ ${c}` : c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filas.length === 0 && (
              <tr>
                <td colSpan={columnas.length} className="px-3 py-6 text-center text-sm text-muted-foreground">
                  {vacia}
                </td>
              </tr>
            )}
            {filas.map((f) => (
              <tr key={f.id} id={f.id} className={cn("scroll-mt-20 target:bg-mia", f.nuevo && "bg-aprobado-fondo")}>
                {f.celdas.map((c, i) => (
                  <td key={i} className="px-3 py-1.5 whitespace-nowrap">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Titulo({ titulo, bajada, mono }: { titulo: string; bajada: string; mono?: boolean }) {
  return (
    <div>
      <h2 className={cn("text-lg font-semibold tracking-tight", mono && "font-mono")}>{titulo}</h2>
      <p className="text-sm text-muted-foreground">{bajada}</p>
    </div>
  )
}

function Relacion({ children }: { children: React.ReactNode }) {
  return <li className="rounded-[4px] border bg-card p-3 [&_code]:font-mono [&_code]:text-xs">{children}</li>
}

const Id = ({ id }: { id: string }) => <span className="font-mono">{id}</span>

/** Un id que apunta a otra tabla: enlaza a esa fila. */
function Ref({ id, texto }: { id: string; texto: string }) {
  return (
    <a href={`#${id}`} className="group">
      <span className="font-mono underline underline-offset-4">{id}</span>
      <span className="ml-1.5 text-xs text-muted-foreground group-hover:text-foreground">{texto}</span>
    </a>
  )
}

function Num({ children, falta }: { children: React.ReactNode; falta?: boolean }) {
  return <span className={cn("font-mono", falta && "text-vencido italic")}>{children}</span>
}

function SiNo({ valor, malo }: { valor: boolean; malo: boolean }) {
  return <span className={cn("font-mono", valor === malo && "font-semibold text-vencido")}>{valor ? "sí" : "no"}</span>
}

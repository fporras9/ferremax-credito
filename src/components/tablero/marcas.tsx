// Piezas visuales pequeñas que se repiten en todo el prototipo.
// Regla del design system: un estado nunca va solo en color; lleva símbolo y palabra.

import type { Decide } from "@/lib/reglas"
import type { EstadoTarjeta, Persona } from "@/lib/tablero"
import { cn } from "@/lib/utils"

/* ■ Regla · ◆ IA · ● Persona */
export const FORMA: Record<Decide, { simbolo: string; palabra: string }> = {
  regla: { simbolo: "■", palabra: "Regla" },
  ia: { simbolo: "◆", palabra: "IA" },
  persona: { simbolo: "●", palabra: "Persona" },
  "sin-regla": { simbolo: "—", palabra: "Sin regla escrita" },
}

export function QuienDecide({ decide, conPalabra = true, className }: { decide: Decide; conPalabra?: boolean; className?: string }) {
  const f = FORMA[decide]
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap", className)} title={f.palabra}>
      <span aria-hidden>{f.simbolo}</span>
      {conPalabra ? f.palabra : <span className="sr-only">{f.palabra}</span>}
    </span>
  )
}

export function Leyenda({ className }: { className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground", className)}>
      <span>Quién decide:</span>
      <QuienDecide decide="regla" />
      <QuienDecide decide="ia" />
      <QuienDecide decide="persona" />
    </p>
  )
}

export const ESTADO: Record<EstadoTarjeta, { texto: string; corto: string; clase: string }> = {
  "en-plazo": { texto: "○ En plazo", corto: "○ En plazo", clase: "border border-foreground/15 text-muted-foreground" },
  "paso-24": { texto: "! Pasó 24 horas", corto: "! +24 h", clase: "bg-aviso-fondo text-aviso" },
  "paso-48": { texto: "!! Pasó 48 horas", corto: "!! +48 h", clase: "bg-vencido-fondo text-vencido" },
  "falta-dato": { texto: "? Falta un dato", corto: "? Falta dato", clase: "bg-aviso-fondo text-aviso" },
  aprobado: { texto: "✓ Aprobado", corto: "✓ Aprobado", clase: "bg-aprobado-fondo text-aprobado" },
  rechazado: { texto: "✕ Rechazado", corto: "✕ Rechazado", clase: "bg-foreground text-background" },
}

export function EtiquetaEstado({ estado, corto, className }: { estado: EstadoTarjeta; corto?: boolean; className?: string }) {
  const e = ESTADO[estado]
  return (
    <span className={cn("inline-block rounded-[4px] px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", e.clase, className)}>
      {corto ? e.corto : e.texto}
    </span>
  )
}

/** El cambio ya se ve, pero la base todavía no lo confirma. */
export function Guardando() {
  return (
    <span className="inline-block animate-pulse rounded-[4px] border border-dashed border-foreground/40 px-1.5 py-0.5 text-xs font-medium whitespace-nowrap">
      Guardando…
    </span>
  )
}

export function Avatar({ persona, className }: { persona: Persona; className?: string }) {
  return (
    <span
      title={`${persona.nombre} · ${persona.rol}`}
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-card bg-foreground/10 text-[11px] font-semibold",
        className,
      )}
    >
      {persona.iniciales}
    </span>
  )
}

export function Avatares({ personas }: { personas: Persona[] }) {
  if (personas.length === 0) return null
  return (
    <span className="flex -space-x-2">
      {personas.map((p) => (
        <Avatar key={p.nombre} persona={p} />
      ))}
    </span>
  )
}

export function Pendiente({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("rounded-[4px] border border-dashed border-foreground/30 px-2 py-1 text-xs text-muted-foreground", className)}>
      <span className="font-medium text-foreground">Pendiente:</span> {children}
    </p>
  )
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block rounded-[4px] border border-foreground/15 bg-card px-1.5 py-0.5 text-[11px] whitespace-nowrap", className)}>
      {children}
    </span>
  )
}

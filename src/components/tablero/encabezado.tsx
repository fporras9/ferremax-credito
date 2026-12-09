"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { PERSONAS } from "@/lib/tablero"
import { cn } from "@/lib/utils"

import { Avatar } from "./marcas"

const MENU = [
  { href: "/", texto: "Tablero" },
  { href: "/datos", texto: "Datos" },
  { href: "/reglas", texto: "Reglas" },
] as const

export function Encabezado() {
  const ruta = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-[4px] bg-foreground text-sm font-bold text-background">
            F
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Ferremax</span>
            <span className="block text-[11px] text-muted-foreground">Aprobación de crédito</span>
          </span>
        </Link>

        <nav aria-label="Menú" className="flex h-full items-stretch gap-1">
          {MENU.map((m) => {
            const activo = m.href === "/" ? ruta === "/" || ruta.startsWith("/pedido") : ruta.startsWith(m.href)
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "flex items-center border-b-2 px-3 text-sm transition-colors",
                  activo ? "border-foreground font-semibold" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {m.texto}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <span
            className="hidden rounded-[4px] border border-dashed border-foreground/40 px-1.5 py-0.5 text-[11px] leading-tight sm:inline-block"
            title="Los datos viven en una base de datos: lo que cambies se queda aunque recargues."
          >
            <span className="block font-medium">Con base de datos · datos de ejemplo</span>
            <span className="block text-muted-foreground">Lo que cambies se queda al recargar</span>
          </span>
          <span className="flex items-center gap-2 text-sm">
            <Avatar persona={PERSONAS.sandra} className="border-0" />
            <span className="hidden leading-tight md:block">
              <span className="block text-[11px] text-muted-foreground">Viendo como</span>
              <span className="block font-medium">Sandra Beltrán</span>
            </span>
          </span>
        </div>
      </div>
    </header>
  )
}

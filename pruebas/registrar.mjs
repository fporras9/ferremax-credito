// Deja que `node --test` corra los archivos .ts de src/ sin dependencias nuevas.
// Node ya quita los tipos de TypeScript; este archivo solo le enseña a encontrar
// los imports sin extensión («./tablas» → tablas.ts o tablas/index.ts) y el atajo «@/» → src/,
// como lo hace Next.
import { existsSync, statSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"

const SRC = new URL("../src/", import.meta.url)

function archivo(url) {
  const ruta = fileURLToPath(url)
  if (existsSync(ruta) && statSync(ruta).isFile()) return url
  for (const fin of [".ts", ".tsx", "/index.ts"]) {
    if (existsSync(ruta + fin)) return pathToFileURL(ruta + fin).href
  }
  return null
}

registerHooks({
  resolve(especificador, contexto, siguiente) {
    let url = null
    if (especificador.startsWith("@/")) url = new URL(especificador.slice(2), SRC).href
    else if (/^\.\.?\//.test(especificador) && contexto.parentURL?.startsWith("file:"))
      url = new URL(especificador, contexto.parentURL).href
    const hallado = url && archivo(url)
    return siguiente(hallado || especificador, contexto)
  },
})

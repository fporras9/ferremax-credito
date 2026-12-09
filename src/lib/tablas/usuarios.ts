// TABLA: usuarios
// Quién usa el sistema y decide. Nombres ficticios del caso (BRIEF.md, sección 5).
// Los datos viven en la base de datos (public.usuarios). Aquí solo está la forma de la fila.

export type Usuario = {
  id: string
  nombre: string
  iniciales: string
  rol: string
  /** Qué puede aprobar, en palabras. La regla de verdad está en src/lib/reglas.ts. */
  aprueba: string
}

/** Quien usa el prototipo. No hay inicio de sesión: siempre es Sandra. */
export const USUARIO_ACTUAL = "U-01"

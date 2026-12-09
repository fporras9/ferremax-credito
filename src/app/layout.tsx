import type { Metadata } from "next";
import { Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import { DatosDeLaBase } from "@/components/datos-de-la-base";
import { Encabezado } from "@/components/tablero/encabezado";
import "./globals.css";

// Letra del design system: Schibsted Grotesk (si no, Arial).
// Cifras y números de pedido en Geist Mono (si no, Consolas).
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  fallback: ["Arial", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  fallback: ["Consolas", "monospace"],
});

export const metadata: Metadata = {
  title: "Tablero de crédito · Ferremax (prototipo)",
  description: "Prototipo con datos de ejemplo de la bandeja de aprobación de crédito de Ferremax",
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${schibsted.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Encabezado />
        <DatosDeLaBase>
          <main className="flex-1">{children}</main>
          {modal}
        </DatosDeLaBase>
      </body>
    </html>
  );
}

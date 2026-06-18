import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mundial 2026 IA Predictor",
  description: "Analisis estadistico de todos los mercados del Mundial 2026. Predicciones generadas por IA basadas en modelos probabilisticos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0f]">
        <header className="border-b border-[#1e1e2a] bg-[#12121a]/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <h1 className="text-lg font-bold tracking-tight">
                <span className="text-[#00ff88]">MUNDIAL</span>
                <span className="text-[#737373] ml-2">2026</span>
              </h1>
            </Link>
            <nav className="flex items-center gap-1 font-mono text-xs uppercase tracking-wider">
              <Link
                href="/"
                className="px-3 py-1.5 rounded text-[#e5e5e5] hover:text-[#00ff88] hover:bg-[#1e1e2a] transition-colors"
              >
                Inicio
              </Link>
              <Link
                href="/bracket"
                className="px-3 py-1.5 rounded text-[#e5e5e5] hover:text-[#00ff88] hover:bg-[#1e1e2a] transition-colors"
              >
                Bracket
              </Link>
              <details className="relative group">
                <summary className="list-none px-3 py-1.5 rounded text-[#e5e5e5] hover:text-[#00ff88] hover:bg-[#1e1e2a] transition-colors cursor-pointer">
                  Grupos
                </summary>
                <div className="absolute right-0 top-full mt-2 grid grid-cols-4 gap-1 p-2 bg-[#12121a] border border-[#1e1e2a] rounded shadow-lg z-50">
                  {["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map((g) => (
                    <a
                      key={g}
                      href={`/grupo/${g}`}
                      className="flex items-center justify-center w-9 h-9 rounded text-[#737373] hover:text-[#00ff88] hover:bg-[#1e1e2a] transition-colors"
                    >
                      {g}
                    </a>
                  ))}
                </div>
              </details>
            </nav>
            <div className="hidden md:flex items-center gap-4 text-xs text-[#737373] font-mono shrink-0">
              <span>IA PREDICTOR</span>
              <span className="text-[#00ff88]">v1.0</span>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[#1e1e2a] bg-[#12121a]/50 py-4">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-xs text-[#737373] font-mono">
              ANALISIS ESTADISTICO DE ENTRETENIMIENTO. NO ES ASESORIA DE APUESTAS.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

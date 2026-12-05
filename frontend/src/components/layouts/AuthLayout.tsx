import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { archivo, instrument } from "@/lib/fonts";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div data-mode="dark" className={`igd ${archivo.variable} ${instrument.variable} relative flex min-h-screen flex-col overflow-hidden`}>
      <header className="relative z-10 flex items-center justify-between gap-4 px-[max(5vw,18px)] py-4">
        <Link href="/" aria-label="Invergrasas, inicio" className="flex items-center gap-2.5 rounded-lg">
          <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7">
            <path d="M16 3c5 7 9 11.5 9 17a9 9 0 0 1-18 0c0-5.5 4-10 9-17z" fill="#f2b632" />
            <path d="M12 21a4 4 0 0 0 4 4" stroke="#0c2117" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
          <span className="num text-xl font-extrabold">Invergrasas</span>
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:bg-soft">
          <ArrowLeft size={16} /> Volver al inicio
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-12 px-[max(5vw,18px)] py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="ig-stag relative hidden min-h-[520px] flex-col justify-end lg:flex">
          <div aria-hidden="true" className="ig-blob absolute left-[12%] top-0 h-72 w-72 xl:h-80 xl:w-80" />
          <p className="num relative text-6xl font-extrabold leading-[0.95] xl:text-7xl">
            Del fruto
            <br />a la <span className="text-gold">caneca</span>
          </p>
          <p className="relative mt-5 max-w-[42ch] text-lg text-mute">
            Entra al panel de operaciones: entregas, inventario de envases, certificados y clientes en un solo lugar.
          </p>
        </section>

        <div className="ig-enter card mx-auto w-full max-w-md p-6 sm:p-9">{children}</div>
      </main>

      <footer className="relative z-10 border-t border-line px-[max(5vw,18px)] py-5 text-sm text-mute">
        © {new Date().getFullYear()} Invergrasas S.A.S. · Oleína y aceite de palma RBD
      </footer>
    </div>
  );
}

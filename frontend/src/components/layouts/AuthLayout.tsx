import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { archivo, instrument } from "@/lib/fonts";
import BrandLogo from "@/components/ui/BrandLogo";
import PalmOilScene from "@/components/auth/PalmOilScene";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div data-mode="dark" className={`igd ${archivo.variable} ${instrument.variable} relative flex min-h-screen flex-col overflow-hidden`}>
      <header className="relative z-10 flex items-center justify-between gap-4 px-[max(5vw,18px)] py-4">
        <Link href="/" aria-label="Invergrasas, inicio" className="rounded-xl transition-transform hover:scale-105">
          <BrandLogo className="h-14 sm:h-[76px]" />
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:bg-soft">
          <ArrowLeft size={16} /> Volver al inicio
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1240px] flex-1 content-center items-center gap-2 lg:gap-12 px-[max(5vw,18px)] py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="ig-stag flex min-w-0 flex-col justify-end">
          <PalmOilScene className="h-56 w-full sm:h-72 lg:h-[430px]" />
          <div className="hidden lg:block">
            <p className="num text-6xl font-extrabold leading-[0.95] xl:text-7xl">
              Del fruto
              <br />a la <span className="text-gold">caneca</span>
            </p>
            <p className="mt-5 max-w-[42ch] text-lg text-mute">
              Entra al panel de operaciones: entregas, inventario de envases, certificados y clientes en un solo lugar.
            </p>
          </div>
        </section>

        <div className="ig-enter card mx-auto w-full max-w-md p-6 sm:p-9">{children}</div>
      </main>

      <footer className="relative z-10 border-t border-line px-[max(5vw,18px)] py-5 text-sm text-mute">
        © {new Date().getFullYear()} Invergrasas S.A.S. · Oleína y aceite de palma RBD
      </footer>
    </div>
  );
}

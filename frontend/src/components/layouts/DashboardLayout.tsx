"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Archivo, Instrument_Sans } from "next/font/google";
import Header from "@/components/dashboard/Header";
import Sidebar from "@/components/dashboard/Sidebar";
import { getSession, type SessionUser } from "@/lib/session";

const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });

const MODE_KEY = "ig-mode";
type Mode = "light" | "dark";

const sinSuscripcion = () => () => {};

function modoInicial(): Mode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // sin almacenamiento: se usa la preferencia del sistema
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  // false en el servidor y durante la hidratación: así el primer dibujo coincide
  // en ambos lados, aunque la sesión y el tema solo existan en el navegador
  const hidratado = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState<Mode>(modoInicial);
  const [session] = useState(() => (typeof window === "undefined" ? null : getSession()));
  const user: SessionUser | undefined = session?.user;

  useEffect(() => {
    if (!session) {
      router.replace("/login");
      return;
    }
    if (session.user.debe_cambiar_password) {
      router.replace("/cambiar-password");
      return;
    }
    const timeout = window.setTimeout(() => router.replace("/login"), Math.max(session.expiresAt - Date.now(), 0));
    return () => window.clearTimeout(timeout);
  }, [router, session]);

  const toggleMode = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      // la elección solo dura esta visita
    }
  };

  if (!hidratado || !session || session.user.debe_cambiar_password) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas text-sm font-medium text-mute">
        Cargando dashboard...
      </div>
    );
  }

  return (
    <div data-mode={mode} className={`igd ${archivo.variable} ${instrument.variable} min-h-screen`}>
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar user={user} />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="h-full w-fit" onClick={(event) => event.stopPropagation()}>
            <Sidebar mobile onClose={() => setSidebarOpen(false)} user={user} />
          </div>
        </div>
      )}

      <div className="min-h-screen min-w-0 lg:pl-[264px]">
        <Header onOpenSidebar={() => setSidebarOpen(true)} mode={mode} onToggleMode={toggleMode} />
        <main className="max-w-[1360px] px-4 py-6 pb-16 md:px-9 md:py-9">
          <div className="ig-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { Bell, Clock, Menu } from "lucide-react";

const TITULOS: Record<string, string> = {
  entregas: "Entregas",
  inventario: "Inventario",
  certificados: "Certificados",
  cotizaciones: "Cotizaciones",
  empresas: "Empresas",
  clientes: "Clientes",
  catalogos: "Catálogos",
  usuarios: "Usuarios",
};

type HeaderProps = {
  onOpenSidebar: () => void;
  mode: "light" | "dark";
  onToggleMode: () => void;
};

const hoy = () =>
  new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "long" }).format(new Date());

const box = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surf px-3.5 text-sm text-mute";

export default function Header({ onOpenSidebar, mode, onToggleMode }: HeaderProps) {
  const titulo = TITULOS[usePathname().split("/")[2] ?? ""] ?? "Dashboard";
  const dark = mode === "dark";

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-canvas/85 px-4 py-3 backdrop-blur md:px-9">
      <button type="button" aria-label="Abrir menú" onClick={onOpenSidebar} className={`${box} w-11 justify-center !px-0 lg:hidden`}>
        <Menu size={19} />
      </button>
      <div className="min-w-0">
        <p className="hidden text-xs text-mute sm:block">Panel operativo</p>
        <p className="truncate text-[17px] font-bold">{titulo}</p>
      </div>
      <div className="flex-1" />
      <span className={`${box} hidden md:inline-flex`}>
        <span className="ig-dot" /> En línea
      </span>
      <span className={`${box} hidden md:inline-flex`}>
        <Clock size={16} /> {hoy()}
      </span>
      <button type="button" role="switch" aria-checked={dark} aria-label="Modo oscuro" onClick={onToggleMode} className={`${box} !rounded-full !pr-1.5`}>
        <span className="hidden sm:inline">{dark ? "Oscuro" : "Claro"}</span>
        <span className="relative block h-7 w-[46px] rounded-full border border-line bg-surf2">
          <span className={`absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-goldf transition-transform duration-300 ${dark ? "translate-x-[18px]" : ""}`} />
        </span>
      </button>
      <button type="button" aria-label="Notificaciones" className={`${box} w-11 justify-center !px-0`}>
        <Bell size={18} />
      </button>
    </header>
  );
}

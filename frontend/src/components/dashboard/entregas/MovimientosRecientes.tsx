"use client";

import { useState } from "react";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { puede } from "@/lib/permisos";
import MovimientosLista from "./MovimientosLista";

// Latest entregas and recolecciones on the dashboard home
export default function MovimientosRecientes() {
  const [session] = useState(() => (typeof window === "undefined" ? null : getSession()));
  if (!session || !puede(session.user.rol, "movimientos", "leer")) return null;
  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="text-[17px] font-bold">Últimas entregas</h2>
        <Link href="/dashboard/entregas" className="text-sm font-semibold text-brand hover:underline">
          Ver todas
        </Link>
      </div>
      <MovimientosLista filtros={{}} token={session.token} rol={session.user.rol} limite={8} />
    </div>
  );
}

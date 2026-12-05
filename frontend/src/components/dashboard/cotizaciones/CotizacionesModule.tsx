"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import FormError from "@/components/ui/FormError";
import {
  cambiarEstadoCotizacion,
  listarCotizaciones,
  type Cotizacion,
  type EstadoCotizacion,
} from "@/lib/cotizaciones";
import { puede } from "@/lib/permisos";
import { getSession } from "@/lib/session";

const ESTADOS: Record<EstadoCotizacion, { label: string; clase: string }> = {
  NUEVA: { label: "Nueva", clase: "bg-warnbg text-warn" },
  CONTACTADA: { label: "Contactada", clase: "bg-infobg text-info" },
  CERRADA: { label: "Cerrada", clase: "bg-okbg text-ok" },
};
const FILTROS: (EstadoCotizacion | "TODAS")[] = ["TODAS", "NUEVA", "CONTACTADA", "CERRADA"];

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" }).format(new Date(iso));

export default function CotizacionesModule() {
  const [session] = useState(() => (typeof window === "undefined" ? null : getSession()));
  const token = session?.token;
  const permitido = puede(session?.user.rol, "cotizaciones", "leer");
  const [filas, setFilas] = useState<Cotizacion[] | null>(null);
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("TODAS");
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    if (!token || !permitido) return;
    try {
      setFilas(await listarCotizaciones(token));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar las solicitudes.");
    }
  }, [token, permitido]);

  useEffect(() => {
    const inicio = window.setTimeout(cargar, 0);
    return () => window.clearTimeout(inicio);
  }, [cargar]);

  const cambiar = async (id: string, estado: EstadoCotizacion) => {
    if (!token) return;
    try {
      await cambiarEstadoCotizacion(id, estado, token);
      await cargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar el estado.");
    }
  };

  if (!permitido) return <p className="card p-6 text-sm text-mute">No tienes permisos para ver las cotizaciones.</p>;

  const visibles = filas?.filter((f) => filtro === "TODAS" || f.estado === filtro) ?? [];

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Cotizaciones</h1>
        <p className="text-sm text-mute">Solicitudes que llegan desde la página principal.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${filtro === f ? "border-brand bg-brand text-brand-ink" : "border-line bg-surf text-mute hover:text-ink"}`}
          >
            {f === "TODAS" ? "Todas" : ESTADOS[f].label} · {filas?.filter((x) => f === "TODAS" || x.estado === f).length ?? 0}
          </button>
        ))}
      </div>

      <FormError message={error} />

      {!filas && !error && <p className="text-sm text-mute">Cargando solicitudes...</p>}
      {filas && visibles.length === 0 && <p className="card p-6 text-sm text-mute">No hay solicitudes en esta vista.</p>}

      <div className="grid gap-4 xl:grid-cols-2">
        {visibles.map((c) => (
          <article key={c.id} className="card flex flex-col gap-3 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="num text-xs text-mute">{c.referencia} · {fecha(c.created_at)}</p>
                <h2 className="truncate text-lg font-bold text-ink">{c.nombre}</h2>
                {c.empresa && <p className="truncate text-sm text-mute">{c.empresa}</p>}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${ESTADOS[c.estado].clase}`}>{ESTADOS[c.estado].label}</span>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              {c.canecas_oleina > 0 && <span className="rounded-lg bg-soft px-3 py-1.5">Oleína: {c.canecas_oleina} {c.canecas_oleina === 1 ? "caneca" : "canecas"}/mes</span>}
              {c.canecas_rbd > 0 && <span className="rounded-lg bg-soft px-3 py-1.5">Palma RBD: {c.canecas_rbd} {c.canecas_rbd === 1 ? "caneca" : "canecas"}/mes</span>}
            </div>
            {c.mensaje && <p className="whitespace-pre-line break-words rounded-lg bg-surf2 p-3 text-sm">{c.mensaje}</p>}
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-mute">
              <a className="inline-flex items-center gap-1.5 hover:text-ink" href={`mailto:${c.email}?subject=Cotización ${c.referencia}`}><Mail size={15} />{c.email}</a>
              <a className="inline-flex items-center gap-1.5 hover:text-ink" href={`tel:${c.telefono.replace(/[^\d+]/g, "")}`}><Phone size={15} />{c.telefono}</a>
              <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{c.ciudad}</span>
            </div>
            {puede(session?.user.rol, "cotizaciones", "gestionar") && (
              <label className="mt-auto flex items-center gap-2 text-sm text-mute">
                Estado
                <select
                  value={c.estado}
                  onChange={(e) => cambiar(c.id, e.target.value as EstadoCotizacion)}
                  className="rounded-lg border border-line bg-surf px-3 py-2 text-ink"
                >
                  {Object.entries(ESTADOS).map(([valor, { label }]) => (
                    <option key={valor} value={valor}>{label}</option>
                  ))}
                </select>
              </label>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

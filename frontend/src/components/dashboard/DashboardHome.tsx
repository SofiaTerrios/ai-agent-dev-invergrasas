"use client";

import { useEffect, useState, type ElementType } from "react";
import Link from "next/link";
import { AlertTriangle, Boxes, FileBadge, Plus, Truck, Users } from "lucide-react";
import GraficasOperacion, { MESES_MAX, inicioDeMes } from "@/components/dashboard/GraficasOperacion";
import MovimientosRecientes from "@/components/dashboard/entregas/MovimientosRecientes";
import FormError from "@/components/ui/FormError";
import { fetchAllNodes, graphqlRequest } from "@/lib/graphql";
import { getSession } from "@/lib/session";
import { puede } from "@/lib/permisos";
import {
  GET_MOVIMIENTOS_QUERY,
  GET_SALDOS_QUERY,
  entrega,
  hoyEnBogota,
  type Movimiento,
  type SaldoEnvase,
} from "@/graphql/movimientos";
import { GET_CERTIFICADOS_QUERY, TIPO_LABELS, type Certificado } from "@/graphql/certificados";

const SEMANAS = 8;
const DIAS_AVISO = 30;
const DIA = 864e5;

// Fechas "YYYY-MM-DD" a número de día, sin que la zona horaria las mueva
const dia = (fecha: string) => Date.parse(`${fecha.slice(0, 10)}T00:00:00Z`) / DIA;
const isoDeDia = (n: number) => new Date(n * DIA).toISOString().slice(0, 10);
const corta = (n: number) => `${isoDeDia(n).slice(8)}/${isoDeDia(n).slice(5, 7)}`;

type Datos = {
  movimientos: Movimiento[] | null;
  clientes: number | null;
  saldos: SaldoEnvase[] | null;
  certificados: Certificado[] | null;
};

const VACIO: Datos = { movimientos: null, clientes: null, saldos: null, certificados: null };

function Kpi({ titulo, valor, nota, Icono, tono }: { titulo: string; valor: number | null; nota: string; Icono: ElementType; tono: string }) {
  return (
    <article className="card p-4 transition-transform hover:-translate-y-0.5 sm:p-5">
      <div className="flex items-center justify-between gap-2 text-sm font-medium text-mute">
        <span>{titulo}</span>
        <span className={`hidden h-9 w-9 flex-shrink-0 place-items-center rounded-[10px] sm:grid ${tono}`}>
          <Icono size={18} />
        </span>
      </div>
      <p className="num mt-3 text-4xl font-extrabold">{valor === null ? "…" : valor.toLocaleString("es-CO")}</p>
      <p className="mt-1.5 text-[13px] text-mute">{nota}</p>
    </article>
  );
}

function GraficaSemanas({ valores, etiquetas }: { valores: number[]; etiquetas: string[] }) {
  const max = Math.max(1, ...valores);
  return (
    <div className="flex h-60 items-stretch gap-2 p-5" role="img" aria-label={`Entregas por semana: ${valores.join(", ")}`}>
      {valores.map((v, i) => (
        <div key={etiquetas[i]} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-bold">{v}</span>
            <span
              className="w-full max-w-12 rounded-t-lg bg-goldf transition-[height] duration-700"
              style={{ height: `${(v / max) * 85}%`, minHeight: 3 }}
            />
          </div>
          <span className="text-[11px] text-mute">{etiquetas[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardHome() {
  const [session] = useState(() => (typeof window === "undefined" ? null : getSession()));
  const token = session?.token;
  const rol = session?.user.rol;
  const verMovimientos = puede(rol, "movimientos", "leer");
  const verClientes = puede(rol, "clientes", "leer");
  const verInventario = puede(rol, "inventario", "leer");
  const verCertificados = puede(rol, "certificados", "leer");

  const [datos, setDatos] = useState<Datos>(VACIO);
  const [error, setError] = useState("");
  const [hoy] = useState(() => dia(hoyEnBogota()));
  // Lunes de la semana actual (el día 0, 1970-01-01, fue jueves)
  const lunes = hoy - ((hoy + 3) % 7);
  const inicio = lunes - 7 * (SEMANAS - 1);

  useEffect(() => {
    if (!token) return;
    const fallo = (err: unknown) => setError(err instanceof Error ? err.message : "No se pudieron cargar los datos");
    const guardar = (cambios: Partial<Datos>) => setDatos((prev) => ({ ...prev, ...cambios }));

    if (verMovimientos) {
      // Desde el inicio de la gráfica semanal o del periodo más largo de tendencias, lo que venga primero
      const inicioTendencias = dia(inicioDeMes(isoDeDia(hoy), MESES_MAX - 1));
      fetchAllNodes<Movimiento>(GET_MOVIMIENTOS_QUERY, "movimientos", { fechaDesde: isoDeDia(Math.min(inicio, inicioTendencias)) }, token)
        .then((movimientos) => guardar({ movimientos: movimientos.filter((m) => !m.anulado) }))
        .catch(fallo);
    }
    if (verClientes) {
      graphqlRequest<{ clientes: { totalCount: number } }>("query { clientes(first: 1) { totalCount } }", {}, token)
        .then((d) => guardar({ clientes: d.clientes.totalCount }))
        .catch(fallo);
    }
    if (verInventario) {
      graphqlRequest<{ inventarioEnvases: SaldoEnvase[] }>(GET_SALDOS_QUERY, {}, token)
        .then((d) => guardar({ saldos: d.inventarioEnvases }))
        .catch(fallo);
    }
    if (verCertificados) {
      fetchAllNodes<Certificado>(GET_CERTIFICADOS_QUERY, "certificados", {}, token)
        .then((certificados) => guardar({ certificados }))
        .catch(fallo);
    }
  }, [token, hoy, inicio, verMovimientos, verClientes, verInventario, verCertificados]);

  if (!session) return null;

  const { movimientos, clientes, saldos, certificados } = datos;
  const mes = isoDeDia(hoy).slice(0, 7);
  const entregas = (movimientos ?? []).filter((m) => entrega(m.tipo));

  const porSemana = Array.from({ length: SEMANAS }, (_, i) => {
    const desde = inicio + 7 * i;
    return entregas.filter((m) => dia(m.fecha) >= desde && dia(m.fecha) < desde + 7).length;
  });

  const productos = new Map<string, number>();
  for (const m of entregas.filter((m) => dia(m.fecha) >= inicio))
    for (const l of m.lineas) if (l.producto) productos.set(l.producto.nombre, (productos.get(l.producto.nombre) ?? 0) + 1);
  const totalLineas = [...productos.values()].reduce((a, b) => a + b, 0);

  const porVencer = (certificados ?? [])
    .filter((c) => !c.anulado && !c.reemplazado_por_id)
    .map((c) => ({ c, faltan: dia(c.fecha_vencimiento) - hoy }))
    .filter(({ faltan }) => faltan >= 0 && faltan <= DIAS_AVISO)
    .sort((a, b) => a.faltan - b.faltan);
  const negativos = (saldos ?? []).filter((s) => s.saldo < 0);

  const pendientes = [
    ...porVencer.map(({ c, faltan }) => ({
      id: c.id,
      href: "/dashboard/certificados",
      color: "bg-goldf",
      titulo: `Certificado ${c.lote} ${faltan === 0 ? "vence hoy" : `vence en ${faltan} días`}`,
      detalle: `${TIPO_LABELS[c.tipo]} · ${c.empresa_cliente}`,
    })),
    ...negativos.map((s) => ({
      id: `${s.cliente.id}-${s.tipo_empaque.id}`,
      href: "/dashboard/inventario",
      color: "bg-warn",
      titulo: "Saldo negativo de envases",
      detalle: `${s.cliente.razon_social} · ${s.saldo} ${s.tipo_empaque.nombre.toLowerCase()}`,
    })),
  ];

  const fechaLarga = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const btn = "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 font-semibold transition hover:brightness-105";

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-3">
        <div>
          <p className="text-sm text-mute first-letter:uppercase">{fechaLarga}</p>
          <h1 className="mt-2 text-3xl font-extrabold md:text-5xl">
            Pulso de la <span className="text-brand">operación</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {puede(rol, "certificados", "escribir") && (
            <Link href="/dashboard/certificados/nuevo" className={`${btn} border-line bg-surf`}>
              <FileBadge size={18} /> Certificado
            </Link>
          )}
          {puede(rol, "movimientos", "crear") && (
            <Link href="/dashboard/entregas/nueva" className={`${btn} border-transparent bg-brand text-brand-ink`}>
              <Plus size={18} /> Nueva entrega
            </Link>
          )}
        </div>
      </header>

      <FormError message={error} />

      <section className="ig-stag grid grid-cols-2 gap-4 xl:grid-cols-4">
        {verMovimientos && (
          <Kpi titulo="Entregas del mes" valor={movimientos && entregas.filter((m) => m.fecha.startsWith(mes)).length} nota="Sin contar anuladas" Icono={Truck} tono="bg-soft text-gold" />
        )}
        {verClientes && <Kpi titulo="Clientes" valor={clientes} nota="Registrados" Icono={Users} tono="bg-okbg text-ok" />}
        {verInventario && (
          <Kpi titulo="Envases en clientes" valor={saldos && saldos.reduce((a, s) => a + s.saldo, 0)} nota="Retornables por recoger" Icono={Boxes} tono="bg-infobg text-info" />
        )}
        {verCertificados && (
          <Kpi titulo="Certificados por vencer" valor={certificados && porVencer.length} nota={`En los próximos ${DIAS_AVISO} días`} Icono={AlertTriangle} tono="bg-warnbg text-warn" />
        )}
      </section>

      {verMovimientos && (
        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <article className="card">
            <h2 className="border-b border-line px-5 py-4 text-[17px] font-bold">Entregas por semana</h2>
            <GraficaSemanas valores={porSemana} etiquetas={porSemana.map((_, i) => corta(inicio + 7 * i))} />
          </article>
          <article className="card">
            <h2 className="border-b border-line px-5 py-4 text-[17px] font-bold">Por producto</h2>
            <div className="space-y-4 p-5">
              {totalLineas === 0 && <p className="py-8 text-center text-sm text-mute">{movimientos ? "Sin entregas en las últimas 8 semanas." : "Cargando..."}</p>}
              {[...productos]
                .sort((a, b) => b[1] - a[1])
                .map(([nombre, n]) => (
                  <div key={nombre}>
                    <div className="flex justify-between gap-3 text-sm font-semibold">
                      <span className="truncate">{nombre}</span>
                      <span>{Math.round((n / totalLineas) * 100)} %</span>
                    </div>
                    <div className="mt-2 h-4 overflow-hidden rounded-full border border-line bg-surf2">
                      <div className="h-full rounded-full bg-goldf transition-[width] duration-700" style={{ width: `${(n / totalLineas) * 100}%` }} />
                    </div>
                  </div>
                ))}
              {totalLineas > 0 && <p className="text-xs text-mute">Participación en líneas de entrega, últimas 8 semanas.</p>}
            </div>
          </article>
        </section>
      )}

      {verMovimientos && <GraficasOperacion movimientos={movimientos} hoy={isoDeDia(hoy)} />}

      <section className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <MovimientosRecientes />
        </div>
        {(verCertificados || verInventario) && (
          <aside className="card">
            <h2 className="border-b border-line px-5 py-4 text-[17px] font-bold">Pendientes</h2>
            <ul className="divide-y divide-line px-5">
              {pendientes.length === 0 && <li className="py-8 text-center text-sm text-mute">No hay pendientes.</li>}
              {pendientes.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <Link href={p.href} className="flex gap-3 py-3">
                    <span className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${p.color}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{p.titulo}</span>
                      <span className="block text-[13px] text-mute">{p.detalle}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </section>
    </div>
  );
}

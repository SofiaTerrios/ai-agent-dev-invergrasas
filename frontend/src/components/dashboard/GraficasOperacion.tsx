"use client";

import { useId, useState, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { entrega, formatNumero, type Movimiento } from "@/graphql/movimientos";

export const MESES_MAX = 12;
const PERIODOS = [3, 6, MESES_MAX];
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

// "YYYY-MM-01" del mes que está `atras` meses antes del de `hoy` ("YYYY-MM-DD")
export function inicioDeMes(hoy: string, atras: number) {
  return new Date(Date.UTC(Number(hoy.slice(0, 4)), Number(hoy.slice(5, 7)) - 1 - atras, 1)).toISOString().slice(0, 10);
}

// Tope del eje: cuatro divisiones iguales en números redondos y enteros
function tope(max: number) {
  const bruto = Math.max(max, 4) / 4;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((f) => f * base).find((p) => p >= bruto && Number.isInteger(p)) ?? 10 * base;
  return paso * 4;
}

const compacto = new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 });

type Punto = { etiqueta: string; nombre: string; valor: number };

// Acentos suaves sobre la tarjeta clara; sirven también en modo oscuro
const COLOR = { azul: "#6c9fe8", oro: "#eab84e", verde: "#67b877", lila: "#9d8ae0", naranja: "#f0a066" };

// Tarjeta común: título y etiqueta arriba, gráfica, y el resumen con el periodo abajo
function Marco({ titulo, etiqueta, detalle, pie, children }: { titulo: string; etiqueta: string; detalle: string; pie: string; children: ReactNode }) {
  return (
    <article className="card flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <h3 className="text-[17px] font-bold">{titulo}</h3>
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-gold">{etiqueta}</span>
      </header>
      <div className="flex-1 px-5 pb-3 pt-9">{children}</div>
      <div className="border-t border-line px-5 py-3 text-[13px] text-mute">
        <p className="font-semibold text-ink">{detalle}</p>
        <p className="mt-1 flex items-center gap-2">
          <Clock size={14} /> {pie}
        </p>
      </div>
    </article>
  );
}

// Eje vertical, líneas guía y etiquetas inferiores alrededor del área de dibujo
function Ejes({ max, etiquetas, activo, onSalir, children }: { max: number; etiquetas: { etiqueta: string; nombre: string }[]; activo: number | null; onSalir: () => void; children: ReactNode }) {
  const n = etiquetas.length;
  return (
    <div className="flex gap-2">
      <div className="relative h-44 w-8 flex-shrink-0 text-right text-xs text-mute" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - i * 25}%` }}>
            {compacto.format((max / 4) * i)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-44" onPointerLeave={onSalir}>
          {[0, 25, 50, 75, 100].map((t) => (
            <span key={t} className="absolute inset-x-0 border-t border-line" style={{ top: `${t}%` }} />
          ))}
          {children}
        </div>
        <div className="mt-3 flex text-xs text-mute" aria-hidden>
          {etiquetas.map((q, i) => (
            // con 12 meses en pantallas angostas se muestra una etiqueta de cada dos
            <span key={q.nombre} className={`min-w-0 flex-1 text-center ${activo === i ? "font-bold text-ink" : ""} ${n > 8 && (n - 1 - i) % 2 ? "invisible 2xl:visible" : ""}`}>
              {q.etiqueta}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const globo = "pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-line bg-surf px-3 py-1.5 text-xs text-ink shadow-lg";

type TarjetaProps = {
  titulo: string;
  etiqueta: string;
  detalle: string;
  unidad: [singular: string, plural: string];
  color: string;
  tipo: "barras" | "linea";
  puntos: Punto[];
  pie: string;
};

function Tarjeta({ titulo, etiqueta, detalle, unidad, color, tipo, puntos, pie }: TarjetaProps) {
  const [activo, setActivo] = useState<number | null>(null);
  const degradado = useId();
  const max = tope(Math.max(0, ...puntos.map((p) => p.valor)));
  const n = puntos.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - (v / max) * 100;
  const texto = (v: number) => `${formatNumero(v)} ${unidad[v === 1 ? 0 : 1]}`;
  const p = activo === null ? null : puntos[activo];
  const linea = puntos.map((q, i) => `${x(i)},${y(q.valor)}`).join(" ");
  const ultimo = puntos[n - 1];

  return (
    <Marco titulo={titulo} etiqueta={etiqueta} detalle={detalle} pie={pie}>
      <Ejes max={max} etiquetas={puntos} activo={activo} onSalir={() => setActivo(null)}>
        {activo !== null && <span className="absolute inset-y-0 w-px bg-mute/40" style={{ left: `${x(activo)}%` }} />}

        {tipo === "linea" && (
          <>
            <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id={degradado} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={color} stopOpacity={0.32} />
                  <stop offset="1" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <polygon points={`${x(0)},100 ${linea} ${x(n - 1)},100`} fill={`url(#${degradado})`} />
              <polyline points={linea} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* el último punto queda marcado; los demás aparecen al señalarlos */}
            {puntos.map((q, i) =>
              i === n - 1 || i === activo ? (
                <span
                  key={q.nombre}
                  className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-surf"
                  style={{ left: `${x(i)}%`, top: `${y(q.valor)}%`, borderColor: color }}
                />
              ) : null,
            )}
            {activo === null && ultimo && (
              <strong className="num pointer-events-none absolute -translate-x-3/4 whitespace-nowrap rounded bg-surf/90 px-1 text-sm" style={{ left: `${x(n - 1)}%`, top: `calc(${y(ultimo.valor)}% - 30px)` }}>
                {texto(ultimo.valor)}
              </strong>
            )}
          </>
        )}

        <div className="absolute inset-0 flex">
          {puntos.map((q, i) => (
            <button
              key={q.nombre}
              type="button"
              aria-label={`${q.nombre}: ${texto(q.valor)}`}
              className="relative h-full min-w-0 flex-1 rounded"
              onPointerEnter={() => setActivo(i)}
              onFocus={() => setActivo(i)}
              onBlur={() => setActivo(null)}
              onClick={() => setActivo(i)}
            >
              {tipo === "barras" && q.valor > 0 && (
                <span
                  className={`absolute bottom-0 left-1/2 w-3.5 -translate-x-1/2 rounded-t transition-all duration-500 ${activo === null || activo === i ? "" : "opacity-45"}`}
                  style={{ height: `${(q.valor / max) * 100}%`, background: color }}
                />
              )}
            </button>
          ))}
        </div>

        {p && activo !== null && (
          <div
            className={globo}
            style={{
              left: `${x(activo)}%`,
              top: `${y(p.valor)}%`,
              // en los extremos se alinea hacia adentro para no salirse de la tarjeta
              transform: `translate(${x(activo) < 25 ? "-15%" : x(activo) > 75 ? "-85%" : "-50%"}, calc(-100% - 12px))`,
            }}
          >
            <span className="block text-mute">{p.nombre}</span>
            <strong className="text-sm">{texto(p.valor)}</strong>
          </div>
        )}
      </Ejes>
    </Marco>
  );
}

// Envases retornables que salieron hacia clientes y vacíos que volvieron, por mes
function Envases({ puntos, pie }: { puntos: { etiqueta: string; nombre: string; entregados: number; recogidos: number }[]; pie: string }) {
  const [activo, setActivo] = useState<number | null>(null);
  const max = tope(Math.max(0, ...puntos.flatMap((p) => [p.entregados, p.recogidos])));
  const total = (campo: "entregados" | "recogidos") => puntos.reduce((a, p) => a + p[campo], 0);
  const p = activo === null ? null : puntos[activo];
  const series = [
    { campo: "entregados", nombre: "Entregados", color: COLOR.lila },
    { campo: "recogidos", nombre: "Recogidos", color: COLOR.oro },
  ] as const;

  return (
    <Marco
      titulo="Envases retornables"
      etiqueta="Por mes"
      detalle={`${formatNumero(total("entregados"))} entregados y ${formatNumero(total("recogidos"))} recogidos en el periodo`}
      pie={pie}
    >
      <div className="-mt-5 mb-4 flex flex-wrap justify-end gap-4 text-xs text-mute">
        {series.map((s) => (
          <span key={s.campo} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            {s.nombre}
          </span>
        ))}
      </div>
      <Ejes max={max} etiquetas={puntos} activo={activo} onSalir={() => setActivo(null)}>
        <div className="absolute inset-0 flex">
          {puntos.map((q, i) => (
            <button
              key={q.nombre}
              type="button"
              aria-label={`${q.nombre}: ${q.entregados} entregados, ${q.recogidos} recogidos`}
              className={`flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 rounded px-0.5 ${activo === i ? "bg-soft" : ""}`}
              onPointerEnter={() => setActivo(i)}
              onFocus={() => setActivo(i)}
              onBlur={() => setActivo(null)}
              onClick={() => setActivo(i)}
            >
              {series.map((s) => (
                <span key={s.campo} className="w-full max-w-3.5 rounded-t transition-[height] duration-500" style={{ height: `${(q[s.campo] / max) * 100}%`, background: s.color }} />
              ))}
            </button>
          ))}
        </div>
        {p && activo !== null && (
          <div
            className={`${globo} top-0`}
            style={{
              left: `${((activo + 0.5) / puntos.length) * 100}%`,
              transform: `translate(${activo < puntos.length / 4 ? "-15%" : activo >= (puntos.length * 3) / 4 ? "-85%" : "-50%"}, -85%)`,
            }}
          >
            <span className="block text-mute">{p.nombre}</span>
            <strong className="block">{formatNumero(p.entregados)} entregados</strong>
            <strong className="block">{formatNumero(p.recogidos)} recogidos</strong>
          </div>
        )}
      </Ejes>
    </Marco>
  );
}

type Cliente = { id: string; nombre: string; kg: number; entregas: number };

function TopClientes({ clientes, totalKg, pie }: { clientes: Cliente[]; totalKg: number; pie: string }) {
  const [activo, setActivo] = useState<string | null>(null);
  const max = Math.max(1, ...clientes.map((c) => c.kg));

  return (
    <Marco titulo="Top clientes por kilos" etiqueta="Top 5" detalle="Los cinco con más kilos entregados" pie={pie}>
      <ol className="-mt-5 min-h-52 space-y-1">
        {clientes.length === 0 && <li className="grid h-52 place-items-center text-sm text-mute">Sin kilos entregados en el periodo.</li>}
        {clientes.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-expanded={activo === c.id}
              className={`w-full rounded-lg px-2 py-1.5 text-left ${activo === c.id ? "bg-soft" : ""}`}
              onPointerEnter={() => setActivo(c.id)}
              onPointerLeave={() => setActivo(null)}
              onFocus={() => setActivo(c.id)}
              onBlur={() => setActivo(null)}
              onClick={() => setActivo(c.id)}
            >
              <span className="flex justify-between gap-3 text-sm">
                <span className="truncate font-semibold">{c.nombre}</span>
                <span className="flex-shrink-0">{formatNumero(c.kg)} kg</span>
              </span>
              <span className="mt-1.5 block h-2 rounded-full bg-soft">
                <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${(c.kg / max) * 100}%`, background: COLOR.naranja }} />
              </span>
              {activo === c.id && (
                <span className="mt-1 block text-xs text-mute">
                  {c.entregas} {c.entregas === 1 ? "entrega" : "entregas"} · {Math.round((c.kg / totalKg) * 100)} % de los kilos
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </Marco>
  );
}

export default function GraficasOperacion({ movimientos, hoy }: { movimientos: Movimiento[] | null; hoy: string }) {
  const [meses, setMeses] = useState(6);
  const desde = inicioDeMes(hoy, meses - 1);
  const entregas = (movimientos ?? []).filter((m) => entrega(m.tipo) && m.fecha.slice(0, 10) >= desde && m.fecha.slice(0, 10) <= hoy);

  const porMes = Array.from({ length: meses }, (_, i) => {
    const mes = inicioDeMes(hoy, meses - 1 - i).slice(0, 7);
    const delMes = entregas.filter((m) => m.fecha.startsWith(mes));
    const etiqueta = MESES[Number(mes.slice(5)) - 1];
    return {
      etiqueta,
      nombre: `${etiqueta} ${mes.slice(0, 4)}${i === meses - 1 ? " (en curso)" : ""}`,
      cantidad: delMes.length,
      kg: Math.round(delMes.reduce((a, m) => a + m.total_kg, 0)),
    };
  });

  const porDia = DIAS.map((nombre, i) => ({
    nombre,
    etiqueta: nombre === "Miércoles" ? "X" : nombre[0],
    // getUTCDay: 0 es domingo
    valor: entregas.filter((m) => (new Date(`${m.fecha.slice(0, 10)}T00:00:00Z`).getUTCDay() + 6) % 7 === i).length,
  }));
  const mejor = porDia.reduce((a, b) => (b.valor > a.valor ? b : a));
  const totalKg = porMes.reduce((a, m) => a + m.kg, 0);

  // Incluye las recolecciones, que no cuentan como entrega
  const delPeriodo = (movimientos ?? []).filter((m) => m.fecha.slice(0, 10) >= desde && m.fecha.slice(0, 10) <= hoy);
  const envases = porMes.map((mes, i) => {
    const clave = inicioDeMes(hoy, meses - 1 - i).slice(0, 7);
    const lineas = delPeriodo.filter((m) => m.fecha.startsWith(clave)).flatMap((m) => m.lineas).filter((l) => l.tipo_empaque.retornable);
    return {
      etiqueta: mes.etiqueta,
      nombre: mes.nombre,
      // misma cuenta que el inventario de envases del backend
      entregados: lineas.reduce((a, l) => a + l.cantidad_envases + l.vacios_entregados, 0),
      recogidos: lineas.reduce((a, l) => a + l.vacios_recibidos, 0),
    };
  });

  const porCliente = new Map<string, Cliente>();
  for (const m of entregas) {
    const c = porCliente.get(m.cliente_id) ?? { id: m.cliente_id, nombre: m.snapshot.cliente.razon_social, kg: 0, entregas: 0 };
    porCliente.set(m.cliente_id, { ...c, kg: c.kg + m.total_kg, entregas: c.entregas + 1 });
  }
  const top = [...porCliente.values()].filter((c) => c.kg > 0).sort((a, b) => b.kg - a.kg).slice(0, 5);
  const kgExactos = entregas.reduce((a, m) => a + m.total_kg, 0);

  const pie = movimientos ? `Últimos ${meses} meses, sin anuladas` : "Cargando...";

  return (
    <section className="space-y-3" aria-label="Tendencias de entregas">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Tendencias</h2>
        <div className="flex gap-1 rounded-xl border border-line bg-surf p-1" role="group" aria-label="Periodo">
          {PERIODOS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={meses === m}
              onClick={() => setMeses(m)}
              className={`min-h-9 rounded-lg px-3 text-sm font-semibold ${meses === m ? "bg-brand text-brand-ink" : "text-mute hover:bg-soft"}`}
            >
              {m} meses
            </button>
          ))}
        </div>
      </div>
      <div className="ig-stag grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Tarjeta
          titulo="Entregas por día"
          detalle={mejor.valor ? `El día con más entregas es el ${mejor.nombre.toLowerCase()}` : "Sin entregas en el periodo"}
          unidad={["entrega", "entregas"]}
          etiqueta="Por día"
          color={COLOR.azul}
          tipo="barras"
          puntos={porDia}
          pie={pie}
        />
        <Tarjeta
          titulo="Kilos entregados"
          detalle={`${formatNumero(totalKg)} kg en el periodo`}
          unidad={["kg", "kg"]}
          etiqueta="Kg"
          color={COLOR.oro}
          tipo="linea"
          puntos={porMes.map((m) => ({ ...m, valor: m.kg }))}
          pie={pie}
        />
        <Tarjeta
          titulo="Entregas por mes"
          detalle={`${formatNumero(entregas.length)} ${entregas.length === 1 ? "entrega" : "entregas"} en el periodo`}
          unidad={["entrega", "entregas"]}
          etiqueta="Por mes"
          color={COLOR.verde}
          tipo="linea"
          puntos={porMes.map((m) => ({ ...m, valor: m.cantidad }))}
          pie={pie}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Envases puntos={envases} pie={pie} />
        <TopClientes clientes={top} totalKg={kgExactos} pie={pie} />
      </div>
    </section>
  );
}

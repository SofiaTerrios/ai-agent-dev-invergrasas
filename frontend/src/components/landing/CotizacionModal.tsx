"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { enviarCotizacion } from "@/lib/cotizaciones";
import "./cotizacion.css";

type Producto = "oleina" | "rbd";

const PRODUCTOS: { id: Producto; nombre: string; detalle: string }[] = [
  { id: "oleina", nombre: "Oleína", detalle: "Líquida · ideal para fritura" },
  { id: "rbd", nombre: "Palma RBD", detalle: "Sólida · panadería y repostería" },
];
const ATAJOS = [5, 10, 25, 50];
const MAX = 10000;
const LITROS = 20;
const PASOS = ["Tu pedido", "Tus datos", "Contacto"];

const VACIO = {
  oleina: 0,
  rbd: 0,
  nombre: "",
  empresa: "",
  ciudad: "",
  email: "",
  telefono: "",
  mensaje: "",
  sitio: "",
};
type Datos = typeof VACIO;
type Campo = "nombre" | "ciudad" | "email" | "telefono";

function validar(paso: number, d: Datos) {
  const errores: Partial<Record<Campo | "pedido", string>> = {};
  if (paso === 0 && d.oleina + d.rbd === 0) errores.pedido = "Elige al menos un producto y cuántas canecas necesitas.";
  if (paso === 1) {
    if (!d.nombre.trim()) errores.nombre = "Escribe tu nombre.";
    if (!d.ciudad.trim()) errores.ciudad = "Escribe tu ciudad.";
  }
  if (paso === 2) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) errores.email = "Revisa el correo.";
    if (!/^\+?[\d\s()-]{7,20}$/.test(d.telefono.trim())) errores.telefono = "Escribe un teléfono de al menos 7 dígitos.";
  }
  return errores;
}

function Caneca({ nivel }: { nivel: number }) {
  return (
    <svg viewBox="0 0 48 60" aria-hidden="true">
      <path d="M29 12V5q0-2 2-2h7q2 0 2 2v7h-4V7h-3v5z" fill="#e2dccb" />
      <rect x="9" y="5" width="11" height="7" rx="2" fill="#f2b632" />
      <rect x="4" y="12" width="40" height="45" rx="6" fill="#fffdf6" opacity=".16" />
      <rect className="qm-oil" x="6" y="14" width="36" height="41" rx="4" fill="#f2b632" style={{ transform: `scaleY(${nivel})` }} />
      <rect x="4" y="12" width="40" height="45" rx="6" fill="none" stroke="#fff6df" strokeWidth="1.5" opacity=".7" />
    </svg>
  );
}

// Se abre con cualquier elemento de la página que tenga el atributo data-cotizar.
export default function CotizacionModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [errores, setErrores] = useState<ReturnType<typeof validar>>({});
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState("");
  const [referencia, setReferencia] = useState("");

  useEffect(() => {
    const abrir = (event: MouseEvent) => {
      if (!(event.target as Element).closest("[data-cotizar]")) return;
      event.preventDefault();
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    document.addEventListener("click", abrir);
    return () => document.removeEventListener("click", abrir);
  }, []);

  const total = datos.oleina + datos.rbd;

  const poner = <K extends keyof Datos>(campo: K, valor: Datos[K]) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined, pedido: undefined }));
    setFallo("");
  };
  const cantidad = (id: Producto, valor: number) => poner(id, Math.min(MAX, Math.max(0, Math.floor(valor) || 0)));

  const irA = (n: number) => {
    setPaso(n);
    setErrores({});
    setFallo("");
    requestAnimationFrame(() => titulo.current?.focus());
  };

  const cerrar = () => dialog.current?.close();

  // Lo escrito se conserva al cerrar; solo se limpia después de enviar
  const alCerrar = () => {
    if (!referencia) return;
    setReferencia("");
    setDatos(VACIO);
    setPaso(0);
  };

  const continuar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nuevos = validar(paso, datos);
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus();
      return;
    }
    if (paso < 2) return irA(paso + 1);

    setEnviando(true);
    setFallo("");
    try {
      const { oleina, rbd, ...contacto } = datos;
      const respuesta = await enviarCotizacion({ ...contacto, canecasOleina: oleina, canecasRbd: rbd });
      setReferencia(respuesta.referencia);
    } catch (error) {
      setFallo(error instanceof Error ? error.message : "No se pudo enviar.");
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name: Campo | "empresa", label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const error = name === "empresa" ? undefined : errores[name];
    return (
      <label className="qm-field">
        <span>{label}</span>
        <input
          name={name}
          value={datos[name]}
          onChange={(e) => poner(name, e.target.value)}
          aria-invalid={error ? true : undefined}
          maxLength={120}
          {...extra}
        />
        {error && <em role="alert">{error}</em>}
      </label>
    );
  };

  return (
    <dialog
      ref={dialog}
      className="qm"
      aria-labelledby="qm-title"
      onClose={alCerrar}
      onMouseDown={(e) => e.target === e.currentTarget && cerrar()}
    >
      <div className="qm-box">
        <button type="button" className="qm-x" onClick={cerrar} aria-label="Cerrar">
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        <aside className="qm-side">
          <p className="qm-eyebrow">Tu pedido mensual</p>
          <div className="qm-total" aria-live="polite">
            <b key={total}>{total.toLocaleString("es-CO")}</b>
            <span>{total === 1 ? "caneca" : "canecas"} de {LITROS} L</span>
          </div>
          <div className="qm-cans">
            {Array.from({ length: 10 }, (_, i) => (
              <Caneca key={i} nivel={Math.min(1, Math.max(0, total / 5 - i))} />
            ))}
          </div>
          <p className="qm-hint">Cada caneca del dibujo equivale a 5 de tu pedido.</p>
          <dl>
            {PRODUCTOS.map((p) => (
              <div key={p.id}>
                <dt>{p.nombre}</dt>
                <dd>{datos[p.id].toLocaleString("es-CO")}</dd>
              </div>
            ))}
            <div>
              <dt>Volumen</dt>
              <dd>{(total * LITROS).toLocaleString("es-CO")} L</dd>
            </div>
          </dl>
        </aside>

        {referencia ? (
          <div className="qm-main qm-done" role="status">
            <svg className="qm-check" viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="36" />
              <path d="M24 41l11 11 22-23" />
            </svg>
            <h2 id="qm-title">¡Solicitud enviada!</h2>
            <p>Gracias, {datos.nombre.trim().split(/\s+/)[0]}. Te contactaremos en <b>{datos.email.trim()}</b> o al <b>{datos.telefono.trim()}</b> con tu cotización.</p>
            <p className="qm-ref">Referencia <b>{referencia}</b></p>
            <button type="button" className="btn" onClick={cerrar}>Listo</button>
          </div>
        ) : (
          <form className="qm-main" onSubmit={continuar} noValidate>
            <ol className="qm-steps">
              {PASOS.map((nombre, i) => (
                <li key={nombre} className={i === paso ? "on" : i < paso ? "ok" : ""} aria-current={i === paso ? "step" : undefined}>
                  <button type="button" disabled={i >= paso || enviando} onClick={() => irA(i)}>
                    <i />
                    <span>{nombre}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="qm-step" key={paso}>
              <h2 id="qm-title" ref={titulo} tabIndex={-1}>
                {["¿Qué necesitas?", "¿Quién pide?", "¿Dónde te escribimos?"][paso]}
              </h2>

              {paso === 0 && (
                <>
                  <p className="qm-sub">Indica las canecas que usas al mes. Puedes combinar los dos productos.</p>
                  {PRODUCTOS.map((p) => (
                    <fieldset key={p.id} className={`qm-prod ${p.id} ${datos[p.id] ? "on" : ""}`}>
                      <legend className="qm-sr">{p.nombre}</legend>
                      <div className="qm-prod-top">
                        <span className="qm-swatch" aria-hidden="true" />
                        <div>
                          <b>{p.nombre}</b>
                          <small>{p.detalle}</small>
                        </div>
                        <div className="qm-count">
                          <button type="button" onClick={() => cantidad(p.id, datos[p.id] - 1)} disabled={!datos[p.id]} aria-label={`Quitar una caneca de ${p.nombre}`}>−</button>
                          <input
                            name={p.id === "oleina" ? "pedido" : p.id}
                            inputMode="numeric"
                            aria-label={`Canecas de ${p.nombre} al mes`}
                            value={datos[p.id]}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => cantidad(p.id, Number(e.target.value.replace(/\D/g, "")))}
                          />
                          <button type="button" onClick={() => cantidad(p.id, datos[p.id] + 1)} aria-label={`Agregar una caneca de ${p.nombre}`}>+</button>
                        </div>
                      </div>
                      <div className="qm-chips">
                        {ATAJOS.map((n) => (
                          <button type="button" key={n} aria-pressed={datos[p.id] === n} onClick={() => cantidad(p.id, datos[p.id] === n ? 0 : n)}>
                            {n} canecas
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                  {errores.pedido && <p className="qm-error" role="alert">{errores.pedido}</p>}
                </>
              )}

              {paso === 1 && (
                <>
                  <p className="qm-sub">Así sabemos a nombre de quién preparar la cotización.</p>
                  {campo("nombre", "Nombre y apellido", { autoComplete: "name", maxLength: 80 })}
                  {campo("empresa", "Empresa o negocio (opcional)", { autoComplete: "organization" })}
                  {campo("ciudad", "Ciudad de entrega", { autoComplete: "address-level2", maxLength: 80 })}
                </>
              )}

              {paso === 2 && (
                <>
                  <p className="qm-sub">Usaremos estos datos solo para responder tu solicitud.</p>
                  <div className="qm-two">
                    {campo("email", "Correo", { type: "email", autoComplete: "email" })}
                    {campo("telefono", "Teléfono o WhatsApp", { type: "tel", autoComplete: "tel", maxLength: 20 })}
                  </div>
                  <label className="qm-field">
                    <span>¿Algo más que debamos saber? (opcional)</span>
                    <textarea name="mensaje" rows={3} maxLength={600} value={datos.mensaje} onChange={(e) => poner("mensaje", e.target.value)} placeholder="Frecuencia de entrega, horarios, dudas…" />
                    <small>{datos.mensaje.length}/600</small>
                  </label>
                  {/* trampa para bots: las personas no la ven */}
                  <input className="qm-trap" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" value={datos.sitio} onChange={(e) => poner("sitio", e.target.value)} />
                </>
              )}
            </div>

            {fallo && <p className="qm-error" role="alert">{fallo}</p>}

            <div className="qm-foot">
              {paso > 0 && (
                <button type="button" className="btn ghost" onClick={() => irA(paso - 1)} disabled={enviando}>Atrás</button>
              )}
              <button type="submit" className="btn qm-next" disabled={enviando}>
                {enviando ? <><span className="qm-spin" />Enviando…</> : paso < 2 ? "Continuar" : "Enviar solicitud"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

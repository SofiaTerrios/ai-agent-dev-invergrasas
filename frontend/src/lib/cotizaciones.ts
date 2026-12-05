// Solicitudes de cotización: envío público y gestión desde el dashboard (API REST).
const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

export type NuevaCotizacion = {
  nombre: string;
  empresa?: string;
  email: string;
  telefono: string;
  ciudad: string;
  canecasOleina: number;
  canecasRbd: number;
  mensaje?: string;
  sitio?: string;
};

export type EstadoCotizacion = "NUEVA" | "CONTACTADA" | "CERRADA";

export type Cotizacion = {
  id: string;
  referencia: string;
  nombre: string;
  empresa: string | null;
  email: string;
  telefono: string;
  ciudad: string;
  canecas_oleina: number;
  canecas_rbd: number;
  mensaje: string | null;
  estado: EstadoCotizacion;
  created_at: string;
};

async function pedir<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/cotizaciones${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error("No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (body as { message?: string | string[] } | null)?.message;
    throw new Error(
      (Array.isArray(message) ? message.join(". ") : message) ?? "No se pudo completar la solicitud.",
    );
  }
  return body as T;
}

export const enviarCotizacion = (datos: NuevaCotizacion) =>
  pedir<{ referencia: string }>("", { method: "POST", body: JSON.stringify(datos) });

export const listarCotizaciones = (token: string) => pedir<Cotizacion[]>("", {}, token);

export const cambiarEstadoCotizacion = (id: string, estado: EstadoCotizacion, token: string) =>
  pedir<unknown>(`/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) }, token);

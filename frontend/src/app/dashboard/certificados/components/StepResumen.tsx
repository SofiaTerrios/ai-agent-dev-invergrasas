"use client";

import { formatFecha, TIPO_LABELS } from "@/graphql/certificados";
import { CertificadoFormData } from "../hooks/useCertificadoForm";

interface StepResumenProps {
  formData: CertificadoFormData;
}

export default function StepResumen({ formData }: StepResumenProps) {
  const { tipo, empresa_cliente, nit_cliente, lote, peso_kg, fecha_vencimiento, parametros } =
    formData;

  const getLabel = (id: string) => {
    const labels: Record<string, string> = {
      acidez: "Acidez (%)",
      humedad: "Humedad (%)",
      indice_yodo: "Índice de Yodo (g I₂/100g)",
      peroxido: "Peróxido (meq O₂ Kg)",
      punto_nube: "Punto de Nube (°C)",
      color_amarillo: "Color Celda 5¼\" – Amarillo",
      color_rojo: "Color Celda 5¼\" – Rojo",
    };
    return labels[id] || id;
  };

  const displayValue = (val: string) => {
    return val.replace(".", ",");
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-ink">Resumen del certificado</h2>
        <p className="mt-1 text-sm text-mute">
          Confirma que los datos ingresados sean correctos antes de generar el PDF
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-line bg-surf2 p-5">
          <h3 className="text-xs font-blackr text-mute">
            Información General
          </h3>
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <span className="font-bold text-mute">Producto:</span>
            <span className="text-ink">{tipo && TIPO_LABELS[tipo]}</span>

            <span className="font-bold text-mute">Empresa:</span>
            <span className="text-ink">{empresa_cliente}</span>

            {nit_cliente && (
              <>
                <span className="font-bold text-mute">NIT:</span>
                <span className="text-ink">{nit_cliente}</span>
              </>
            )}

            <span className="font-bold text-mute">Lote:</span>
            <span className="text-ink">{lote}</span>

            {tipo === "rbd" && peso_kg && (
              <>
                <span className="font-bold text-mute">Peso:</span>
                <span className="text-ink">{displayValue(peso_kg)} kg</span>
              </>
            )}

            <span className="font-bold text-mute">Vencimiento:</span>
            <span className="text-ink">{fecha_vencimiento && formatFecha(fecha_vencimiento, true)}</span>
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-line bg-surf2 p-5">
          <h3 className="text-xs font-blackr text-mute">
            Parámetros Fisicoquímicos
          </h3>
          <div className="space-y-1">
            {Object.entries(parametros)
              .filter(([key, value]) => (tipo === "rbd" ? key !== "punto_nube" : true) && value)
              .map(([key, value]) => (
                <div key={key} className="flex justify-between border-b border-line py-1 text-sm">
                  <span className="font-bold text-mute">{getLabel(key)}:</span>
                  <span className="text-ink">{displayValue(value as string)}</span>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}

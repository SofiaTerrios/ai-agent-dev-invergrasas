"use client";

import { CertificadoTipo } from "../hooks/useCertificadoForm";

interface StepTipoCertificadoProps {
  selected: CertificadoTipo | null;
  onSelect: (tipo: CertificadoTipo) => void;
  error?: string;
}

export default function StepTipoCertificado({
  selected,
  onSelect,
  error,
}: StepTipoCertificadoProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-ink">Tipo de certificado</h2>
        <p className="mt-1 text-sm text-mute">
          Selecciona el producto para el cual deseas generar el certificado
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelect("oleina")}
          className={`group relative flex flex-col items-center justify-center rounded-xl border-2 p-8 transition-all hover:border-brand hover:bg-surf2 ${
            selected === "oleina"
              ? "border-brand bg-surf2 ring-2 ring-brand ring-offset-2"
              : "border-line bg-surf"
          }`}
        >
          <div className="mb-4 text-4xl">🟡</div>
          <h3 className="text-lg font-black text-ink">Oleína</h3>
          <p className="mt-1 text-sm font-medium text-mute">de Palma</p>
          {selected === "oleina" && (
            <div className="absolute top-3 right-3 text-brand">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6"
              >
                <path
                  fillRule="evenodd"
                  d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelect("rbd")}
          className={`group relative flex flex-col items-center justify-center rounded-xl border-2 p-8 transition-all hover:border-brand hover:bg-surf2 ${
            selected === "rbd"
              ? "border-brand bg-surf2 ring-2 ring-brand ring-offset-2"
              : "border-line bg-surf"
          }`}
        >
          <div className="mb-4 text-4xl">🟠</div>
          <h3 className="text-lg font-black text-ink">RBD</h3>
          <p className="mt-1 text-sm font-medium text-mute">Refinado</p>
          {selected === "rbd" && (
            <div className="absolute top-3 right-3 text-brand">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6"
              >
                <path
                  fillRule="evenodd"
                  d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </button>
      </div>

      {error && (
        <p className="text-center text-sm font-medium text-danger">{error}</p>
      )}
    </div>
  );
}

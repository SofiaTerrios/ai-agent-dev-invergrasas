"use client";

import type { Empresa } from "@/graphql/empresas";

type EmpresasCardsProps = {
  empresas: Empresa[];
  onEdit: (empresa: Empresa) => void;
  onDelete: (empresa: Empresa) => void;
  isLoading?: boolean;
};

export default function EmpresasCards({
  empresas,
  onEdit,
  onDelete,
  isLoading = false,
}: EmpresasCardsProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="inline-flex items-center gap-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          <span className="text-sm font-medium text-mute">Cargando empresas...</span>
        </div>
      </div>
    );
  }

  if (empresas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surf py-12 px-4 md:hidden">
        <p className="text-sm font-medium text-mute">No hay empresas registradas</p>
        <p className="mt-1 text-xs text-mute">Crea tu primera empresa para comenzar</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {empresas.map((empresa) => (
        <div
          key={empresa.id}
          className="rounded-lg border border-line bg-surf p-4 shadow-sm"
        >
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-mute">
                  Empresa
                </p>
                <p className="truncate text-sm font-bold text-ink">
                  {empresa.razon_social}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onEdit(empresa)}
                  title="Editar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-sm text-brand transition-colors hover:bg-soft"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(empresa)}
                  title="Eliminar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-sm text-danger transition-colors hover:bg-dangerbg"
                >
                  🗑
                </button>
              </div>
            </div>

            {/* NIT */}
            <div className="border-t border-line pt-3">
              <p className="text-xs font-medium text-mute">NIT</p>
              <p className="text-sm text-ink">{empresa.nit}</p>
            </div>

            {/* Teléfono */}
            {empresa.telefono && (
              <div>
                <p className="text-xs font-medium text-mute">Teléfono</p>
                <p className="text-sm text-ink">{empresa.telefono}</p>
              </div>
            )}

            {/* Correo */}
            {empresa.correo && (
              <div>
                <p className="text-xs font-medium text-mute">Correo</p>
                <p className="truncate text-sm text-ink">{empresa.correo}</p>
              </div>
            )}

            {/* Dirección */}
            {empresa.direccion && (
              <div>
                <p className="text-xs font-medium text-mute">Dirección</p>
                <p className="text-sm text-ink">{empresa.direccion}</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

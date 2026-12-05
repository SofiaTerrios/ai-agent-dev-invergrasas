"use client";

import type { Empresa } from "@/graphql/empresas";

type EmpresasTableProps = {
  empresas: Empresa[];
  onEdit: (empresa: Empresa) => void;
  onDelete: (empresa: Empresa) => void;
  isLoading?: boolean;
};

export default function EmpresasTable({
  empresas,
  onEdit,
  onDelete,
  isLoading = false,
}: EmpresasTableProps) {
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
      <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surf py-12 px-4">
        <p className="text-sm font-medium text-mute">No hay empresas registradas</p>
        <p className="mt-1 text-xs text-mute">Crea tu primera empresa para comenzar</p>
      </div>
    );
  }

  return (
    <div className="hidden overflow-x-auto rounded-lg border border-line md:block">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line bg-surf2">
            <th className="px-6 py-4 text-left text-xs font-bold text-mute">
              Razón Social
            </th>
            <th className="px-6 py-4 text-left text-xs font-bold text-mute">
              NIT
            </th>
            <th className="px-6 py-4 text-left text-xs font-bold text-mute">
              Contacto
            </th>
            <th className="px-6 py-4 text-left text-xs font-bold text-mute">
              Correo
            </th>
            <th className="px-6 py-4 text-right text-xs font-bold text-mute">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {empresas.map((empresa, idx) => (
            <tr
              key={empresa.id}
              className={`border-b border-line transition-colors hover:bg-surf2 ${
                idx % 2 === 0 ? "bg-surf" : "bg-surf2"
              }`}
            >
              <td className="px-6 py-4 text-sm font-semibold text-ink">
                {empresa.razon_social}
              </td>
              <td className="px-6 py-4 text-sm text-mute">{empresa.nit}</td>
              <td className="px-6 py-4 text-sm text-mute">
                {empresa.telefono || "—"}
              </td>
              <td className="px-6 py-4 text-sm text-mute">
                {empresa.correo || "—"}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

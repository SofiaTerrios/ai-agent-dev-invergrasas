"use client";

import type { ReactNode } from "react";

type Props = {
  titulo: string;
  onClose: () => void;
  children: ReactNode;
  ancho?: "md" | "lg" | "2xl";
};

const ANCHOS = { md: "max-w-md", lg: "max-w-lg", "2xl": "max-w-2xl" };

export default function Modal({ titulo, onClose, children, ancho = "lg" }: Props) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
      <div className="pointer-events-none fixed inset-0 z-50 flex justify-end">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={titulo}
          className={`ig-drawer pointer-events-auto h-full w-full ${ANCHOS[ancho]} overflow-y-auto border-l border-line bg-surf shadow-2xl`}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surf px-6 py-4">
            <h2 className="text-lg font-bold text-ink">{titulo}</h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-mute hover:bg-surf2"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
          <div className="px-6 py-5">{children}</div>
        </div>
      </div>
    </>
  );
}

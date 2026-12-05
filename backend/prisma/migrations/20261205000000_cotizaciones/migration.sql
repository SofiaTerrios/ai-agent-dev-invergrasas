-- Solicitudes de cotización desde la página pública
CREATE TYPE "EstadoCotizacion" AS ENUM ('NUEVA', 'CONTACTADA', 'CERRADA');

CREATE TABLE "cotizaciones" (
    "id" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "empresa" TEXT,
    "email" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "ciudad" TEXT NOT NULL,
    "canecas_oleina" INTEGER NOT NULL DEFAULT 0,
    "canecas_rbd" INTEGER NOT NULL DEFAULT 0,
    "mensaje" TEXT,
    "estado" "EstadoCotizacion" NOT NULL DEFAULT 'NUEVA',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "cotizaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cotizaciones_numero_key" ON "cotizaciones"("numero");
CREATE INDEX "cotizaciones_estado_created_at_idx" ON "cotizaciones"("estado", "created_at");

-- CreateEnum
CREATE TYPE "TipoTokenCuenta" AS ENUM ('INVITACION', 'RESTABLECER_CONTRASENA', 'CAMBIAR_CORREO');

-- CreateEnum
CREATE TYPE "EstadoEventoOutbox" AS ENUM ('PENDIENTE', 'PROCESANDO', 'PROCESADO', 'FALLIDO');

-- AlterTable
ALTER TABLE "Municipio" ALTER COLUMN "codigo" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "correoVerificadoEn" TIMESTAMP(3),
ALTER COLUMN "contrasenaHash" DROP NOT NULL,
ALTER COLUMN "contrasenaActualizadaEn" DROP NOT NULL,
ALTER COLUMN "contrasenaActualizadaEn" DROP DEFAULT;

-- CreateTable
CREATE TABLE "TokenCuenta" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoTokenCuenta" NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "correoDestino" TEXT,
    "creadoPorId" INTEGER,
    "ip" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "usadoEn" TIMESTAMP(3),
    "revocadoEn" TIMESTAMP(3),

    CONSTRAINT "TokenCuenta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventoOutbox" (
    "id" BIGSERIAL NOT NULL,
    "tipo" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "estado" "EstadoEventoOutbox" NOT NULL DEFAULT 'PENDIENTE',
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "proximoIntentoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoError" TEXT,
    "claveIdempotencia" TEXT,
    "sucursalId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "procesadoEn" TIMESTAMP(3),

    CONSTRAINT "EventoOutbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TokenCuenta_tokenHash_key" ON "TokenCuenta"("tokenHash");

-- CreateIndex
CREATE INDEX "TokenCuenta_usuarioId_tipo_usadoEn_idx" ON "TokenCuenta"("usuarioId", "tipo", "usadoEn");

-- CreateIndex
CREATE INDEX "TokenCuenta_expiraEn_idx" ON "TokenCuenta"("expiraEn");

-- CreateIndex
CREATE UNIQUE INDEX "EventoOutbox_claveIdempotencia_key" ON "EventoOutbox"("claveIdempotencia");

-- CreateIndex
CREATE INDEX "EventoOutbox_estado_proximoIntentoEn_idx" ON "EventoOutbox"("estado", "proximoIntentoEn");

-- CreateIndex
CREATE INDEX "EventoOutbox_creadoEn_idx" ON "EventoOutbox"("creadoEn");

-- AddForeignKey
ALTER TABLE "TokenCuenta" ADD CONSTRAINT "TokenCuenta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TokenCuenta" ADD CONSTRAINT "TokenCuenta_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ---------------------------------------------------------------------
-- Restricciones de integridad (sin lógica de negocio).
-- ---------------------------------------------------------------------

-- Solo el cambio de correo lleva correo destino, y siempre lo lleva.
ALTER TABLE "TokenCuenta" ADD CONSTRAINT "TokenCuenta_correo_destino"
  CHECK (("tipo" = 'CAMBIAR_CORREO') = ("correoDestino" IS NOT NULL));

-- Un token no puede estar usado y revocado a la vez.
ALTER TABLE "TokenCuenta" ADD CONSTRAINT "TokenCuenta_usado_o_revocado"
  CHECK ("usadoEn" IS NULL OR "revocadoEn" IS NULL);

ALTER TABLE "EventoOutbox" ADD CONSTRAINT "EventoOutbox_intentos_validos"
  CHECK ("intentos" >= 0);

-- CreateEnum
CREATE TYPE "AmbienteFel" AS ENUM ('PRUEBAS', 'PRODUCCION');

-- CreateEnum
CREATE TYPE "EstadoLicencia" AS ENUM ('ACTIVA', 'SUSPENDIDA');

-- CreateEnum
CREATE TYPE "TemaInterfaz" AS ENUM ('SISTEMA', 'CLARO', 'OSCURO');

-- CreateEnum
CREATE TYPE "PlataformaSesion" AS ENUM ('WEB', 'ANDROID', 'POS');

-- CreateEnum
CREATE TYPE "TipoIntentoAutenticacion" AS ENUM ('LOGIN', 'LOGIN_POS', 'REFRESH', 'REAUTENTICACION', 'PIN', 'MFA', 'CONSOLA_LOGIN', 'CONSOLA_MFA');

-- CreateTable
CREATE TABLE "Empresa" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "razonSocial" TEXT NOT NULL,
    "nombreComercial" TEXT NOT NULL,
    "nit" TEXT NOT NULL,
    "afiliacionIvaCodigo" TEXT NOT NULL,
    "regimenIsrCodigo" TEXT NOT NULL,
    "felCertificadorCodigo" TEXT,
    "felAmbiente" "AmbienteFel" NOT NULL DEFAULT 'PRUEBAS',
    "direccionFiscal" TEXT,
    "telefono" TEXT,
    "correo" TEXT,
    "logoArchivoId" TEXT,
    "estadoLicencia" "EstadoLicencia" NOT NULL DEFAULT 'ACTIVA',
    "suspendidaEn" TIMESTAMP(3),
    "motivoSuspension" TEXT,
    "planId" INTEGER,
    "limiteSucursales" INTEGER,
    "limiteUsuarios" INTEGER,
    "limiteDteMes" INTEGER,
    "versionPermisos" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AfiliacionIva" (
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AfiliacionIva_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "RegimenIsr" (
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "RegimenIsr_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "CertificadorFel" (
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nit" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "CertificadorFel_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "Departamento" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Departamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Municipio" (
    "id" SERIAL NOT NULL,
    "departamentoId" INTEGER NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Municipio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sucursal" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "codigoEstablecimientoSat" INTEGER NOT NULL,
    "nombreComercial" TEXT,
    "direccion" TEXT NOT NULL,
    "departamentoId" INTEGER NOT NULL,
    "municipioId" INTEGER NOT NULL,
    "codigoPostal" TEXT NOT NULL DEFAULT '01001',
    "telefono" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "desactivadaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sucursal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "contrasenaHash" TEXT NOT NULL,
    "contrasenaActualizadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "debeCambiarContrasena" BOOLEAN NOT NULL DEFAULT false,
    "codigoPos" TEXT,
    "pinHash" TEXT,
    "pinActualizadoEn" TIMESTAMP(3),
    "pinBloqueadoHasta" TIMESTAMP(3),
    "mfaSecretoCifrado" TEXT,
    "mfaActivadoEn" TIMESTAMP(3),
    "mfaUltimoPaso" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "desactivadoEn" TIMESTAMP(3),
    "ultimoLoginEn" TIMESTAMP(3),
    "eliminadoEn" TIMESTAMP(3),
    "correoEliminado" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PerfilUsuario" (
    "usuarioId" INTEGER NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT,
    "telefono" TEXT,
    "puesto" TEXT,
    "avatarArchivoId" TEXT,
    "tema" "TemaInterfaz" NOT NULL DEFAULT 'SISTEMA',
    "sucursalPredeterminadaId" INTEGER,
    "menuColapsado" BOOLEAN NOT NULL DEFAULT false,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerfilUsuario_pkey" PRIMARY KEY ("usuarioId")
);

-- CreateTable
CREATE TABLE "Rol" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "plantillaClave" TEXT,
    "esSistema" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rol_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permiso" (
    "id" SERIAL NOT NULL,
    "clave" TEXT NOT NULL,
    "moduloClave" TEXT NOT NULL,
    "recurso" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "requiereAutorizacion" BOOLEAN NOT NULL DEFAULT false,
    "porSucursal" BOOLEAN NOT NULL DEFAULT true,
    "retiradoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Permiso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolPermiso" (
    "rolId" INTEGER NOT NULL,
    "permisoId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RolPermiso_pkey" PRIMARY KEY ("rolId","permisoId")
);

-- CreateTable
CREATE TABLE "UsuarioSucursal" (
    "usuarioId" INTEGER NOT NULL,
    "sucursalId" INTEGER NOT NULL,
    "rolId" INTEGER NOT NULL,
    "asignadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "asignadoPorId" INTEGER,

    CONSTRAINT "UsuarioSucursal_pkey" PRIMARY KEY ("usuarioId","sucursalId")
);

-- CreateTable
CREATE TABLE "LimiteRol" (
    "id" SERIAL NOT NULL,
    "rolId" INTEGER NOT NULL,
    "clave" TEXT NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LimiteRol_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Modulo" (
    "clave" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "esBase" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Modulo_pkey" PRIMARY KEY ("clave")
);

-- CreateTable
CREATE TABLE "Plan" (
    "id" SERIAL NOT NULL,
    "clave" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanModulo" (
    "planId" INTEGER NOT NULL,
    "moduloClave" TEXT NOT NULL,

    CONSTRAINT "PlanModulo_pkey" PRIMARY KEY ("planId","moduloClave")
);

-- CreateTable
CREATE TABLE "ModuloActivo" (
    "moduloClave" TEXT NOT NULL,
    "activoDesde" TIMESTAMP(3) NOT NULL,
    "activoHasta" TIMESTAMP(3),
    "actualizadoPorOperadorId" INTEGER,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModuloActivo_pkey" PRIMARY KEY ("moduloClave")
);

-- CreateTable
CREATE TABLE "SesionUsuario" (
    "id" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "plataforma" "PlataformaSesion" NOT NULL DEFAULT 'WEB',
    "sucursalActivaId" INTEGER,
    "dispositivoPosId" INTEGER,
    "instalacionId" TEXT,
    "metodosAutenticacion" TEXT[],
    "autenticadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip" TEXT,
    "userAgent" TEXT,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimaActividadEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraInactividadEn" TIMESTAMP(3) NOT NULL,
    "expiraAbsolutaEn" TIMESTAMP(3) NOT NULL,
    "revocadaEn" TIMESTAMP(3),
    "motivoRevocacion" TEXT,

    CONSTRAINT "SesionUsuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" SERIAL NOT NULL,
    "sesionId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "usadoEn" TIMESTAMP(3),
    "reemplazadoPorId" INTEGER,
    "revocadoEn" TIMESTAMP(3),

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DispositivoPos" (
    "id" SERIAL NOT NULL,
    "sucursalId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "registradoPorId" INTEGER,
    "registradoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoUsoEn" TIMESTAMP(3),
    "revocadoEn" TIMESTAMP(3),
    "revocadoPorId" INTEGER,
    "motivoRevocacion" TEXT,

    CONSTRAINT "DispositivoPos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Autorizacion" (
    "id" TEXT NOT NULL,
    "sucursalId" INTEGER NOT NULL,
    "solicitanteId" INTEGER NOT NULL,
    "autorizadorId" INTEGER NOT NULL,
    "permisoId" INTEGER NOT NULL,
    "sesionId" TEXT NOT NULL,
    "dispositivoPosId" INTEGER,
    "operacionTipo" TEXT NOT NULL,
    "operacionId" TEXT,
    "monto" DECIMAL(14,2),
    "resumen" TEXT NOT NULL,
    "cuerpoHash" TEXT NOT NULL,
    "comprobanteHash" TEXT NOT NULL,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "consumidaEn" TIMESTAMP(3),
    "ip" TEXT,

    CONSTRAINT "Autorizacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IntentoAutenticacion" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoIntentoAutenticacion" NOT NULL,
    "exitoso" BOOLEAN NOT NULL,
    "motivo" TEXT,
    "usuarioId" INTEGER,
    "operadorId" INTEGER,
    "correoHash" TEXT,
    "sucursalId" INTEGER,
    "dispositivoPosId" INTEGER,
    "ip" TEXT,
    "userAgent" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IntentoAutenticacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditoriaSeguridad" (
    "id" BIGSERIAL NOT NULL,
    "actorUsuarioId" INTEGER,
    "actorOperadorId" INTEGER,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT NOT NULL,
    "sucursalId" INTEGER,
    "antes" JSONB,
    "despues" JSONB,
    "ip" TEXT,
    "userAgent" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditoriaSeguridad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperadorPlataforma" (
    "id" SERIAL NOT NULL,
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "contrasenaHash" TEXT NOT NULL,
    "mfaSecretoCifrado" TEXT,
    "mfaActivadoEn" TIMESTAMP(3),
    "mfaUltimoPaso" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "ultimoLoginEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperadorPlataforma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SesionOperador" (
    "id" TEXT NOT NULL,
    "operadorId" INTEGER NOT NULL,
    "mfaVerificadaEn" TIMESTAMP(3),
    "ip" TEXT,
    "userAgent" TEXT,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimaActividadEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraInactividadEn" TIMESTAMP(3) NOT NULL,
    "expiraAbsolutaEn" TIMESTAMP(3) NOT NULL,
    "revocadaEn" TIMESTAMP(3),
    "motivoRevocacion" TEXT,

    CONSTRAINT "SesionOperador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CodigoRecuperacion" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER,
    "operadorId" INTEGER,
    "codigoHash" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usadoEn" TIMESTAMP(3),

    CONSTRAINT "CodigoRecuperacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Archivo" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "nombreOriginal" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "tamanoBytes" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "ancho" INTEGER,
    "alto" INTEGER,
    "variantes" JSONB,
    "subidoPorId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Archivo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_nit_key" ON "Empresa"("nit");

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_logoArchivoId_key" ON "Empresa"("logoArchivoId");

-- CreateIndex
CREATE UNIQUE INDEX "Departamento_codigo_key" ON "Departamento"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Departamento_nombre_key" ON "Departamento"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Municipio_codigo_key" ON "Municipio"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Municipio_departamentoId_nombre_key" ON "Municipio"("departamentoId", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Sucursal_codigo_key" ON "Sucursal"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Sucursal_codigoEstablecimientoSat_key" ON "Sucursal"("codigoEstablecimientoSat");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_codigoPos_key" ON "Usuario"("codigoPos");

-- CreateIndex
CREATE INDEX "Usuario_activo_idx" ON "Usuario"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "PerfilUsuario_avatarArchivoId_key" ON "PerfilUsuario"("avatarArchivoId");

-- CreateIndex
CREATE UNIQUE INDEX "Rol_nombre_key" ON "Rol"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Permiso_clave_key" ON "Permiso"("clave");

-- CreateIndex
CREATE INDEX "Permiso_moduloClave_idx" ON "Permiso"("moduloClave");

-- CreateIndex
CREATE UNIQUE INDEX "Permiso_recurso_accion_key" ON "Permiso"("recurso", "accion");

-- CreateIndex
CREATE INDEX "RolPermiso_permisoId_idx" ON "RolPermiso"("permisoId");

-- CreateIndex
CREATE INDEX "UsuarioSucursal_sucursalId_idx" ON "UsuarioSucursal"("sucursalId");

-- CreateIndex
CREATE INDEX "UsuarioSucursal_rolId_idx" ON "UsuarioSucursal"("rolId");

-- CreateIndex
CREATE UNIQUE INDEX "LimiteRol_rolId_clave_key" ON "LimiteRol"("rolId", "clave");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_clave_key" ON "Plan"("clave");

-- CreateIndex
CREATE INDEX "SesionUsuario_usuarioId_revocadaEn_idx" ON "SesionUsuario"("usuarioId", "revocadaEn");

-- CreateIndex
CREATE INDEX "SesionUsuario_sucursalActivaId_revocadaEn_idx" ON "SesionUsuario"("sucursalActivaId", "revocadaEn");

-- CreateIndex
CREATE INDEX "SesionUsuario_dispositivoPosId_idx" ON "SesionUsuario"("dispositivoPosId");

-- CreateIndex
CREATE INDEX "SesionUsuario_expiraAbsolutaEn_idx" ON "SesionUsuario"("expiraAbsolutaEn");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_reemplazadoPorId_key" ON "RefreshToken"("reemplazadoPorId");

-- CreateIndex
CREATE INDEX "RefreshToken_sesionId_idx" ON "RefreshToken"("sesionId");

-- CreateIndex
CREATE UNIQUE INDEX "DispositivoPos_tokenHash_key" ON "DispositivoPos"("tokenHash");

-- CreateIndex
CREATE INDEX "DispositivoPos_sucursalId_revocadoEn_idx" ON "DispositivoPos"("sucursalId", "revocadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "Autorizacion_comprobanteHash_key" ON "Autorizacion"("comprobanteHash");

-- CreateIndex
CREATE INDEX "Autorizacion_sucursalId_creadaEn_idx" ON "Autorizacion"("sucursalId", "creadaEn");

-- CreateIndex
CREATE INDEX "Autorizacion_autorizadorId_creadaEn_idx" ON "Autorizacion"("autorizadorId", "creadaEn");

-- CreateIndex
CREATE INDEX "Autorizacion_solicitanteId_creadaEn_idx" ON "Autorizacion"("solicitanteId", "creadaEn");

-- CreateIndex
CREATE INDEX "Autorizacion_operacionTipo_operacionId_idx" ON "Autorizacion"("operacionTipo", "operacionId");

-- CreateIndex
CREATE INDEX "IntentoAutenticacion_usuarioId_tipo_creadoEn_idx" ON "IntentoAutenticacion"("usuarioId", "tipo", "creadoEn");

-- CreateIndex
CREATE INDEX "IntentoAutenticacion_operadorId_creadoEn_idx" ON "IntentoAutenticacion"("operadorId", "creadoEn");

-- CreateIndex
CREATE INDEX "IntentoAutenticacion_ip_creadoEn_idx" ON "IntentoAutenticacion"("ip", "creadoEn");

-- CreateIndex
CREATE INDEX "IntentoAutenticacion_sucursalId_creadoEn_idx" ON "IntentoAutenticacion"("sucursalId", "creadoEn");

-- CreateIndex
CREATE INDEX "IntentoAutenticacion_creadoEn_idx" ON "IntentoAutenticacion"("creadoEn");

-- CreateIndex
CREATE INDEX "AuditoriaSeguridad_creadoEn_idx" ON "AuditoriaSeguridad"("creadoEn");

-- CreateIndex
CREATE INDEX "AuditoriaSeguridad_entidad_entidadId_idx" ON "AuditoriaSeguridad"("entidad", "entidadId");

-- CreateIndex
CREATE INDEX "AuditoriaSeguridad_actorUsuarioId_creadoEn_idx" ON "AuditoriaSeguridad"("actorUsuarioId", "creadoEn");

-- CreateIndex
CREATE INDEX "AuditoriaSeguridad_sucursalId_creadoEn_idx" ON "AuditoriaSeguridad"("sucursalId", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "OperadorPlataforma_correo_key" ON "OperadorPlataforma"("correo");

-- CreateIndex
CREATE INDEX "SesionOperador_operadorId_revocadaEn_idx" ON "SesionOperador"("operadorId", "revocadaEn");

-- CreateIndex
CREATE INDEX "SesionOperador_expiraAbsolutaEn_idx" ON "SesionOperador"("expiraAbsolutaEn");

-- CreateIndex
CREATE UNIQUE INDEX "CodigoRecuperacion_codigoHash_key" ON "CodigoRecuperacion"("codigoHash");

-- CreateIndex
CREATE INDEX "CodigoRecuperacion_usuarioId_idx" ON "CodigoRecuperacion"("usuarioId");

-- CreateIndex
CREATE INDEX "CodigoRecuperacion_operadorId_idx" ON "CodigoRecuperacion"("operadorId");

-- CreateIndex
CREATE UNIQUE INDEX "Archivo_clave_key" ON "Archivo"("clave");

-- CreateIndex
CREATE INDEX "Archivo_sha256_idx" ON "Archivo"("sha256");

-- CreateIndex
CREATE INDEX "Archivo_subidoPorId_creadoEn_idx" ON "Archivo"("subidoPorId", "creadoEn");

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_afiliacionIvaCodigo_fkey" FOREIGN KEY ("afiliacionIvaCodigo") REFERENCES "AfiliacionIva"("codigo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_regimenIsrCodigo_fkey" FOREIGN KEY ("regimenIsrCodigo") REFERENCES "RegimenIsr"("codigo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_felCertificadorCodigo_fkey" FOREIGN KEY ("felCertificadorCodigo") REFERENCES "CertificadorFel"("codigo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_logoArchivoId_fkey" FOREIGN KEY ("logoArchivoId") REFERENCES "Archivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Municipio" ADD CONSTRAINT "Municipio_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "Departamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sucursal" ADD CONSTRAINT "Sucursal_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "Departamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sucursal" ADD CONSTRAINT "Sucursal_municipioId_fkey" FOREIGN KEY ("municipioId") REFERENCES "Municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilUsuario" ADD CONSTRAINT "PerfilUsuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilUsuario" ADD CONSTRAINT "PerfilUsuario_avatarArchivoId_fkey" FOREIGN KEY ("avatarArchivoId") REFERENCES "Archivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilUsuario" ADD CONSTRAINT "PerfilUsuario_sucursalPredeterminadaId_fkey" FOREIGN KEY ("sucursalPredeterminadaId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Permiso" ADD CONSTRAINT "Permiso_moduloClave_fkey" FOREIGN KEY ("moduloClave") REFERENCES "Modulo"("clave") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolPermiso" ADD CONSTRAINT "RolPermiso_rolId_fkey" FOREIGN KEY ("rolId") REFERENCES "Rol"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolPermiso" ADD CONSTRAINT "RolPermiso_permisoId_fkey" FOREIGN KEY ("permisoId") REFERENCES "Permiso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsuarioSucursal" ADD CONSTRAINT "UsuarioSucursal_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsuarioSucursal" ADD CONSTRAINT "UsuarioSucursal_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsuarioSucursal" ADD CONSTRAINT "UsuarioSucursal_rolId_fkey" FOREIGN KEY ("rolId") REFERENCES "Rol"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsuarioSucursal" ADD CONSTRAINT "UsuarioSucursal_asignadoPorId_fkey" FOREIGN KEY ("asignadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LimiteRol" ADD CONSTRAINT "LimiteRol_rolId_fkey" FOREIGN KEY ("rolId") REFERENCES "Rol"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanModulo" ADD CONSTRAINT "PlanModulo_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanModulo" ADD CONSTRAINT "PlanModulo_moduloClave_fkey" FOREIGN KEY ("moduloClave") REFERENCES "Modulo"("clave") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModuloActivo" ADD CONSTRAINT "ModuloActivo_moduloClave_fkey" FOREIGN KEY ("moduloClave") REFERENCES "Modulo"("clave") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModuloActivo" ADD CONSTRAINT "ModuloActivo_actualizadoPorOperadorId_fkey" FOREIGN KEY ("actualizadoPorOperadorId") REFERENCES "OperadorPlataforma"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesionUsuario" ADD CONSTRAINT "SesionUsuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesionUsuario" ADD CONSTRAINT "SesionUsuario_sucursalActivaId_fkey" FOREIGN KEY ("sucursalActivaId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesionUsuario" ADD CONSTRAINT "SesionUsuario_dispositivoPosId_fkey" FOREIGN KEY ("dispositivoPosId") REFERENCES "DispositivoPos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "SesionUsuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_reemplazadoPorId_fkey" FOREIGN KEY ("reemplazadoPorId") REFERENCES "RefreshToken"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispositivoPos" ADD CONSTRAINT "DispositivoPos_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispositivoPos" ADD CONSTRAINT "DispositivoPos_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispositivoPos" ADD CONSTRAINT "DispositivoPos_revocadoPorId_fkey" FOREIGN KEY ("revocadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_solicitanteId_fkey" FOREIGN KEY ("solicitanteId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_autorizadorId_fkey" FOREIGN KEY ("autorizadorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_permisoId_fkey" FOREIGN KEY ("permisoId") REFERENCES "Permiso"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "SesionUsuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_dispositivoPosId_fkey" FOREIGN KEY ("dispositivoPosId") REFERENCES "DispositivoPos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntentoAutenticacion" ADD CONSTRAINT "IntentoAutenticacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntentoAutenticacion" ADD CONSTRAINT "IntentoAutenticacion_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "OperadorPlataforma"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntentoAutenticacion" ADD CONSTRAINT "IntentoAutenticacion_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntentoAutenticacion" ADD CONSTRAINT "IntentoAutenticacion_dispositivoPosId_fkey" FOREIGN KEY ("dispositivoPosId") REFERENCES "DispositivoPos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaSeguridad" ADD CONSTRAINT "AuditoriaSeguridad_actorUsuarioId_fkey" FOREIGN KEY ("actorUsuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaSeguridad" ADD CONSTRAINT "AuditoriaSeguridad_actorOperadorId_fkey" FOREIGN KEY ("actorOperadorId") REFERENCES "OperadorPlataforma"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaSeguridad" ADD CONSTRAINT "AuditoriaSeguridad_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesionOperador" ADD CONSTRAINT "SesionOperador_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "OperadorPlataforma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CodigoRecuperacion" ADD CONSTRAINT "CodigoRecuperacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CodigoRecuperacion" ADD CONSTRAINT "CodigoRecuperacion_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "OperadorPlataforma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Archivo" ADD CONSTRAINT "Archivo_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ---------------------------------------------------------------------
-- Restricciones que Prisma no expresa. Solo integridad, sin lógica de
-- negocio: las reglas viven en los casos de uso.
-- ---------------------------------------------------------------------

-- Una sola fila de Empresa por base de datos.
ALTER TABLE "Empresa" ADD CONSTRAINT "Empresa_fila_unica" CHECK ("id" = 1);

-- La clave del permiso es modulo.recurso.accion y coincide con sus partes.
ALTER TABLE "Permiso" ADD CONSTRAINT "Permiso_clave_formato"
  CHECK ("clave" = "recurso" || '.' || "accion" AND "recurso" LIKE "moduloClave" || '.%');

-- El supervisor no puede autorizarse a sí mismo.
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_no_autoautorizar"
  CHECK ("solicitanteId" <> "autorizadorId");

-- La vigencia de un módulo no puede terminar antes de empezar.
ALTER TABLE "ModuloActivo" ADD CONSTRAINT "ModuloActivo_vigencia"
  CHECK ("activoHasta" IS NULL OR "activoHasta" > "activoDesde");

-- La auditoría tiene a lo sumo un actor (usuario u operador).
ALTER TABLE "AuditoriaSeguridad" ADD CONSTRAINT "AuditoriaSeguridad_un_actor"
  CHECK ("actorUsuarioId" IS NULL OR "actorOperadorId" IS NULL);

-- Una sesión POS siempre sale de un equipo autorizado.
ALTER TABLE "SesionUsuario" ADD CONSTRAINT "SesionUsuario_pos_con_dispositivo"
  CHECK ("plataforma" <> 'POS' OR "dispositivoPosId" IS NOT NULL);

-- Un código de recuperación pertenece a un usuario o a un operador, no a ambos.
ALTER TABLE "CodigoRecuperacion" ADD CONSTRAINT "CodigoRecuperacion_un_duenio"
  CHECK (("usuarioId" IS NULL) <> ("operadorId" IS NULL));

-- Tamaños y medidas no negativos.
ALTER TABLE "Archivo" ADD CONSTRAINT "Archivo_medidas_validas"
  CHECK ("tamanoBytes" >= 0 AND ("ancho" IS NULL OR "ancho" > 0) AND ("alto" IS NULL OR "alto" > 0));

-- ---------------------------------------------------------------------
-- AuditoriaSeguridad es solo inserción. Este guard rechaza UPDATE y
-- DELETE aunque alguien lo intente desde el código o una consola SQL.
-- No contiene lógica de negocio. Las FK con SET NULL hacia el actor se
-- quitan del alcance del guard: borrar un usuario no debe fallar.
-- ---------------------------------------------------------------------
CREATE FUNCTION "auditoria_solo_insercion"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW."accion" = OLD."accion"
     AND NEW."entidad" = OLD."entidad"
     AND NEW."entidadId" = OLD."entidadId"
     AND NEW."antes" IS NOT DISTINCT FROM OLD."antes"
     AND NEW."despues" IS NOT DISTINCT FROM OLD."despues"
     AND NEW."creadoEn" = OLD."creadoEn" THEN
    -- Solo cambió una referencia por ON DELETE SET NULL.
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'AuditoriaSeguridad es solo inserción (%).', TG_OP;
END;
$$;

CREATE TRIGGER "AuditoriaSeguridad_solo_insercion"
  BEFORE UPDATE OR DELETE ON "AuditoriaSeguridad"
  FOR EACH ROW EXECUTE FUNCTION "auditoria_solo_insercion"();

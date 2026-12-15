-- Catálogo: productos con variantes, clasificación, unidades, clientes y
-- proveedores. Migración aditiva sobre plataforma_inicial: no toca ninguna
-- tabla existente. Las restricciones de abajo son llaves, índices y CHECK; las
-- reglas que dependen de otras filas viven en los casos de uso.

-- CreateEnum
CREATE TYPE "TipoProducto" AS ENUM ('BIEN', 'SERVICIO', 'KIT');

-- CreateEnum
CREATE TYPE "TipoCodigo" AS ENUM ('BARRAS', 'ALTERNO');

-- CreateEnum
CREATE TYPE "TipoPersona" AS ENUM ('INDIVIDUAL', 'JURIDICA');

-- CreateEnum
CREATE TYPE "TipoDocumentoCliente" AS ENUM ('NIT', 'CUI', 'EXT');

-- CreateEnum
CREATE TYPE "TipoAdjunto" AS ENUM ('DOCUMENTO_IDENTIDAD', 'CONTRATO', 'CONSTANCIA_FISCAL', 'FOTO', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoCuentaBancaria" AS ENUM ('MONETARIA', 'AHORRO');

-- CreateEnum
CREATE TYPE "MonedaCuenta" AS ENUM ('GTQ', 'USD');

-- CreateTable
CREATE TABLE "Marca" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Marca_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" SERIAL NOT NULL,
    "padreId" INTEGER,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descripcion" TEXT,
    "imagenArchivoId" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Etiqueta" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Etiqueta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoEtiqueta" (
    "productoId" INTEGER NOT NULL,
    "etiquetaId" INTEGER NOT NULL,

    CONSTRAINT "ProductoEtiqueta_pkey" PRIMARY KEY ("productoId","etiquetaId")
);

-- CreateTable
CREATE TABLE "Atributo" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Atributo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AtributoValor" (
    "id" SERIAL NOT NULL,
    "atributoId" INTEGER NOT NULL,
    "valor" TEXT NOT NULL,
    "codigoColor" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AtributoValor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnidadMedida" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UnidadMedida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Producto" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" "TipoProducto" NOT NULL DEFAULT 'BIEN',
    "categoriaId" INTEGER NOT NULL,
    "marcaId" INTEGER,
    "unidadBaseId" INTEGER NOT NULL,
    "manejaSerie" BOOLEAN NOT NULL DEFAULT false,
    "manejaLote" BOOLEAN NOT NULL DEFAULT false,
    "seVende" BOOLEAN NOT NULL DEFAULT true,
    "seCompra" BOOLEAN NOT NULL DEFAULT true,
    "garantiaDias" INTEGER,
    "exentoIva" BOOLEAN NOT NULL DEFAULT false,
    "slug" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "desactivadoEn" TIMESTAMP(3),
    "creadoPorId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoVariante" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "sku" TEXT NOT NULL,
    "nombre" TEXT,
    "esPredeterminada" BOOLEAN NOT NULL DEFAULT false,
    "pesoGramos" INTEGER,
    "largoCm" DECIMAL(8,2),
    "anchoCm" DECIMAL(8,2),
    "altoCm" DECIMAL(8,2),
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "desactivadaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductoVariante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VarianteCodigo" (
    "id" SERIAL NOT NULL,
    "varianteId" INTEGER NOT NULL,
    "codigo" TEXT NOT NULL,
    "tipo" "TipoCodigo" NOT NULL DEFAULT 'BARRAS',
    "unidadId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VarianteCodigo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoAtributo" (
    "productoId" INTEGER NOT NULL,
    "atributoId" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductoAtributo_pkey" PRIMARY KEY ("productoId","atributoId")
);

-- CreateTable
CREATE TABLE "VarianteAtributoValor" (
    "varianteId" INTEGER NOT NULL,
    "atributoId" INTEGER NOT NULL,
    "atributoValorId" INTEGER NOT NULL,

    CONSTRAINT "VarianteAtributoValor_pkey" PRIMARY KEY ("varianteId","atributoId")
);

-- CreateTable
CREATE TABLE "ProductoUnidad" (
    "productoId" INTEGER NOT NULL,
    "unidadId" INTEGER NOT NULL,
    "factor" DECIMAL(14,4) NOT NULL,

    CONSTRAINT "ProductoUnidad_pkey" PRIMARY KEY ("productoId","unidadId")
);

-- CreateTable
CREATE TABLE "ProductoImagen" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "varianteId" INTEGER,
    "archivoId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "altTexto" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductoImagen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductoComponente" (
    "kitProductoId" INTEGER NOT NULL,
    "componenteVarianteId" INTEGER NOT NULL,
    "unidadId" INTEGER,
    "cantidad" DECIMAL(14,4) NOT NULL,

    CONSTRAINT "ProductoComponente_pkey" PRIMARY KEY ("kitProductoId","componenteVarianteId")
);

-- CreateTable
CREATE TABLE "GrupoCliente" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GrupoCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "tipoPersona" "TipoPersona" NOT NULL DEFAULT 'INDIVIDUAL',
    "nombre" TEXT NOT NULL,
    "nombreComercial" TEXT,
    "correo" TEXT,
    "telefono" TEXT,
    "grupoClienteId" INTEGER,
    "esAgenteRetenedor" BOOLEAN NOT NULL DEFAULT false,
    "notas" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "desactivadoEn" TIMESTAMP(3),
    "creadoPorId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClienteDocumento" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "tipo" "TipoDocumentoCliente" NOT NULL,
    "numero" TEXT NOT NULL,
    "esFiscal" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClienteDocumento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClienteContacto" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "puesto" TEXT,
    "telefono" TEXT,
    "correo" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ClienteContacto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClienteDireccion" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "alias" TEXT,
    "direccion" TEXT NOT NULL,
    "departamentoId" INTEGER,
    "municipioId" INTEGER,
    "referencia" TEXT,
    "latitud" DECIMAL(9,6),
    "longitud" DECIMAL(9,6),
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ClienteDireccion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClienteArchivo" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "archivoId" TEXT NOT NULL,
    "tipo" "TipoAdjunto" NOT NULL DEFAULT 'OTRO',
    "descripcion" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClienteArchivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Proveedor" (
    "id" SERIAL NOT NULL,
    "nit" TEXT,
    "razonSocial" TEXT NOT NULL,
    "nombreComercial" TEXT,
    "esExtranjero" BOOLEAN NOT NULL DEFAULT false,
    "pais" TEXT,
    "idTributarioExterno" TEXT,
    "afiliacionIvaCodigo" TEXT,
    "regimenIsrCodigo" TEXT,
    "correo" TEXT,
    "telefono" TEXT,
    "direccion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "desactivadoEn" TIMESTAMP(3),
    "creadoPorId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Proveedor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProveedorContacto" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "puesto" TEXT,
    "telefono" TEXT,
    "correo" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProveedorContacto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProveedorVariante" (
    "proveedorId" INTEGER NOT NULL,
    "varianteId" INTEGER NOT NULL,
    "codigoProveedor" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProveedorVariante_pkey" PRIMARY KEY ("proveedorId","varianteId")
);

-- CreateTable
CREATE TABLE "ProveedorArchivo" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "archivoId" TEXT NOT NULL,
    "tipo" "TipoAdjunto" NOT NULL DEFAULT 'OTRO',
    "descripcion" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProveedorArchivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProveedorCuentaBancaria" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "banco" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "tipo" "TipoCuentaBancaria" NOT NULL DEFAULT 'MONETARIA',
    "moneda" "MonedaCuenta" NOT NULL DEFAULT 'GTQ',
    "titular" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ProveedorCuentaBancaria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Marca_nombre_key" ON "Marca"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_slug_key" ON "Categoria"("slug");

-- CreateIndex
CREATE INDEX "Categoria_padreId_idx" ON "Categoria"("padreId");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_padreId_nombre_key" ON "Categoria"("padreId", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Etiqueta_nombre_key" ON "Etiqueta"("nombre");

-- CreateIndex
CREATE INDEX "ProductoEtiqueta_etiquetaId_idx" ON "ProductoEtiqueta"("etiquetaId");

-- CreateIndex
CREATE UNIQUE INDEX "Atributo_nombre_key" ON "Atributo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "AtributoValor_atributoId_valor_key" ON "AtributoValor"("atributoId", "valor");

-- CreateIndex
CREATE UNIQUE INDEX "AtributoValor_id_atributoId_key" ON "AtributoValor"("id", "atributoId");

-- CreateIndex
CREATE UNIQUE INDEX "UnidadMedida_codigo_key" ON "UnidadMedida"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Producto_slug_key" ON "Producto"("slug");

-- CreateIndex
CREATE INDEX "Producto_categoriaId_idx" ON "Producto"("categoriaId");

-- CreateIndex
CREATE INDEX "Producto_marcaId_idx" ON "Producto"("marcaId");

-- CreateIndex
CREATE INDEX "Producto_nombre_idx" ON "Producto"("nombre");

-- CreateIndex
CREATE INDEX "Producto_activo_idx" ON "Producto"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "ProductoVariante_sku_key" ON "ProductoVariante"("sku");

-- CreateIndex
CREATE INDEX "ProductoVariante_productoId_idx" ON "ProductoVariante"("productoId");

-- CreateIndex
CREATE UNIQUE INDEX "VarianteCodigo_codigo_key" ON "VarianteCodigo"("codigo");

-- CreateIndex
CREATE INDEX "VarianteCodigo_varianteId_idx" ON "VarianteCodigo"("varianteId");

-- CreateIndex
CREATE INDEX "ProductoAtributo_atributoId_idx" ON "ProductoAtributo"("atributoId");

-- CreateIndex
CREATE INDEX "VarianteAtributoValor_atributoValorId_idx" ON "VarianteAtributoValor"("atributoValorId");

-- CreateIndex
CREATE INDEX "ProductoImagen_varianteId_idx" ON "ProductoImagen"("varianteId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductoImagen_productoId_archivoId_key" ON "ProductoImagen"("productoId", "archivoId");

-- CreateIndex
CREATE INDEX "ProductoComponente_componenteVarianteId_idx" ON "ProductoComponente"("componenteVarianteId");

-- CreateIndex
CREATE UNIQUE INDEX "GrupoCliente_nombre_key" ON "GrupoCliente"("nombre");

-- CreateIndex
CREATE INDEX "Cliente_nombre_idx" ON "Cliente"("nombre");

-- CreateIndex
CREATE INDEX "Cliente_grupoClienteId_idx" ON "Cliente"("grupoClienteId");

-- CreateIndex
CREATE INDEX "Cliente_activo_idx" ON "Cliente"("activo");

-- CreateIndex
CREATE INDEX "ClienteDocumento_clienteId_idx" ON "ClienteDocumento"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "ClienteDocumento_tipo_numero_key" ON "ClienteDocumento"("tipo", "numero");

-- CreateIndex
CREATE INDEX "ClienteContacto_clienteId_idx" ON "ClienteContacto"("clienteId");

-- CreateIndex
CREATE INDEX "ClienteDireccion_clienteId_idx" ON "ClienteDireccion"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "ClienteArchivo_archivoId_key" ON "ClienteArchivo"("archivoId");

-- CreateIndex
CREATE INDEX "ClienteArchivo_clienteId_idx" ON "ClienteArchivo"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "Proveedor_nit_key" ON "Proveedor"("nit");

-- CreateIndex
CREATE INDEX "Proveedor_razonSocial_idx" ON "Proveedor"("razonSocial");

-- CreateIndex
CREATE INDEX "Proveedor_activo_idx" ON "Proveedor"("activo");

-- CreateIndex
CREATE INDEX "ProveedorContacto_proveedorId_idx" ON "ProveedorContacto"("proveedorId");

-- CreateIndex
CREATE INDEX "ProveedorVariante_varianteId_idx" ON "ProveedorVariante"("varianteId");

-- CreateIndex
CREATE UNIQUE INDEX "ProveedorArchivo_archivoId_key" ON "ProveedorArchivo"("archivoId");

-- CreateIndex
CREATE INDEX "ProveedorArchivo_proveedorId_idx" ON "ProveedorArchivo"("proveedorId");

-- CreateIndex
CREATE UNIQUE INDEX "ProveedorCuentaBancaria_proveedorId_banco_numero_key" ON "ProveedorCuentaBancaria"("proveedorId", "banco", "numero");

-- AddForeignKey
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_padreId_fkey" FOREIGN KEY ("padreId") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_imagenArchivoId_fkey" FOREIGN KEY ("imagenArchivoId") REFERENCES "Archivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoEtiqueta" ADD CONSTRAINT "ProductoEtiqueta_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoEtiqueta" ADD CONSTRAINT "ProductoEtiqueta_etiquetaId_fkey" FOREIGN KEY ("etiquetaId") REFERENCES "Etiqueta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AtributoValor" ADD CONSTRAINT "AtributoValor_atributoId_fkey" FOREIGN KEY ("atributoId") REFERENCES "Atributo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_marcaId_fkey" FOREIGN KEY ("marcaId") REFERENCES "Marca"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_unidadBaseId_fkey" FOREIGN KEY ("unidadBaseId") REFERENCES "UnidadMedida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoVariante" ADD CONSTRAINT "ProductoVariante_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VarianteCodigo" ADD CONSTRAINT "VarianteCodigo_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "ProductoVariante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VarianteCodigo" ADD CONSTRAINT "VarianteCodigo_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadMedida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoAtributo" ADD CONSTRAINT "ProductoAtributo_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoAtributo" ADD CONSTRAINT "ProductoAtributo_atributoId_fkey" FOREIGN KEY ("atributoId") REFERENCES "Atributo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VarianteAtributoValor" ADD CONSTRAINT "VarianteAtributoValor_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "ProductoVariante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VarianteAtributoValor" ADD CONSTRAINT "VarianteAtributoValor_atributoId_fkey" FOREIGN KEY ("atributoId") REFERENCES "Atributo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VarianteAtributoValor" ADD CONSTRAINT "VarianteAtributoValor_atributoValorId_atributoId_fkey" FOREIGN KEY ("atributoValorId", "atributoId") REFERENCES "AtributoValor"("id", "atributoId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoUnidad" ADD CONSTRAINT "ProductoUnidad_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoUnidad" ADD CONSTRAINT "ProductoUnidad_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadMedida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoImagen" ADD CONSTRAINT "ProductoImagen_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoImagen" ADD CONSTRAINT "ProductoImagen_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "ProductoVariante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoImagen" ADD CONSTRAINT "ProductoImagen_archivoId_fkey" FOREIGN KEY ("archivoId") REFERENCES "Archivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoComponente" ADD CONSTRAINT "ProductoComponente_kitProductoId_fkey" FOREIGN KEY ("kitProductoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoComponente" ADD CONSTRAINT "ProductoComponente_componenteVarianteId_fkey" FOREIGN KEY ("componenteVarianteId") REFERENCES "ProductoVariante"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductoComponente" ADD CONSTRAINT "ProductoComponente_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadMedida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_grupoClienteId_fkey" FOREIGN KEY ("grupoClienteId") REFERENCES "GrupoCliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteDocumento" ADD CONSTRAINT "ClienteDocumento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteContacto" ADD CONSTRAINT "ClienteContacto_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteDireccion" ADD CONSTRAINT "ClienteDireccion_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteDireccion" ADD CONSTRAINT "ClienteDireccion_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "Departamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteDireccion" ADD CONSTRAINT "ClienteDireccion_municipioId_fkey" FOREIGN KEY ("municipioId") REFERENCES "Municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteArchivo" ADD CONSTRAINT "ClienteArchivo_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteArchivo" ADD CONSTRAINT "ClienteArchivo_archivoId_fkey" FOREIGN KEY ("archivoId") REFERENCES "Archivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_afiliacionIvaCodigo_fkey" FOREIGN KEY ("afiliacionIvaCodigo") REFERENCES "AfiliacionIva"("codigo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_regimenIsrCodigo_fkey" FOREIGN KEY ("regimenIsrCodigo") REFERENCES "RegimenIsr"("codigo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorContacto" ADD CONSTRAINT "ProveedorContacto_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorVariante" ADD CONSTRAINT "ProveedorVariante_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorVariante" ADD CONSTRAINT "ProveedorVariante_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "ProductoVariante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorArchivo" ADD CONSTRAINT "ProveedorArchivo_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorArchivo" ADD CONSTRAINT "ProveedorArchivo_archivoId_fkey" FOREIGN KEY ("archivoId") REFERENCES "Archivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProveedorCuentaBancaria" ADD CONSTRAINT "ProveedorCuentaBancaria_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- ---------------------------------------------------------------------
-- Índices únicos parciales
-- ---------------------------------------------------------------------

-- El nombre de una categoría es único entre hermanas, también en la raíz
-- (en la raíz padreId es nulo y el índice normal no lo detecta).
CREATE UNIQUE INDEX "Categoria_nombre_raiz_key"
  ON "Categoria"("nombre") WHERE "padreId" IS NULL;

-- Una sola variante predeterminada por producto.
CREATE UNIQUE INDEX "ProductoVariante_predeterminada_key"
  ON "ProductoVariante"("productoId") WHERE "esPredeterminada";

-- Una sola imagen principal por producto.
CREATE UNIQUE INDEX "ProductoImagen_principal_key"
  ON "ProductoImagen"("productoId") WHERE "esPrincipal";

-- Un solo documento fiscal por cliente.
CREATE UNIQUE INDEX "ClienteDocumento_fiscal_key"
  ON "ClienteDocumento"("clienteId") WHERE "esFiscal";

-- Un solo contacto, una sola dirección y una sola cuenta principal.
CREATE UNIQUE INDEX "ClienteContacto_principal_key"
  ON "ClienteContacto"("clienteId") WHERE "esPrincipal";
CREATE UNIQUE INDEX "ClienteDireccion_principal_key"
  ON "ClienteDireccion"("clienteId") WHERE "esPrincipal";
CREATE UNIQUE INDEX "ProveedorContacto_principal_key"
  ON "ProveedorContacto"("proveedorId") WHERE "esPrincipal";
CREATE UNIQUE INDEX "ProveedorCuentaBancaria_principal_key"
  ON "ProveedorCuentaBancaria"("proveedorId") WHERE "esPrincipal";

-- Un solo proveedor principal por variante.
CREATE UNIQUE INDEX "ProveedorVariante_principal_key"
  ON "ProveedorVariante"("varianteId") WHERE "esPrincipal";

-- ---------------------------------------------------------------------
-- CHECK
-- ---------------------------------------------------------------------

-- Un servicio o un kit no lleva serie ni lote.
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_serie_lote_solo_bienes"
  CHECK ("tipo" = 'BIEN' OR NOT ("manejaSerie" OR "manejaLote"));

-- Un producto debe poder comprarse o venderse.
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_se_vende_o_se_compra"
  CHECK ("seVende" OR "seCompra");

ALTER TABLE "Producto" ADD CONSTRAINT "Producto_garantia_valida"
  CHECK ("garantiaDias" IS NULL OR "garantiaDias" >= 0);

ALTER TABLE "Producto" ADD CONSTRAINT "Producto_desactivado_coherente"
  CHECK (("activo" AND "desactivadoEn" IS NULL) OR (NOT "activo" AND "desactivadoEn" IS NOT NULL));

ALTER TABLE "ProductoVariante" ADD CONSTRAINT "ProductoVariante_medidas_validas"
  CHECK (
    ("pesoGramos" IS NULL OR "pesoGramos" > 0)
    AND ("largoCm" IS NULL OR "largoCm" > 0)
    AND ("anchoCm" IS NULL OR "anchoCm" > 0)
    AND ("altoCm" IS NULL OR "altoCm" > 0)
  );

ALTER TABLE "ProductoUnidad" ADD CONSTRAINT "ProductoUnidad_factor_positivo"
  CHECK ("factor" > 0);

ALTER TABLE "ProductoComponente" ADD CONSTRAINT "ProductoComponente_cantidad_positiva"
  CHECK ("cantidad" > 0);

ALTER TABLE "AtributoValor" ADD CONSTRAINT "AtributoValor_codigo_color_valido"
  CHECK ("codigoColor" IS NULL OR "codigoColor" ~ '^#[0-9A-Fa-f]{6}$');

-- Una categoría no es su propia madre (los ciclos más largos los revisa el caso de uso).
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_no_es_su_madre"
  CHECK ("padreId" IS NULL OR "padreId" <> "id");

ALTER TABLE "ClienteDireccion" ADD CONSTRAINT "ClienteDireccion_coordenadas_validas"
  CHECK (
    ("latitud" IS NULL OR "latitud" BETWEEN -90 AND 90)
    AND ("longitud" IS NULL OR "longitud" BETWEEN -180 AND 180)
    AND (("latitud" IS NULL) = ("longitud" IS NULL))
  );

-- Formato del documento: el DPI son 13 dígitos; el NIT, dígitos y un
-- verificador (dígito o K), sin guiones y en mayúsculas.
ALTER TABLE "ClienteDocumento" ADD CONSTRAINT "ClienteDocumento_formato_valido"
  CHECK (
    ("tipo" = 'CUI' AND "numero" ~ '^[0-9]{13}$')
    OR ("tipo" = 'NIT' AND "numero" ~ '^[0-9]{1,15}[0-9K]$')
    OR ("tipo" = 'EXT' AND "numero" ~ '^[A-Z0-9]{3,30}$')
  );

-- Cliente inactivo: con fecha de desactivación, y solo entonces.
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_desactivado_coherente"
  CHECK (("activo" AND "desactivadoEn" IS NULL) OR (NOT "activo" AND "desactivadoEn" IS NOT NULL));

-- Proveedor local: NIT obligatorio. Extranjero: país, sin NIT.
ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_local_o_extranjero"
  CHECK (
    ("esExtranjero" AND "nit" IS NULL AND "pais" IS NOT NULL)
    OR (NOT "esExtranjero" AND "nit" IS NOT NULL AND "pais" IS NULL AND "idTributarioExterno" IS NULL)
  );

ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_nit_valido"
  CHECK ("nit" IS NULL OR "nit" ~ '^[0-9]{1,15}[0-9K]$');

ALTER TABLE "Proveedor" ADD CONSTRAINT "Proveedor_desactivado_coherente"
  CHECK (("activo" AND "desactivadoEn" IS NULL) OR (NOT "activo" AND "desactivadoEn" IS NOT NULL));

import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';
import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

export type ProveedorFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  esExtranjero: boolean | null;
  afiliacionIvaCodigo: string | null;
  sortBy: OrdenProveedor;
  sortDir: DireccionOrden;
};

export type CatalogoSatLectura = { codigo: string; nombre: string };

export type ContactoPrincipalLectura = {
  nombre: string;
  telefono: string | null;
  correo: string | null;
};

export type ProveedorResumen = {
  id: number;
  nit: string | null;
  razonSocial: string;
  nombreComercial: string | null;
  esExtranjero: boolean;
  pais: string | null;
  idTributarioExterno: string | null;
  afiliacionIvaCodigo: string | null;
  afiliacionIva: CatalogoSatLectura | null;
  regimenIsrCodigo: string | null;
  regimenIsr: CatalogoSatLectura | null;
  contactoPrincipal: ContactoPrincipalLectura | null;
  correo: string | null;
  telefono: string | null;
  direccion: string | null;
  activo: boolean;
  desactivadoEn: Date | null;
  creadoPorId: number | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type ProveedorContactoLectura = {
  id: number;
  nombre: string;
  puesto: string | null;
  telefono: string | null;
  correo: string | null;
  esPrincipal: boolean;
};

export type ProveedorCuentaLectura = {
  id: number;
  banco: string;
  numero: string;
  tipo: TipoCuentaBancaria;
  moneda: MonedaCuenta;
  titular: string | null;
  esPrincipal: boolean;
  activa: boolean;
};

export type ProveedorVarianteLectura = {
  varianteId: number;
  productoId: number;
  sku: string;
  /** "Producto" o "Producto — variante". */
  nombre: string;
  codigoProveedor: string | null;
  esPrincipal: boolean;
};

export type ProveedorArchivoLectura = {
  id: number;
  archivoId: string;
  tipo: TipoAdjunto;
  descripcion: string | null;
  creadoEn: Date;
};

export type ProveedorDetalle = ProveedorResumen & {
  archivos: ProveedorArchivoLectura[];
  variantes: ProveedorVarianteLectura[];
  creadoPor: { id: number; nombre: string } | null;
  contactos: ProveedorContactoLectura[];
  cuentas: ProveedorCuentaLectura[];
};

/** Un proveedor en un select. */
export type ProveedorOpcion = {
  id: number;
  nombre: string;
  nombreComercial: string | null;
  nit: string | null;
  esExtranjero: boolean;
};

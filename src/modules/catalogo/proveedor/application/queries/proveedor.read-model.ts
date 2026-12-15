import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';
import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

export type ProveedorFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenProveedor;
  sortDir: DireccionOrden;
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
  regimenIsrCodigo: string | null;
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

export type ProveedorDetalle = ProveedorResumen & {
  contactos: ProveedorContactoLectura[];
  cuentas: ProveedorCuentaLectura[];
};

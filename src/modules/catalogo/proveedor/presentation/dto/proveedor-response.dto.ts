import { ArchivoVista } from '../../../archivo-vista';
import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';
export class CatalogoSatResponseDto {
  codigo!: string;
  nombre!: string;
}

export class ContactoPrincipalResponseDto {
  nombre!: string;
  telefono!: string | null;
  correo!: string | null;
}

export class ProveedorResponseDto {
  id!: number;
  nit!: string | null;
  razonSocial!: string;
  nombreComercial!: string | null;
  esExtranjero!: boolean;
  pais!: string | null;
  idTributarioExterno!: string | null;
  afiliacionIvaCodigo!: string | null;
  afiliacionIva!: CatalogoSatResponseDto | null;
  regimenIsrCodigo!: string | null;
  regimenIsr!: CatalogoSatResponseDto | null;
  contactoPrincipal!: ContactoPrincipalResponseDto | null;
  correo!: string | null;
  telefono!: string | null;
  direccion!: string | null;
  activo!: boolean;
  desactivadoEn!: string | null;
  creadoPorId!: number | null;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class ProveedorContactoResponseDto {
  id!: number;
  nombre!: string;
  puesto!: string | null;
  telefono!: string | null;
  correo!: string | null;
  esPrincipal!: boolean;
}

export class ProveedorCuentaResponseDto {
  id!: number;
  banco!: string;
  numero!: string;
  tipo!: TipoCuentaBancaria;
  moneda!: MonedaCuenta;
  titular!: string | null;
  esPrincipal!: boolean;
  activa!: boolean;
}

export class ProveedorVarianteResponseDto {
  varianteId!: number;
  productoId!: number;
  sku!: string;
  nombre!: string;
  codigoProveedor!: string | null;
  esPrincipal!: boolean;
}

export class ProveedorArchivoResponseDto {
  id!: number;
  archivoId!: string;
  tipo!: TipoAdjunto;
  descripcion!: string | null;
  creadoEn!: Date;
  archivo!: ArchivoVista | null;
}

export class ProveedorDetalleResponseDto extends ProveedorResponseDto {
  variantes!: ProveedorVarianteResponseDto[];
  archivos!: ProveedorArchivoResponseDto[];
  creadoPor!: { id: number; nombre: string } | null;
  contactos!: ProveedorContactoResponseDto[];
  cuentas!: ProveedorCuentaResponseDto[];
}

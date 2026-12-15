import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';
export class ProveedorResponseDto {
  id!: number;
  nit!: string | null;
  razonSocial!: string;
  nombreComercial!: string | null;
  esExtranjero!: boolean;
  pais!: string | null;
  idTributarioExterno!: string | null;
  afiliacionIvaCodigo!: string | null;
  regimenIsrCodigo!: string | null;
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

export class ProveedorDetalleResponseDto extends ProveedorResponseDto {
  contactos!: ProveedorContactoResponseDto[];
  cuentas!: ProveedorCuentaResponseDto[];
}

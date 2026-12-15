export class IdNombreResponseDto {
  id!: number;
  nombre!: string;
}

export class SucursalListadoResponseDto {
  id!: number;
  codigo!: string;
  nombre!: string;
  codigoEstablecimientoSat!: number;
  departamento!: string;
  municipio!: string;
  activa!: boolean;
  usuariosAsignados!: number;
}

export class SucursalResponseDto {
  id!: number;
  codigo!: string;
  nombre!: string;
  codigoEstablecimientoSat!: number;
  nombreComercial!: string | null;
  direccion!: string;
  departamento!: IdNombreResponseDto;
  municipio!: IdNombreResponseDto;
  codigoPostal!: string;
  telefono!: string | null;
  activa!: boolean;
  desactivadaEn!: string | null;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class DepartamentoResponseDto {
  id!: number;
  codigo!: string;
  nombre!: string;
  municipios!: IdNombreResponseDto[];
}

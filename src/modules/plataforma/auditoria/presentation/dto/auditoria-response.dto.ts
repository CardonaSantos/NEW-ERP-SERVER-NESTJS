export class AuditoriaCambioResponseDto {
  campo!: string;
  anterior!: string | null;
  nuevo!: string | null;
}

export class AuditoriaReferenciaResponseDto {
  id!: number;
  nombre!: string;
}

export class AuditoriaResponseDto {
  id!: string;
  accion!: string;
  entidad!: string;
  entidadId!: string;
  actor!: AuditoriaReferenciaResponseDto | null;
  sucursal!: AuditoriaReferenciaResponseDto | null;
  ip!: string | null;
  creadoEn!: string;
  cambios!: AuditoriaCambioResponseDto[];
}

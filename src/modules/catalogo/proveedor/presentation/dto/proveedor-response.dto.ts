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

export class AtributoResponseDto {
  id!: number;
  totalValores!: number;
  nombre!: string;
  orden!: number;
  activo!: boolean;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class AtributoValorResponseDto {
  id!: number;
  valor!: string;
  codigoColor!: string | null;
  orden!: number;
  activo!: boolean;
}

export class AtributoDetalleResponseDto extends AtributoResponseDto {
  valores!: AtributoValorResponseDto[];
}

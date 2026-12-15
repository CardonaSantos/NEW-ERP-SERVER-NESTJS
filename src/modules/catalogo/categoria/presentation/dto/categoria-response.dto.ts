export class CategoriaResponseDto {
  id!: number;
  padreId!: number | null;
  nombre!: string;
  slug!: string;
  descripcion!: string | null;
  orden!: number;
  activa!: boolean;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class CategoriaNodoResponseDto {
  id!: number;
  nombre!: string;
  slug!: string;
  orden!: number;
  activa!: boolean;
  hijas!: CategoriaNodoResponseDto[];
}

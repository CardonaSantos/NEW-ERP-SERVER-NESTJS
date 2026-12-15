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

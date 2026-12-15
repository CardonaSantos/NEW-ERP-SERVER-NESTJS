import { IsUUID, ValidateIf } from 'class-validator';

export class CambiarImagenCategoriaDto {
  /** Archivo subido con `POST /api/archivos` (contexto CATEGORIA_IMAGEN); null la quita. */
  @ValidateIf((_, valor) => valor !== null)
  @IsUUID()
  archivoId!: string | null;
}

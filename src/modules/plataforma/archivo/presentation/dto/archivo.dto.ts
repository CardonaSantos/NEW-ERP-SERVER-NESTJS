import { IsEnum, IsOptional } from 'class-validator';

import { ContextoArchivo } from '../../domain/enums/contexto-archivo.enum';

export class SubirArchivoDto {
  /** Para qué es: decide si es público y qué formatos admite. Por defecto GENERAL. */
  @IsOptional()
  @IsEnum(ContextoArchivo)
  contexto?: ContextoArchivo;
}

export class ArchivoResponseDto {
  id!: string;
  nombreOriginal!: string;
  mimeType!: string;
  tamanoBytes!: number;
  esImagen!: boolean;
  ancho!: number | null;
  alto!: number | null;
  publico!: boolean;
  url!: string;
  miniaturaUrl!: string | null;
  creadoEn!: string;
}

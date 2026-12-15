import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';

export class ClienteArchivoItemDto {
  /** Archivo ya subido con `POST /api/archivos` (contexto CLIENTE_ADJUNTO). */
  @IsUUID()
  archivoId!: string;

  @IsOptional()
  @IsEnum(TipoAdjunto)
  tipo?: TipoAdjunto;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string | null;
}

export class ReemplazarClienteArchivosDto {
  /** Todos los adjuntos, no solo los nuevos; los que falten se eliminan. */
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ClienteArchivoItemDto)
  items!: ClienteArchivoItemDto[];
}

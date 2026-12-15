import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Búsqueda de un select: devuelve pocos elementos, los primeros por nombre. */
export class OpcionesQueryDto {
  /** Texto a buscar. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string;
}

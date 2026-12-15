import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class ProveedorContactoItemDto {
  /** Id de la fila que ya existe; sin id se crea una nueva. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  /** Nombre de la persona. */
  @IsString()
  @MaxLength(120)
  nombre!: string;

  /** Puesto o cargo. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(80)
  puesto?: string | null;

  /** Teléfono. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  telefono?: string | null;

  /** Correo. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;

  /** Contacto principal. */
  @IsOptional()
  @IsBoolean()
  esPrincipal?: boolean;
}

export class ReemplazarContactosProveedorDto {
  /** Lista completa: lo que no venga se elimina. */
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProveedorContactoItemDto)
  items!: ProveedorContactoItemDto[];
}

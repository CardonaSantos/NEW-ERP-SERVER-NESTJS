import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class LoginDto {
  @Transform(recortar)
  @IsEmail()
  @MaxLength(254)
  correo!: string;

  @IsString()
  @Length(1, 128)
  contrasena!: string;

  /** WEB recibe el refresh en cookie; ANDROID en el cuerpo. El POS entra con PIN (pendiente). */
  @IsOptional()
  @IsIn([PlataformaSesion.WEB, PlataformaSesion.ANDROID])
  plataforma?: PlataformaSesion.WEB | PlataformaSesion.ANDROID;

  /** Identificador de la instalación de la app Android. */
  @IsOptional()
  @Transform(recortar)
  @IsString()
  @Length(1, 100)
  instalacionId?: string;
}

import { IsString, Length } from 'class-validator';

export class CambiarMiContrasenaDto {
  @IsString()
  @Length(1, 128)
  contrasenaActual!: string;

  /** Las reglas de longitud las aplica el dominio de usuario. */
  @IsString()
  @Length(1, 128)
  contrasenaNueva!: string;
}

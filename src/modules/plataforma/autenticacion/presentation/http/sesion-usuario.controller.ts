import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';

import { CerrarSesionesDeUsuarioUseCase } from '../../application/use-cases/cerrar-sesiones-de-usuario.use-case';

@ApiTags('usuarios')
@Controller('plataforma/usuarios')
export class SesionUsuarioController {
  constructor(
    private readonly cerrarSesiones: CerrarSesionesDeUsuarioUseCase,
  ) {}

  /** Cierra todas las sesiones del usuario (equipo perdido, salida de la empresa). */
  @Post(':usuarioId/cerrar-sesiones')
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  @HttpCode(HttpStatus.OK)
  async cerrar(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Actor() actor: ActorHttp,
  ): Promise<{ revocadas: number }> {
    return this.cerrarSesiones.execute({ actor: origenDe(actor), usuarioId });
  }
}

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';

import { ListarCatalogoPermisosUseCase } from '../../application/use-cases/listar-catalogo-permisos.use-case';
import { ModuloPermisosResponseDto } from '../dto/rol-response.dto';
import { RolPresenter } from '../presenters/rol.presenter';

@ApiTags('roles')
@Controller('plataforma/permisos')
export class PermisoController {
  constructor(private readonly listarCatalogo: ListarCatalogoPermisosUseCase) {}

  /** Permisos de los módulos activos, agrupados por módulo (matriz de roles). */
  @Get()
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async listar(): Promise<ModuloPermisosResponseDto[]> {
    return (await this.listarCatalogo.execute()).map(RolPresenter.modulo);
  }
}

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  presentarPaginado,
  RespuestaPaginada,
} from 'src/common/hexagonal/paginacion';

import { ListarAuditoriaUseCase } from '../../application/use-cases/listar-auditoria.use-case';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';
import { AuditoriaResponseDto } from '../dto/auditoria-response.dto';
import { ListarAuditoriaQueryDto } from '../dto/listar-auditoria-query.dto';
import { AuditoriaPresenter } from '../presenters/auditoria.presenter';

@ApiTags('auditoria')
@Controller('plataforma/auditoria')
export class AuditoriaController {
  constructor(private readonly listarAuditoria: ListarAuditoriaUseCase) {}

  /** Bitácora de seguridad paginada, la más reciente primero. */
  @Get()
  @Requiere(PERMISOS_PLATAFORMA.AUDITORIA_VER)
  async listar(
    @Query() query: ListarAuditoriaQueryDto,
  ): Promise<RespuestaPaginada<AuditoriaResponseDto>> {
    const resultado = await this.listarAuditoria.execute(query);
    return presentarPaginado(resultado, AuditoriaPresenter.item);
  }
}

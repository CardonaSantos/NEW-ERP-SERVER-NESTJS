import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';

import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ObtenerAtributoUseCase } from '../../application/use-cases/obtener-atributo.use-case';
import { ReemplazarValoresAtributoUseCase } from '../../application/use-cases/reemplazar-valores-atributo.use-case';
import { ReemplazarValoresAtributoDto } from '../dto/reemplazar-valores-atributo.dto';
import { AtributoDetalleResponseDto } from '../dto/atributo-response.dto';
import { AtributoPresenter } from '../presenters/atributo.presenter';

@ApiTags('atributos')
@Controller('catalogo/atributos')
export class AtributoValorController {
  constructor(
    private readonly reemplazar: ReemplazarValoresAtributoUseCase,
    private readonly obtenerAtributo: ObtenerAtributoUseCase,
  ) {}

  /** Reemplaza la lista de valores del atributo; un valor que ya usa una variante no se puede quitar, solo desactivar. */
  @Put(':atributoId/valores')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async reemplazarLista(
    @Param('atributoId', ParseIntPipe) atributoId: number,
    @Body() dto: ReemplazarValoresAtributoDto,
    @Actor() actor: ActorHttp,
  ): Promise<AtributoDetalleResponseDto> {
    await this.reemplazar.execute({
      atributoId,
      items: dto.items,
      actor: origenDe(actor),
    });
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }
}

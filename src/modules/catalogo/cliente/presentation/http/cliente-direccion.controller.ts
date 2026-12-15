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
import { ObtenerClienteUseCase } from '../../application/use-cases/obtener-cliente.use-case';
import { ReemplazarDireccionesClienteUseCase } from '../../application/use-cases/reemplazar-direcciones-cliente.use-case';
import { ReemplazarDireccionesClienteDto } from '../dto/reemplazar-direcciones-cliente.dto';
import { ClienteDetalleResponseDto } from '../dto/cliente-response.dto';
import { ClientePresenter } from '../presenters/cliente.presenter';

@ApiTags('clientes')
@Controller('catalogo/clientes')
export class ClienteDireccionController {
  constructor(
    private readonly reemplazar: ReemplazarDireccionesClienteUseCase,
    private readonly obtenerCliente: ObtenerClienteUseCase,
  ) {}

  /** Reemplaza la lista de direcciones del cliente. */
  @Put(':clienteId/direcciones')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async reemplazarLista(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() dto: ReemplazarDireccionesClienteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ClienteDetalleResponseDto> {
    await this.reemplazar.execute({
      clienteId,
      items: dto.items,
      actor: origenDe(actor),
    });
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }
}

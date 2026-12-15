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
import { ReemplazarContactosClienteUseCase } from '../../application/use-cases/reemplazar-contactos-cliente.use-case';
import { ReemplazarContactosClienteDto } from '../dto/reemplazar-contactos-cliente.dto';
import { ClienteDetalleResponseDto } from '../dto/cliente-response.dto';
import { ClientePresenter } from '../presenters/cliente.presenter';

@ApiTags('clientes')
@Controller('catalogo/clientes')
export class ClienteContactoController {
  constructor(
    private readonly reemplazar: ReemplazarContactosClienteUseCase,
    private readonly obtenerCliente: ObtenerClienteUseCase,
  ) {}

  /** Reemplaza la lista de contactos de el cliente. */
  @Put(':clienteId/contactos')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async reemplazarLista(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() dto: ReemplazarContactosClienteDto,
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

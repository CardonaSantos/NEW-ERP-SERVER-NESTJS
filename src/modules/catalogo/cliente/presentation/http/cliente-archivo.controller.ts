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
import { ReemplazarClienteArchivosUseCase } from '../../application/use-cases/reemplazar-archivos-cliente.use-case';
import { ClienteDetalleResponseDto } from '../dto/cliente-response.dto';
import { ReemplazarClienteArchivosDto } from '../dto/reemplazar-archivos-cliente.dto';
import { ClientePresenter } from '../presenters/cliente.presenter';

@ApiTags('clientes')
@Controller('catalogo/clientes')
export class ClienteArchivoController {
  constructor(
    private readonly reemplazar: ReemplazarClienteArchivosUseCase,
    private readonly obtenerCliente: ObtenerClienteUseCase,
  ) {}

  /** Reemplaza los adjuntos (DPI, contrato, constancia…). */
  @Put(':clienteId/archivos')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async reemplazarLista(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() dto: ReemplazarClienteArchivosDto,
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

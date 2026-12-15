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
import { ReemplazarDocumentosClienteUseCase } from '../../application/use-cases/reemplazar-documentos-cliente.use-case';
import { ReemplazarDocumentosClienteDto } from '../dto/reemplazar-documentos-cliente.dto';
import { ClienteDetalleResponseDto } from '../dto/cliente-response.dto';
import { ClientePresenter } from '../presenters/cliente.presenter';

@ApiTags('clientes')
@Controller('catalogo/clientes')
export class ClienteDocumentoController {
  constructor(
    private readonly reemplazar: ReemplazarDocumentosClienteUseCase,
    private readonly obtenerCliente: ObtenerClienteUseCase,
  ) {}

  /** Reemplaza la lista de documentos del cliente (NIT, DPI, extranjero). */
  @Put(':clienteId/documentos')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async reemplazarLista(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() dto: ReemplazarDocumentosClienteDto,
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

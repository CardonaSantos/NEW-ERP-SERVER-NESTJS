import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';
import {
  presentarPaginado,
  RespuestaPaginada,
} from 'src/common/hexagonal/paginacion';

import { OpcionesQueryDto } from '../../../opciones-query.dto';
import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ActualizarClienteUseCase } from '../../application/use-cases/actualizar-cliente.use-case';
import { CambiarEstadoClienteUseCase } from '../../application/use-cases/cambiar-estado-cliente.use-case';
import { CrearClienteUseCase } from '../../application/use-cases/crear-cliente.use-case';
import { ListarClienteUseCase } from '../../application/use-cases/listar-clientes.use-case';
import { ListarOpcionesClienteUseCase } from '../../application/use-cases/listar-opciones-cliente.use-case';
import { ObtenerClienteUseCase } from '../../application/use-cases/obtener-cliente.use-case';
import { ActualizarClienteDto } from '../dto/actualizar-cliente.dto';
import { CrearClienteDto } from '../dto/crear-cliente.dto';
import { ListarClienteQueryDto } from '../dto/listar-clientes-query.dto';
import {
  ClienteDetalleResponseDto,
  ClienteResponseDto,
} from '../dto/cliente-response.dto';
import { ClientePresenter } from '../presenters/cliente.presenter';

@ApiTags('clientes')
@Controller('catalogo/clientes')
export class ClienteController {
  constructor(
    private readonly listarCliente: ListarClienteUseCase,
    private readonly obtenerCliente: ObtenerClienteUseCase,
    private readonly crearCliente: CrearClienteUseCase,
    private readonly actualizarCliente: ActualizarClienteUseCase,
    private readonly cambiarEstado: CambiarEstadoClienteUseCase,
    private readonly opciones: ListarOpcionesClienteUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  async listar(
    @Query() query: ListarClienteQueryDto,
  ): Promise<RespuestaPaginada<ClienteResponseDto>> {
    return presentarPaginado(
      await this.listarCliente.execute(query),
      ClientePresenter.resumen,
    );
  }

  /** Clientes activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':clienteId')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  async obtener(
    @Param('clienteId', ParseIntPipe) clienteId: number,
  ): Promise<ClienteDetalleResponseDto> {
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async crear(
    @Body() dto: CrearClienteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ClienteDetalleResponseDto> {
    const { clienteId } = await this.crearCliente.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }

  @Patch(':clienteId')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async actualizar(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() dto: ActualizarClienteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ClienteDetalleResponseDto> {
    await this.actualizarCliente.execute({
      ...dto,
      clienteId,
      actor: origenDe(actor),
    });
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }

  @Post(':clienteId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async activar(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ClienteDetalleResponseDto> {
    await this.cambiarEstado.execute({
      clienteId,
      activo: true,
      actor: origenDe(actor),
    });
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }

  @Post(':clienteId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async desactivar(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ClienteDetalleResponseDto> {
    await this.cambiarEstado.execute({
      clienteId,
      activo: false,
      actor: origenDe(actor),
    });
    return ClientePresenter.detalle(
      await this.obtenerCliente.execute({ clienteId }),
    );
  }
}

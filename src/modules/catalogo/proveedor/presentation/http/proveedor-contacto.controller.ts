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
import { ObtenerProveedorUseCase } from '../../application/use-cases/obtener-proveedor.use-case';
import { ReemplazarContactosProveedorUseCase } from '../../application/use-cases/reemplazar-contactos-proveedor.use-case';
import { ReemplazarContactosProveedorDto } from '../dto/reemplazar-contactos-proveedor.dto';
import { ProveedorDetalleResponseDto } from '../dto/proveedor-response.dto';
import { ProveedorPresenter } from '../presenters/proveedor.presenter';

@ApiTags('proveedores')
@Controller('catalogo/proveedores')
export class ProveedorContactoController {
  constructor(
    private readonly reemplazar: ReemplazarContactosProveedorUseCase,
    private readonly obtenerProveedor: ObtenerProveedorUseCase,
  ) {}

  /** Reemplaza la lista de contactos de el proveedor. */
  @Put(':proveedorId/contactos')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async reemplazarLista(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Body() dto: ReemplazarContactosProveedorDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    await this.reemplazar.execute({
      proveedorId,
      items: dto.items,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }
}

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
import { ReemplazarCuentasProveedorUseCase } from '../../application/use-cases/reemplazar-cuentas-proveedor.use-case';
import { ReemplazarCuentasProveedorDto } from '../dto/reemplazar-cuentas-proveedor.dto';
import { ProveedorDetalleResponseDto } from '../dto/proveedor-response.dto';
import { ProveedorPresenter } from '../presenters/proveedor.presenter';

@ApiTags('proveedores')
@Controller('catalogo/proveedores')
export class ProveedorCuentaController {
  constructor(
    private readonly reemplazar: ReemplazarCuentasProveedorUseCase,
    private readonly obtenerProveedor: ObtenerProveedorUseCase,
  ) {}

  /** Reemplaza la lista de cuentas bancarias del proveedor. */
  @Put(':proveedorId/cuentas')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async reemplazarLista(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Body() dto: ReemplazarCuentasProveedorDto,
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

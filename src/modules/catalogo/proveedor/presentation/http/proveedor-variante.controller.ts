import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';

import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ObtenerProveedorUseCase } from '../../application/use-cases/obtener-proveedor.use-case';
import { ReemplazarVariantesProveedorUseCase } from '../../application/use-cases/reemplazar-variantes-proveedor.use-case';
import { ProveedorDetalleResponseDto } from '../dto/proveedor-response.dto';
import { ReemplazarVariantesProveedorDto } from '../dto/reemplazar-variantes-proveedor.dto';
import { ProveedorPresenter } from '../presenters/proveedor.presenter';

@ApiTags('proveedores')
@Controller('catalogo/proveedores/:proveedorId/variantes')
export class ProveedorVarianteController {
  constructor(
    private readonly obtenerProveedor: ObtenerProveedorUseCase,
    private readonly reemplazar: ReemplazarVariantesProveedorUseCase,
  ) {}

  /** Reemplaza las variantes que surte el proveedor. */
  @Put()
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async reemplazarVariantes(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Body() dto: ReemplazarVariantesProveedorDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    await this.reemplazar.execute({
      ...dto,
      proveedorId,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }
}

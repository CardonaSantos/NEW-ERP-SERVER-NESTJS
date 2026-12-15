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
import { ReemplazarProveedorArchivosUseCase } from '../../application/use-cases/reemplazar-archivos-proveedor.use-case';
import { ProveedorDetalleResponseDto } from '../dto/proveedor-response.dto';
import { ReemplazarProveedorArchivosDto } from '../dto/reemplazar-archivos-proveedor.dto';
import { ProveedorPresenter } from '../presenters/proveedor.presenter';

@ApiTags('proveedores')
@Controller('catalogo/proveedores')
export class ProveedorArchivoController {
  constructor(
    private readonly reemplazar: ReemplazarProveedorArchivosUseCase,
    private readonly obtenerProveedor: ObtenerProveedorUseCase,
  ) {}

  /** Reemplaza los adjuntos (DPI, contrato, constancia…). */
  @Put(':proveedorId/archivos')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async reemplazarLista(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Body() dto: ReemplazarProveedorArchivosDto,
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

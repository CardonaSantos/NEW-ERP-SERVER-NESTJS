import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import { Actor, ActorHttp } from 'src/common/autorizacion/actor.decorator';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';

import { ActualizarEmpresaUseCase } from '../../application/use-cases/actualizar-empresa.use-case';
import { ListarCatalogosFiscalesUseCase } from '../../application/use-cases/listar-catalogos-fiscales.use-case';
import { ObtenerEmpresaUseCase } from '../../application/use-cases/obtener-empresa.use-case';
import { ActualizarEmpresaDto } from '../dto/actualizar-empresa.dto';
import {
  CatalogosFiscalesResponseDto,
  EmpresaResponseDto,
} from '../dto/empresa-response.dto';
import { EmpresaPresenter } from '../presenters/empresa.presenter';

@ApiTags('empresa')
@Controller('plataforma/empresa')
export class EmpresaController {
  constructor(
    private readonly obtenerEmpresa: ObtenerEmpresaUseCase,
    private readonly actualizarEmpresa: ActualizarEmpresaUseCase,
    private readonly listarCatalogos: ListarCatalogosFiscalesUseCase,
  ) {}

  /** Datos fiscales y licencia (solo lectura) de la empresa. */
  @Get()
  @Requiere(PERMISOS_PLATAFORMA.EMPRESA_VER)
  async obtener(): Promise<EmpresaResponseDto> {
    return EmpresaPresenter.detalle(await this.obtenerEmpresa.execute());
  }

  /** Edita los datos fiscales. La licencia y los límites no se tocan aquí. */
  @Patch()
  @Requiere(PERMISOS_PLATAFORMA.EMPRESA_EDITAR)
  async actualizar(
    @Body() dto: ActualizarEmpresaDto,
    @Actor() actor: ActorHttp,
  ): Promise<EmpresaResponseDto> {
    await this.actualizarEmpresa.execute({
      ...dto,
      actor: {
        usuarioId: actor.usuarioId,
        ip: actor.ip,
        userAgent: actor.userAgent,
      },
    });
    return EmpresaPresenter.detalle(await this.obtenerEmpresa.execute());
  }

  /** Afiliaciones de IVA, regímenes de ISR y certificadores activos. */
  @Get('catalogos-fiscales')
  @Requiere(PERMISOS_PLATAFORMA.EMPRESA_VER)
  async catalogos(): Promise<CatalogosFiscalesResponseDto> {
    return EmpresaPresenter.catalogos(await this.listarCatalogos.execute());
  }
}

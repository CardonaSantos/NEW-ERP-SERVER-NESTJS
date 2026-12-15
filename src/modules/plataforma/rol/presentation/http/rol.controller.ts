import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';

import { ActualizarRolUseCase } from '../../application/use-cases/actualizar-rol.use-case';
import { CambiarPermisosRolUseCase } from '../../application/use-cases/cambiar-permisos-rol.use-case';
import { CrearRolUseCase } from '../../application/use-cases/crear-rol.use-case';
import { EliminarRolUseCase } from '../../application/use-cases/eliminar-rol.use-case';
import { ListarRolesUseCase } from '../../application/use-cases/listar-roles.use-case';
import { ObtenerRolUseCase } from '../../application/use-cases/obtener-rol.use-case';
import { ActualizarRolDto } from '../dto/actualizar-rol.dto';
import { CambiarPermisosRolDto } from '../dto/cambiar-permisos-rol.dto';
import { CrearRolDto } from '../dto/crear-rol.dto';
import { RolListadoResponseDto, RolResponseDto } from '../dto/rol-response.dto';
import { RolPresenter } from '../presenters/rol.presenter';

@ApiTags('roles')
@Controller('plataforma/roles')
export class RolController {
  constructor(
    private readonly listarRoles: ListarRolesUseCase,
    private readonly obtenerRol: ObtenerRolUseCase,
    private readonly crearRol: CrearRolUseCase,
    private readonly actualizarRol: ActualizarRolUseCase,
    private readonly cambiarPermisos: CambiarPermisosRolUseCase,
    private readonly eliminarRol: EliminarRolUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async listar(): Promise<RolListadoResponseDto[]> {
    return (await this.listarRoles.execute()).map(RolPresenter.item);
  }

  @Get(':rolId')
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async obtener(
    @Param('rolId', ParseIntPipe) rolId: number,
  ): Promise<RolResponseDto> {
    return RolPresenter.detalle(await this.obtenerRol.execute({ rolId }));
  }

  @Post()
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async crear(
    @Body() dto: CrearRolDto,
    @Actor() actor: ActorHttp,
  ): Promise<RolResponseDto> {
    const { rolId } = await this.crearRol.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return RolPresenter.detalle(await this.obtenerRol.execute({ rolId }));
  }

  @Patch(':rolId')
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async actualizar(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Body() dto: ActualizarRolDto,
    @Actor() actor: ActorHttp,
  ): Promise<RolResponseDto> {
    await this.actualizarRol.execute({ ...dto, rolId, actor: origenDe(actor) });
    return RolPresenter.detalle(await this.obtenerRol.execute({ rolId }));
  }

  /** Reemplaza la matriz de permisos del rol. */
  @Put(':rolId/permisos')
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async reemplazarPermisos(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Body() dto: CambiarPermisosRolDto,
    @Actor() actor: ActorHttp,
  ): Promise<RolResponseDto> {
    await this.cambiarPermisos.execute({
      rolId,
      permisos: dto.permisos,
      actor: origenDe(actor),
    });
    return RolPresenter.detalle(await this.obtenerRol.execute({ rolId }));
  }

  @Delete(':rolId')
  @Requiere(PERMISOS_PLATAFORMA.ROL_GESTIONAR)
  async eliminar(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Actor() actor: ActorHttp,
  ): Promise<{ rolId: number; eliminado: true }> {
    const r = await this.eliminarRol.execute({ rolId, actor: origenDe(actor) });
    return { rolId: r.rolId, eliminado: r.eliminado };
  }
}

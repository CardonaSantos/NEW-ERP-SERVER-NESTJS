import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SoloAutenticado } from 'src/common/autorizacion/acceso.decorators';

import { ListarGeografiaUseCase } from '../../application/use-cases/listar-geografia.use-case';
import { DepartamentoResponseDto } from '../dto/sucursal-response.dto';
import { SucursalPresenter } from '../presenters/sucursal.presenter';

@ApiTags('geografia')
@Controller('plataforma/geografia')
export class GeografiaController {
  constructor(private readonly listarGeografia: ListarGeografiaUseCase) {}

  /** Departamentos con sus municipios, para los selectores de dirección. */
  @Get()
  @SoloAutenticado()
  async listar(): Promise<DepartamentoResponseDto[]> {
    return (await this.listarGeografia.execute()).map(
      SucursalPresenter.departamento,
    );
  }
}

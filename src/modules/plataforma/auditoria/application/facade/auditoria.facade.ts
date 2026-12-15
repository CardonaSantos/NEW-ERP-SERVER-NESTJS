import { Injectable } from '@nestjs/common';

import {
  AuditoriaFacadePort,
  RegistrarAuditoriaInput,
} from '../../public/auditoria.facade.port';
import { RegistrarAuditoriaUseCase } from '../use-cases/registrar-auditoria.use-case';

@Injectable()
export class AuditoriaFacade implements AuditoriaFacadePort {
  constructor(private readonly registrarAuditoria: RegistrarAuditoriaUseCase) {}

  registrar(input: RegistrarAuditoriaInput): Promise<void> {
    return this.registrarAuditoria.execute(input);
  }
}

import {
  TipoDocumentoCliente as TipoDocumentoClientePrisma,
  Prisma,
} from '@prisma/client';

import { ClienteDocumentoEntity } from '../../domain/entities/cliente-documento.entity';

export class ClienteDocumentoPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: ClienteDocumentoEntity,
  ): Omit<Prisma.ClienteDocumentoUncheckedCreateInput, 'clienteId'> {
    const p = entity.toPrimitives();
    return {
      tipo: p.tipo as TipoDocumentoClientePrisma,
      numero: p.numero,
      esFiscal: p.esFiscal,
    };
  }
}

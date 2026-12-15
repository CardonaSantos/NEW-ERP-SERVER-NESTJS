import {
  enumValido,
  idOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';
import { ClienteDocumentoInvalidoError } from '../errors/cliente-documento.errors';
import {
  ClienteDocumentoInput,
  ClienteDocumentoProps,
} from '../props/cliente-documento.props';
import { normalizarNumeroDocumento } from '../policies/numero-documento.policy';

const error = (mensaje: string) => new ClienteDocumentoInvalidoError(mensaje);

/** NIT, DPI (CUI) o documento extranjero de un cliente; uno es el fiscal. */
export class ClienteDocumentoEntity {
  private constructor(private readonly props: ClienteDocumentoProps) {}

  static create(input: ClienteDocumentoInput): ClienteDocumentoEntity {
    const props: ClienteDocumentoProps = {
      id: idOpcional(input.id, 'El identificador', error),
      tipo: enumValido(
        input.tipo,
        TipoDocumentoCliente,
        'El tipo de documento',
        error,
      ),
      numero: textoRequerido(input.numero, 'El número', 30, error),
      esFiscal: input.esFiscal ?? false,
    };
    props.numero = normalizarNumeroDocumento(props.tipo, props.numero, error);
    return new ClienteDocumentoEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): ClienteDocumentoProps {
    return { ...this.props };
  }
}

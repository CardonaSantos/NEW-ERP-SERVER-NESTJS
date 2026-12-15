import {
  decimalOpcional,
  idOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { ClienteDireccionInvalidoError } from '../errors/cliente-direccion.errors';
import {
  ClienteDireccionInput,
  ClienteDireccionProps,
} from '../props/cliente-direccion.props';

const error = (mensaje: string) => new ClienteDireccionInvalidoError(mensaje);

/** Dirección de un cliente; la principal va al DTE. */
export class ClienteDireccionEntity {
  private constructor(private readonly props: ClienteDireccionProps) {}

  static create(input: ClienteDireccionInput): ClienteDireccionEntity {
    const props: ClienteDireccionProps = {
      id: idOpcional(input.id, 'El identificador', error),
      alias: textoOpcional(input.alias, 'El alias', 60, error),
      direccion: textoRequerido(input.direccion, 'La dirección', 300, error),
      departamentoId: idOpcional(
        input.departamentoId,
        'El departamento',
        error,
      ),
      municipioId: idOpcional(input.municipioId, 'El municipio', error),
      referencia: textoOpcional(input.referencia, 'La referencia', 300, error),
      latitud: decimalOpcional(input.latitud, 'La latitud', -90, 90, error),
      longitud: decimalOpcional(
        input.longitud,
        'La longitud',
        -180,
        180,
        error,
      ),
      esPrincipal: input.esPrincipal ?? false,
    };
    if ((props.latitud === null) !== (props.longitud === null)) {
      throw error('La latitud y la longitud van juntas.');
    }
    return new ClienteDireccionEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): ClienteDireccionProps {
    return { ...this.props };
  }
}

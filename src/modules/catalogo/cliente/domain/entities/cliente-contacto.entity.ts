import {
  correoOpcional,
  idOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { ClienteContactoInvalidoError } from '../errors/cliente-contacto.errors';
import {
  ClienteContactoInput,
  ClienteContactoProps,
} from '../props/cliente-contacto.props';

const error = (mensaje: string) => new ClienteContactoInvalidoError(mensaje);

/** Persona de contacto de el cliente. */
export class ClienteContactoEntity {
  private constructor(private readonly props: ClienteContactoProps) {}

  static create(input: ClienteContactoInput): ClienteContactoEntity {
    const props: ClienteContactoProps = {
      id: idOpcional(input.id, 'El identificador', error),
      nombre: textoRequerido(input.nombre, 'El nombre', 120, error),
      puesto: textoOpcional(input.puesto, 'El puesto', 80, error),
      telefono: textoOpcional(input.telefono, 'El teléfono', 30, error),
      correo: correoOpcional(input.correo, 'El correo', error),
      esPrincipal: input.esPrincipal ?? false,
    };
    return new ClienteContactoEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): ClienteContactoProps {
    return { ...this.props };
  }
}

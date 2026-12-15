import {
  correoOpcional,
  idOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { ProveedorContactoInvalidoError } from '../errors/proveedor-contacto.errors';
import {
  ProveedorContactoInput,
  ProveedorContactoProps,
} from '../props/proveedor-contacto.props';

const error = (mensaje: string) => new ProveedorContactoInvalidoError(mensaje);

/** Persona de contacto de el proveedor. */
export class ProveedorContactoEntity {
  private constructor(private readonly props: ProveedorContactoProps) {}

  static create(input: ProveedorContactoInput): ProveedorContactoEntity {
    const props: ProveedorContactoProps = {
      id: idOpcional(input.id, 'El identificador', error),
      nombre: textoRequerido(input.nombre, 'El nombre', 120, error),
      puesto: textoOpcional(input.puesto, 'El puesto', 80, error),
      telefono: textoOpcional(input.telefono, 'El teléfono', 30, error),
      correo: correoOpcional(input.correo, 'El correo', error),
      esPrincipal: input.esPrincipal ?? false,
    };
    return new ProveedorContactoEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): ProveedorContactoProps {
    return { ...this.props };
  }
}

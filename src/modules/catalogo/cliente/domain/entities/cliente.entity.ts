import {
  correoOpcional,
  enumValido,
  idOpcional,
  textoLargoOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { TipoPersona } from '../enums/tipo-persona.enum';
import { ClienteInvalidoError } from '../errors/cliente.errors';
import {
  ActualizarClienteProps,
  CrearClienteProps,
  ClienteProps,
} from '../props/cliente.props';

const error = (mensaje: string) => new ClienteInvalidoError(mensaje);

export class ClienteEntity {
  private constructor(private props: ClienteProps) {}

  static create(input: CrearClienteProps, ahora: Date): ClienteEntity {
    return new ClienteEntity({
      id: null,
      tipoPersona: enumValido(
        input.tipoPersona ?? TipoPersona.INDIVIDUAL,
        TipoPersona,
        'El tipo de persona',
        error,
      ),
      nombre: textoRequerido(input.nombre, 'El nombre', 200, error),
      nombreComercial: textoOpcional(
        input.nombreComercial,
        'El nombre comercial',
        200,
        error,
      ),
      correo: correoOpcional(input.correo, 'El correo', error),
      telefono: textoOpcional(input.telefono, 'El teléfono', 30, error),
      grupoClienteId: idOpcional(input.grupoClienteId, 'El grupo', error),
      esAgenteRetenedor: input.esAgenteRetenedor ?? false,
      notas: textoLargoOpcional(input.notas, 'Las notas', 1000, error),
      activo: true,
      desactivadoEn: null,
      creadoPorId: input.creadoPorId ?? null,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: ClienteProps): ClienteEntity {
    if (props.id === null) {
      throw new ClienteInvalidoError('El cliente no tiene identificador.');
    }
    return new ClienteEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarClienteProps, fecha: Date): string[] {
    const s: ClienteProps = { ...this.props };

    if (cambios.tipoPersona !== undefined) {
      s.tipoPersona = enumValido(
        cambios.tipoPersona,
        TipoPersona,
        'El tipo de persona',
        error,
      );
    }
    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 200, error);
    }
    if (cambios.nombreComercial !== undefined) {
      s.nombreComercial = textoOpcional(
        cambios.nombreComercial,
        'El nombre comercial',
        200,
        error,
      );
    }
    if (cambios.correo !== undefined) {
      s.correo = correoOpcional(cambios.correo, 'El correo', error);
    }
    if (cambios.telefono !== undefined) {
      s.telefono = textoOpcional(cambios.telefono, 'El teléfono', 30, error);
    }
    if (cambios.grupoClienteId !== undefined) {
      s.grupoClienteId = idOpcional(cambios.grupoClienteId, 'El grupo', error);
    }
    if (cambios.esAgenteRetenedor !== undefined) {
      s.esAgenteRetenedor = cambios.esAgenteRetenedor;
    }
    if (cambios.notas !== undefined) {
      s.notas = textoLargoOpcional(cambios.notas, 'Las notas', 1000, error);
    }

    const cambiados = (
      [
        'tipoPersona',
        'nombre',
        'nombreComercial',
        'correo',
        'telefono',
        'grupoClienteId',
        'esAgenteRetenedor',
        'notas',
      ] as const
    ).filter((campo) => s[campo] !== this.props[campo]);

    if (cambiados.length > 0) {
      this.props = { ...s, actualizadoEn: new Date(fecha) };
    }
    return cambiados;
  }

  /** @returns false si ya estaba activo. */
  activar(fecha: Date): boolean {
    if (this.props.activo) return false;
    this.props = {
      ...this.props,
      activo: true,
      desactivadoEn: null,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /** @returns false si ya estaba inactivo. */
  desactivar(fecha: Date): boolean {
    if (!this.props.activo) return false;
    this.props = {
      ...this.props,
      activo: false,
      desactivadoEn: new Date(fecha),
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  get id(): number | null {
    return this.props.id;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): ClienteProps {
    return {
      ...this.props,
      desactivadoEn: this.props.desactivadoEn
        ? new Date(this.props.desactivadoEn)
        : null,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}

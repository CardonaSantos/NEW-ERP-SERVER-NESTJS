import {
  correoOpcional,
  nitOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { ProveedorInvalidoError } from '../errors/proveedor.errors';
import {
  ActualizarProveedorProps,
  CrearProveedorProps,
  ProveedorProps,
} from '../props/proveedor.props';

const error = (mensaje: string) => new ProveedorInvalidoError(mensaje);

export class ProveedorEntity {
  private constructor(private props: ProveedorProps) {}

  static create(input: CrearProveedorProps, ahora: Date): ProveedorEntity {
    return new ProveedorEntity({
      id: null,
      nit: nitOpcional(input.nit, 'El NIT', error),
      razonSocial: textoRequerido(
        input.razonSocial,
        'La razón social',
        200,
        error,
      ),
      nombreComercial: textoOpcional(
        input.nombreComercial,
        'El nombre comercial',
        200,
        error,
      ),
      esExtranjero: input.esExtranjero ?? false,
      pais: textoOpcional(input.pais, 'El país', 80, error),
      idTributarioExterno: textoOpcional(
        input.idTributarioExterno,
        'La identificación tributaria externa',
        40,
        error,
      ),
      afiliacionIvaCodigo: textoOpcional(
        input.afiliacionIvaCodigo,
        'La afiliación al IVA',
        10,
        error,
      ),
      regimenIsrCodigo: textoOpcional(
        input.regimenIsrCodigo,
        'El régimen de ISR',
        40,
        error,
      ),
      correo: correoOpcional(input.correo, 'El correo', error),
      telefono: textoOpcional(input.telefono, 'El teléfono', 30, error),
      direccion: textoOpcional(input.direccion, 'La dirección', 300, error),
      activo: true,
      desactivadoEn: null,
      creadoPorId: input.creadoPorId ?? null,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: ProveedorProps): ProveedorEntity {
    if (props.id === null) {
      throw new ProveedorInvalidoError('El proveedor no tiene identificador.');
    }
    return new ProveedorEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarProveedorProps, fecha: Date): string[] {
    const s: ProveedorProps = { ...this.props };

    if (cambios.nit !== undefined) {
      s.nit = nitOpcional(cambios.nit, 'El NIT', error);
    }
    if (cambios.razonSocial !== undefined) {
      s.razonSocial = textoRequerido(
        cambios.razonSocial,
        'La razón social',
        200,
        error,
      );
    }
    if (cambios.nombreComercial !== undefined) {
      s.nombreComercial = textoOpcional(
        cambios.nombreComercial,
        'El nombre comercial',
        200,
        error,
      );
    }
    if (cambios.esExtranjero !== undefined) {
      s.esExtranjero = cambios.esExtranjero;
    }
    if (cambios.pais !== undefined) {
      s.pais = textoOpcional(cambios.pais, 'El país', 80, error);
    }
    if (cambios.idTributarioExterno !== undefined) {
      s.idTributarioExterno = textoOpcional(
        cambios.idTributarioExterno,
        'La identificación tributaria externa',
        40,
        error,
      );
    }
    if (cambios.afiliacionIvaCodigo !== undefined) {
      s.afiliacionIvaCodigo = textoOpcional(
        cambios.afiliacionIvaCodigo,
        'La afiliación al IVA',
        10,
        error,
      );
    }
    if (cambios.regimenIsrCodigo !== undefined) {
      s.regimenIsrCodigo = textoOpcional(
        cambios.regimenIsrCodigo,
        'El régimen de ISR',
        40,
        error,
      );
    }
    if (cambios.correo !== undefined) {
      s.correo = correoOpcional(cambios.correo, 'El correo', error);
    }
    if (cambios.telefono !== undefined) {
      s.telefono = textoOpcional(cambios.telefono, 'El teléfono', 30, error);
    }
    if (cambios.direccion !== undefined) {
      s.direccion = textoOpcional(
        cambios.direccion,
        'La dirección',
        300,
        error,
      );
    }

    const cambiados = (
      [
        'nit',
        'razonSocial',
        'nombreComercial',
        'esExtranjero',
        'pais',
        'idTributarioExterno',
        'afiliacionIvaCodigo',
        'regimenIsrCodigo',
        'correo',
        'telefono',
        'direccion',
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

  toPrimitives(): ProveedorProps {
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

import { textoRequerido } from 'src/common/hexagonal/texto';

import { MarcaInvalidaError } from '../errors/marca.errors';
import {
  ActualizarMarcaProps,
  CrearMarcaProps,
  MarcaProps,
} from '../props/marca.props';

const error = (mensaje: string) => new MarcaInvalidaError(mensaje);

export class MarcaEntity {
  private constructor(private props: MarcaProps) {}

  static create(input: CrearMarcaProps, ahora: Date): MarcaEntity {
    return new MarcaEntity({
      id: null,
      nombre: textoRequerido(input.nombre, 'El nombre', 80, error),
      activa: true,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: MarcaProps): MarcaEntity {
    if (props.id === null) {
      throw new MarcaInvalidaError('La marca no tiene identificador.');
    }
    return new MarcaEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarMarcaProps, fecha: Date): string[] {
    const s: MarcaProps = { ...this.props };

    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 80, error);
    }

    const cambiados = (['nombre'] as const).filter(
      (campo) => s[campo] !== this.props[campo],
    );

    if (cambiados.length > 0) {
      this.props = { ...s, actualizadoEn: new Date(fecha) };
    }
    return cambiados;
  }

  /** @returns false si ya estaba activa. */
  activar(fecha: Date): boolean {
    if (this.props.activa) return false;
    this.props = {
      ...this.props,
      activa: true,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /** @returns false si ya estaba inactiva. */
  desactivar(fecha: Date): boolean {
    if (!this.props.activa) return false;
    this.props = {
      ...this.props,
      activa: false,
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

  toPrimitives(): MarcaProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}

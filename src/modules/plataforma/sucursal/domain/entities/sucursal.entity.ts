import { SucursalInvalidaError } from '../errors/sucursal.errors';
import {
  ActualizarSucursalProps,
  CrearSucursalProps,
  SucursalProps,
} from '../props/sucursal.props';

const CODIGO = /^[A-Z0-9][A-Z0-9-]{0,19}$/;
const CODIGO_POSTAL = /^\d{5}$/;
const CODIGO_POSTAL_POR_DEFECTO = '01001';

const espacios = (v: string) => v.trim().replace(/\s+/g, ' ');

function requerido(valor: string, campo: string, max: number): string {
  const limpio = espacios(valor);
  if (!limpio) throw new SucursalInvalidaError(`${campo} es obligatorio.`);
  if (limpio.length > max) {
    throw new SucursalInvalidaError(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio;
}

function opcional(
  valor: string | null | undefined,
  max: number,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = espacios(valor);
  if (limpio.length > max) {
    throw new SucursalInvalidaError(`Un dato admite hasta ${max} caracteres.`);
  }
  return limpio || null;
}

function codigo(valor: string): string {
  const limpio = valor.trim().toUpperCase();
  if (!CODIGO.test(limpio)) {
    throw new SucursalInvalidaError(
      'El código admite letras, números y guiones (hasta 20).',
    );
  }
  return limpio;
}

function establecimiento(valor: number): number {
  if (!Number.isInteger(valor) || valor < 1) {
    throw new SucursalInvalidaError(
      'El código de establecimiento SAT debe ser un entero positivo.',
    );
  }
  return valor;
}

function codigoPostal(valor: string | null | undefined): string {
  const limpio = valor?.trim() || CODIGO_POSTAL_POR_DEFECTO;
  if (!CODIGO_POSTAL.test(limpio)) {
    throw new SucursalInvalidaError('El código postal debe tener 5 dígitos.');
  }
  return limpio;
}

/** Sucursal = establecimiento ante la SAT. */
export class SucursalEntity {
  private constructor(private props: SucursalProps) {}

  /** Nace activa. */
  static create(input: CrearSucursalProps, ahora: Date): SucursalEntity {
    return new SucursalEntity({
      id: null,
      codigo: codigo(input.codigo),
      nombre: requerido(input.nombre, 'El nombre', 120),
      codigoEstablecimientoSat: establecimiento(input.codigoEstablecimientoSat),
      nombreComercial: opcional(input.nombreComercial, 200),
      direccion: requerido(input.direccion, 'La dirección', 300),
      departamentoId: input.departamentoId,
      municipioId: input.municipioId,
      codigoPostal: codigoPostal(input.codigoPostal),
      telefono: opcional(input.telefono, 30),
      activa: true,
      desactivadaEn: null,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: SucursalProps): SucursalEntity {
    if (props.id === null) {
      throw new SucursalInvalidaError('La sucursal no tiene identificador.');
    }
    return new SucursalEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarSucursalProps, fecha: Date): string[] {
    const s: SucursalProps = { ...this.props };

    if (cambios.codigo !== undefined) s.codigo = codigo(cambios.codigo);
    if (cambios.nombre !== undefined) {
      s.nombre = requerido(cambios.nombre, 'El nombre', 120);
    }
    if (cambios.codigoEstablecimientoSat !== undefined) {
      s.codigoEstablecimientoSat = establecimiento(
        cambios.codigoEstablecimientoSat,
      );
    }
    if (cambios.nombreComercial !== undefined) {
      s.nombreComercial = opcional(cambios.nombreComercial, 200);
    }
    if (cambios.direccion !== undefined) {
      s.direccion = requerido(cambios.direccion, 'La dirección', 300);
    }
    if (cambios.departamentoId !== undefined) {
      s.departamentoId = cambios.departamentoId;
    }
    if (cambios.municipioId !== undefined) s.municipioId = cambios.municipioId;
    if (cambios.codigoPostal !== undefined) {
      s.codigoPostal = codigoPostal(cambios.codigoPostal);
    }
    if (cambios.telefono !== undefined) {
      s.telefono = opcional(cambios.telefono, 30);
    }

    const cambiados = (
      [
        'codigo',
        'nombre',
        'codigoEstablecimientoSat',
        'nombreComercial',
        'direccion',
        'departamentoId',
        'municipioId',
        'codigoPostal',
        'telefono',
      ] as const
    ).filter((campo) => s[campo] !== this.props[campo]);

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
      desactivadaEn: null,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /**
   * @returns false si ya estaba inactiva. Las sesiones que la tenían activa
   * dejan de operar en ella en la siguiente petición (cadena de guards).
   */
  desactivar(fecha: Date): boolean {
    if (!this.props.activa) return false;
    this.props = {
      ...this.props,
      activa: false,
      desactivadaEn: new Date(fecha),
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  get id(): number | null {
    return this.props.id;
  }

  get departamentoId(): number {
    return this.props.departamentoId;
  }

  get municipioId(): number {
    return this.props.municipioId;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): SucursalProps {
    return {
      ...this.props,
      desactivadaEn: this.props.desactivadaEn
        ? new Date(this.props.desactivadaEn)
        : null,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}

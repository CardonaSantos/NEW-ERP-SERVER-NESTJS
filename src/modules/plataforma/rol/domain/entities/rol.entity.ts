import {
  RolConUsuariosError,
  RolInvalidoError,
  RolSistemaProtegidoError,
} from '../errors/rol.errors';
import { CrearRolProps, RolProps } from '../props/rol.props';

function nombreValido(nombre: string): string {
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  if (!limpio) throw new RolInvalidoError('El nombre del rol es obligatorio.');
  if (limpio.length > 60) {
    throw new RolInvalidoError('El nombre admite hasta 60 caracteres.');
  }
  return limpio;
}

function descripcionValida(valor: string | null | undefined): string | null {
  const limpio = valor?.trim().replace(/\s+/g, ' ') ?? '';
  if (limpio.length > 300) {
    throw new RolInvalidoError('La descripción admite hasta 300 caracteres.');
  }
  return limpio || null;
}

const conjunto = (claves: string[]) => [...new Set(claves)].sort();

/** Rol editable de la empresa con su conjunto de permisos. */
export class RolEntity {
  private constructor(private props: RolProps) {}

  static create(input: CrearRolProps, ahora: Date): RolEntity {
    return new RolEntity({
      id: null,
      nombre: nombreValido(input.nombre),
      descripcion: descripcionValida(input.descripcion),
      plantillaClave: null,
      esSistema: false,
      activo: true,
      permisos: conjunto(input.permisos),
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: RolProps): RolEntity {
    if (props.id === null) {
      throw new RolInvalidoError('El rol no tiene identificador.');
    }
    return new RolEntity({ ...props, permisos: conjunto(props.permisos) });
  }

  /** @returns los campos que cambiaron. */
  actualizar(
    cambios: { nombre?: string; descripcion?: string | null },
    fecha: Date,
  ): string[] {
    const nombre =
      cambios.nombre === undefined
        ? this.props.nombre
        : nombreValido(cambios.nombre);
    const descripcion =
      cambios.descripcion === undefined
        ? this.props.descripcion
        : descripcionValida(cambios.descripcion);

    // La semilla reconoce al Administrador por su nombre.
    if (this.props.esSistema && nombre !== this.props.nombre) {
      throw new RolSistemaProtegidoError(
        'El rol de sistema no se puede renombrar.',
      );
    }

    const cambiados: string[] = [];
    if (nombre !== this.props.nombre) cambiados.push('nombre');
    if (descripcion !== this.props.descripcion) cambiados.push('descripcion');

    if (cambiados.length > 0) {
      this.props = {
        ...this.props,
        nombre,
        descripcion,
        actualizadoEn: new Date(fecha),
      };
    }
    return cambiados;
  }

  /**
   * Reemplaza los permisos. El rol de sistema conserva siempre los
   * `obligatoriosDeSistema` (los del módulo base), para que la empresa nunca
   * se quede sin quien administre usuarios y roles.
   */
  cambiarPermisos(
    claves: string[],
    obligatoriosDeSistema: string[],
    fecha: Date,
  ): { agregados: string[]; quitados: string[] } {
    const nuevos = conjunto(claves);

    if (this.props.esSistema) {
      const faltan = obligatoriosDeSistema.filter((c) => !nuevos.includes(c));
      if (faltan.length > 0) {
        throw new RolSistemaProtegidoError(
          'El rol de sistema no puede perder los permisos de plataforma.',
        );
      }
    }

    const agregados = nuevos.filter((c) => !this.props.permisos.includes(c));
    const quitados = this.props.permisos.filter((c) => !nuevos.includes(c));

    if (agregados.length > 0 || quitados.length > 0) {
      this.props = {
        ...this.props,
        permisos: nuevos,
        actualizadoEn: new Date(fecha),
      };
    }
    return { agregados, quitados };
  }

  /** Lanza si el rol no se puede borrar. */
  asegurarEliminable(tieneAsignaciones: boolean): void {
    if (this.props.esSistema) {
      throw new RolSistemaProtegidoError(
        'El rol de sistema no se puede borrar.',
      );
    }
    if (tieneAsignaciones) throw new RolConUsuariosError();
  }

  get id(): number | null {
    return this.props.id;
  }

  get nombre(): string {
    return this.props.nombre;
  }

  get permisos(): string[] {
    return [...this.props.permisos];
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): RolProps {
    return {
      ...this.props,
      permisos: [...this.props.permisos],
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}

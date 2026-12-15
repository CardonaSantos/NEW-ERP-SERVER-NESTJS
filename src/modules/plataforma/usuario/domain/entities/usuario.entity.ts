import {
  AsignacionInvalidaError,
  UsuarioInvalidoError,
} from '../errors/usuario.errors';
import {
  normalizarCorreo,
  textoOpcional,
  textoRequerido,
} from '../policies/datos-usuario.policy';
import {
  ActualizarUsuarioProps,
  AsignacionPedida,
  AsignacionSucursalProps,
  CrearUsuarioProps,
  PerfilProps,
  UsuarioProps,
} from '../props/usuario.props';

const copiaFecha = (f: Date | null) => (f ? new Date(f) : null);

function asignacionesUnicas(
  asignaciones: AsignacionPedida[],
): AsignacionPedida[] {
  const vistas = new Set<number>();
  for (const a of asignaciones) {
    if (vistas.has(a.sucursalId)) {
      throw new AsignacionInvalidaError(
        'Un usuario tiene un solo rol por sucursal.',
      );
    }
    vistas.add(a.sucursalId);
  }
  return asignaciones;
}

function perfilValido(p: {
  nombres: string;
  apellidos?: string | null;
  telefono?: string | null;
  puesto?: string | null;
}): PerfilProps {
  return {
    nombres: textoRequerido(p.nombres, 'Los nombres', 100),
    apellidos: textoOpcional(p.apellidos, 100),
    telefono: textoOpcional(p.telefono, 30),
    puesto: textoOpcional(p.puesto, 80),
  };
}

/**
 * Cuenta de una persona de la empresa, con su perfil y su rol en cada
 * sucursal. El admin la crea con una contraseña temporal; en el primer
 * login el usuario solo puede cambiarla.
 */
export class UsuarioEntity {
  private constructor(private props: UsuarioProps) {}

  static create(input: CrearUsuarioProps, ahora: Date): UsuarioEntity {
    if (!input.contrasenaTemporalHash) {
      throw new UsuarioInvalidoError('La contraseña temporal es obligatoria.');
    }
    if (input.asignaciones.length === 0) {
      throw new AsignacionInvalidaError(
        'Asigna al menos una sucursal con su rol.',
      );
    }

    return new UsuarioEntity({
      id: null,
      correo: normalizarCorreo(input.correo),
      nombre: textoRequerido(input.nombre, 'El nombre', 120),
      contrasenaHash: input.contrasenaTemporalHash,
      contrasenaActualizadaEn: new Date(ahora),
      debeCambiarContrasena: true,
      activo: true,
      desactivadoEn: null,
      ultimoLoginEn: null,
      eliminadoEn: null,
      perfil: perfilValido(input),
      asignaciones: asignacionesUnicas(input.asignaciones).map((a) => ({
        sucursalId: a.sucursalId,
        rolId: a.rolId,
        asignadoPorId: input.creadoPorId,
        asignadoEn: new Date(ahora),
      })),
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: UsuarioProps): UsuarioEntity {
    if (props.id === null) {
      throw new UsuarioInvalidoError('El usuario no tiene identificador.');
    }
    return new UsuarioEntity({
      ...props,
      perfil: { ...props.perfil },
      asignaciones: props.asignaciones.map((a) => ({ ...a })),
    });
  }

  /** true si puede iniciar sesión con contraseña. */
  get puedeEntrar(): boolean {
    return (
      this.props.activo &&
      !this.props.eliminadoEn &&
      !!this.props.contrasenaHash
    );
  }

  /** @returns los campos que cambiaron. */
  actualizarDatos(cambios: ActualizarUsuarioProps, fecha: Date): string[] {
    const correo =
      cambios.correo === undefined
        ? this.props.correo
        : normalizarCorreo(cambios.correo);
    const nombre =
      cambios.nombre === undefined
        ? this.props.nombre
        : textoRequerido(cambios.nombre, 'El nombre', 120);
    const perfil = perfilValido({
      nombres: cambios.nombres ?? this.props.perfil.nombres,
      apellidos:
        cambios.apellidos === undefined
          ? this.props.perfil.apellidos
          : cambios.apellidos,
      telefono:
        cambios.telefono === undefined
          ? this.props.perfil.telefono
          : cambios.telefono,
      puesto:
        cambios.puesto === undefined
          ? this.props.perfil.puesto
          : cambios.puesto,
    });

    const cambiados: string[] = [];
    if (correo !== this.props.correo) cambiados.push('correo');
    if (nombre !== this.props.nombre) cambiados.push('nombre');
    for (const campo of [
      'nombres',
      'apellidos',
      'telefono',
      'puesto',
    ] as const) {
      if (perfil[campo] !== this.props.perfil[campo]) cambiados.push(campo);
    }

    if (cambiados.length > 0) {
      this.props = {
        ...this.props,
        correo,
        nombre,
        perfil,
        actualizadoEn: new Date(fecha),
      };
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

  /** @returns false si ya estaba inactivo. Sus sesiones dejan de valer. */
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

  /**
   * El admin fija una contraseña temporal: todas las sesiones anteriores a
   * `fecha` dejan de valer y el usuario debe cambiarla al entrar.
   */
  restablecerContrasena(hashTemporal: string, fecha: Date): void {
    this.fijarContrasena(hashTemporal, true, fecha);
  }

  /** El propio usuario la cambia: se apaga la marca de contraseña temporal. */
  cambiarContrasenaPropia(hash: string, fecha: Date): void {
    this.fijarContrasena(hash, false, fecha);
  }

  /** Nuevo hash de la misma contraseña (parámetros de scrypt más nuevos). */
  recodificarContrasena(hash: string): void {
    this.props = { ...this.props, contrasenaHash: hash };
  }

  registrarIngreso(fecha: Date): void {
    this.props = { ...this.props, ultimoLoginEn: new Date(fecha) };
  }

  /**
   * Reemplaza el rol de cada sucursal. Las asignaciones que no cambian
   * conservan su fecha y quién las hizo.
   */
  reemplazarAsignaciones(
    pedidas: AsignacionPedida[],
    actorId: number,
    fecha: Date,
  ): { agregadas: AsignacionPedida[]; quitadas: AsignacionPedida[] } {
    if (pedidas.length === 0) {
      throw new AsignacionInvalidaError(
        'Asigna al menos una sucursal con su rol.',
      );
    }
    asignacionesUnicas(pedidas);

    const actuales = new Map(
      this.props.asignaciones.map((a) => [a.sucursalId, a]),
    );
    const siguientes: AsignacionSucursalProps[] = pedidas.map((p) => {
      const actual = actuales.get(p.sucursalId);
      return actual && actual.rolId === p.rolId
        ? { ...actual }
        : {
            sucursalId: p.sucursalId,
            rolId: p.rolId,
            asignadoPorId: actorId,
            asignadoEn: new Date(fecha),
          };
    });

    const clave = (a: AsignacionPedida) => `${a.sucursalId}:${a.rolId}`;
    const antes = new Set(this.props.asignaciones.map(clave));
    const despues = new Set(siguientes.map(clave));
    const solo = (a: AsignacionPedida) => ({
      sucursalId: a.sucursalId,
      rolId: a.rolId,
    });

    const agregadas = siguientes.filter((a) => !antes.has(clave(a))).map(solo);
    const quitadas = this.props.asignaciones
      .filter((a) => !despues.has(clave(a)))
      .map(solo);

    if (agregadas.length > 0 || quitadas.length > 0) {
      this.props = {
        ...this.props,
        asignaciones: siguientes,
        actualizadoEn: new Date(fecha),
      };
    }
    return { agregadas, quitadas };
  }

  private fijarContrasena(hash: string, temporal: boolean, fecha: Date): void {
    if (!hash) throw new UsuarioInvalidoError('La contraseña es obligatoria.');
    this.props = {
      ...this.props,
      contrasenaHash: hash,
      contrasenaActualizadaEn: new Date(fecha),
      debeCambiarContrasena: temporal,
      actualizadoEn: new Date(fecha),
    };
  }

  get id(): number | null {
    return this.props.id;
  }

  get correo(): string {
    return this.props.correo;
  }

  get activo(): boolean {
    return this.props.activo;
  }

  get contrasenaHash(): string | null {
    return this.props.contrasenaHash;
  }

  get debeCambiarContrasena(): boolean {
    return this.props.debeCambiarContrasena;
  }

  get asignaciones(): AsignacionPedida[] {
    return this.props.asignaciones.map((a) => ({
      sucursalId: a.sucursalId,
      rolId: a.rolId,
    }));
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): UsuarioProps {
    return {
      ...this.props,
      contrasenaActualizadaEn: copiaFecha(this.props.contrasenaActualizadaEn),
      desactivadoEn: copiaFecha(this.props.desactivadoEn),
      ultimoLoginEn: copiaFecha(this.props.ultimoLoginEn),
      eliminadoEn: copiaFecha(this.props.eliminadoEn),
      perfil: { ...this.props.perfil },
      asignaciones: this.props.asignaciones.map((a) => ({
        ...a,
        asignadoEn: new Date(a.asignadoEn),
      })),
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}

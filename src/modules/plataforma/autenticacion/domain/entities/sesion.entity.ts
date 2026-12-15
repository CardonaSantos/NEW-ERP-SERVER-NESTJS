import { MetodoAutenticacion } from '../enums/metodo-autenticacion.enum';
import { MotivoRevocacion } from '../enums/motivo-revocacion.enum';
import { PlataformaSesion } from '../enums/plataforma-sesion.enum';
import {
  mas,
  minimo,
  POLITICA_SESION,
} from '../policies/politica-sesion.policy';
import {
  MotivoSesionInvalida,
  motivoSesionInvalida,
} from '../policies/sesion-vigente.policy';
import { EstadoCuenta, SesionProps } from '../props/sesion.props';

export type IniciarSesionProps = {
  usuarioId: number;
  plataforma: PlataformaSesion;
  sucursalActivaId: number | null;
  instalacionId: string | null;
  metodos: MetodoAutenticacion[];
  ip: string | null;
  userAgent: string | null;
};

const copia = (f: Date | null) => (f ? new Date(f) : null);

/** Sesión de un usuario: doble vencimiento (inactividad y absoluto). */
export class SesionEntity {
  private constructor(private props: SesionProps) {}

  static iniciar(input: IniciarSesionProps, ahora: Date): SesionEntity {
    const politica = POLITICA_SESION[input.plataforma];
    const expiraAbsolutaEn = mas(ahora, politica.absolutaMs);

    return new SesionEntity({
      id: null,
      ...input,
      metodos: [...input.metodos],
      autenticadaEn: new Date(ahora),
      creadaEn: new Date(ahora),
      ultimaActividadEn: new Date(ahora),
      expiraInactividadEn: minimo(
        mas(ahora, politica.inactividadMs),
        expiraAbsolutaEn,
      ),
      expiraAbsolutaEn,
      revocadaEn: null,
      motivoRevocacion: null,
    });
  }

  static hydrate(props: SesionProps): SesionEntity {
    return new SesionEntity({ ...props, metodos: [...props.metodos] });
  }

  motivoInvalidez(
    cuenta: EstadoCuenta,
    ahora: Date,
  ): MotivoSesionInvalida | null {
    return motivoSesionInvalida(this.props, cuenta, ahora);
  }

  /** Vencimiento del próximo refresh token, nunca después del absoluto. */
  vencimientoRefresh(ahora: Date): Date {
    return minimo(
      mas(ahora, POLITICA_SESION[this.props.plataforma].refreshMs),
      this.props.expiraAbsolutaEn,
    );
  }

  /** Cada refresh extiende la inactividad, nunca el tope absoluto. */
  registrarActividad(
    ahora: Date,
    ip: string | null,
    userAgent: string | null,
  ): void {
    const politica = POLITICA_SESION[this.props.plataforma];
    this.props = {
      ...this.props,
      ultimaActividadEn: new Date(ahora),
      expiraInactividadEn: minimo(
        mas(ahora, politica.inactividadMs),
        this.props.expiraAbsolutaEn,
      ),
      ip: ip ?? this.props.ip,
      userAgent: userAgent ?? this.props.userAgent,
    };
  }

  /** La asignación ya la validó el caso de uso. */
  cambiarSucursal(sucursalId: number): void {
    this.props = { ...this.props, sucursalActivaId: sucursalId };
  }

  /** El usuario volvió a presentar credenciales (cambio de contraseña). */
  reautenticar(fecha: Date): void {
    this.props = { ...this.props, autenticadaEn: new Date(fecha) };
  }

  /** @returns false si ya estaba revocada. */
  revocar(motivo: MotivoRevocacion, fecha: Date): boolean {
    if (this.props.revocadaEn) return false;
    this.props = {
      ...this.props,
      revocadaEn: new Date(fecha),
      motivoRevocacion: motivo,
    };
    return true;
  }

  get id(): string | null {
    return this.props.id;
  }

  get usuarioId(): number {
    return this.props.usuarioId;
  }

  get plataforma(): PlataformaSesion {
    return this.props.plataforma;
  }

  get sucursalActivaId(): number | null {
    return this.props.sucursalActivaId;
  }

  get metodos(): MetodoAutenticacion[] {
    return [...this.props.metodos];
  }

  get autenticadaEn(): Date {
    return new Date(this.props.autenticadaEn);
  }

  toPrimitives(): SesionProps {
    return {
      ...this.props,
      metodos: [...this.props.metodos],
      autenticadaEn: new Date(this.props.autenticadaEn),
      creadaEn: new Date(this.props.creadaEn),
      ultimaActividadEn: new Date(this.props.ultimaActividadEn),
      expiraInactividadEn: new Date(this.props.expiraInactividadEn),
      expiraAbsolutaEn: new Date(this.props.expiraAbsolutaEn),
      revocadaEn: copia(this.props.revocadaEn),
    };
  }
}

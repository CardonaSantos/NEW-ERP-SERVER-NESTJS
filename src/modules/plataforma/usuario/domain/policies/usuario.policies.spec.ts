import {
  AccionSobreSiMismoError,
  ContrasenaInvalidaError,
  SinAdministradorError,
  UsuarioInvalidoError,
} from '../errors/usuario.errors';
import {
  asegurarNoEsSiMismo,
  asegurarQuedaAdministrador,
} from './administradores.policy';
import {
  asegurarContrasenaValida,
  normalizarCorreo,
} from './datos-usuario.policy';

describe('políticas de usuario', () => {
  it('normaliza el correo y rechaza uno inválido', () => {
    expect(normalizarCorreo('  Ana@Empresa.GT ')).toBe('ana@empresa.gt');
    expect(() => normalizarCorreo('ana@')).toThrow(UsuarioInvalidoError);
  });

  it('exige contraseñas de 8 a 128 caracteres', () => {
    expect(() => asegurarContrasenaValida('corta')).toThrow(
      ContrasenaInvalidaError,
    );
    expect(() => asegurarContrasenaValida('        ')).toThrow(
      ContrasenaInvalidaError,
    );
    expect(() => asegurarContrasenaValida('x'.repeat(129))).toThrow(
      ContrasenaInvalidaError,
    );
    expect(() => asegurarContrasenaValida('suficiente')).not.toThrow();
  });

  it('no deja a la empresa sin administrador', () => {
    expect(() => asegurarQuedaAdministrador(true, false, 0)).toThrow(
      SinAdministradorError,
    );
    expect(() => asegurarQuedaAdministrador(true, false, 1)).not.toThrow();
    expect(() => asegurarQuedaAdministrador(true, true, 0)).not.toThrow();
    expect(() => asegurarQuedaAdministrador(false, false, 0)).not.toThrow();
  });

  it('nadie actúa sobre sí mismo', () => {
    expect(() => asegurarNoEsSiMismo(3, 3, 'x')).toThrow(
      AccionSobreSiMismoError,
    );
    expect(() => asegurarNoEsSiMismo(3, 4, 'x')).not.toThrow();
  });
});

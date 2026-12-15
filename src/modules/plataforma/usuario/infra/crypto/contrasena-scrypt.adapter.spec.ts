import { ContrasenaScryptAdapter } from './contrasena-scrypt.adapter';

describe('ContrasenaScryptAdapter', () => {
  const adapter = new ContrasenaScryptAdapter();

  it('verifica la contraseña correcta y rechaza otra', async () => {
    const hash = await adapter.hash('una-clave-segura');

    expect(hash.startsWith('$scrypt$N=131072,r=8,p=1$')).toBe(true);
    await expect(adapter.verificar('una-clave-segura', hash)).resolves.toBe(
      true,
    );
    await expect(adapter.verificar('otra-clave', hash)).resolves.toBe(false);
    expect(adapter.necesitaRecodificar(hash)).toBe(false);
  });

  it('un hash corrupto o desconocido no lanza: cuenta como incorrecto', async () => {
    await expect(adapter.verificar('x', 'no-es-un-hash')).resolves.toBe(false);
    await expect(adapter.verificar('x', '$2b$10$bcryptviejo')).resolves.toBe(
      false,
    );
    expect(
      adapter.necesitaRecodificar('$scrypt$N=16384,r=8,p=1$YQ==$YQ=='),
    ).toBe(true);
  });

  it('verificarFicticio siempre es falso', async () => {
    await expect(adapter.verificarFicticio('lo-que-sea')).resolves.toBe(false);
  });
});

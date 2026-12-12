import { SaludController } from './salud.controller';

describe('SaludController', () => {
  it('responde ok', () => {
    expect(new SaludController().verificar()).toEqual({ estado: 'ok' });
  });
});

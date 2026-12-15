import { excedeLimite } from './limite-licencia.policy';

describe('excedeLimite', () => {
  it('sin límite nunca excede', () => {
    expect(excedeLimite(1000, null)).toBe(false);
  });

  it('excede al pasar el límite, no al llegar a él', () => {
    expect(excedeLimite(2, 3)).toBe(false);
    expect(excedeLimite(3, 3)).toBe(true);
  });
});

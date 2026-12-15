/** true si activar uno más pasaría el límite de la licencia (null = sin límite). */
export function excedeLimite(activas: number, limite: number | null): boolean {
  return limite !== null && activas + 1 > limite;
}

import { describe, expect, it } from 'vitest';
import { calculateCalculadoraPanelesSolaresChile } from '../calculadora-paneles-solares-chile';

describe('calculadora-paneles-solares-chile', () => {
  it('dimensiona un sistema para 250 kWh/mes en Santiago', () => {
    const r = calculateCalculadoraPanelesSolaresChile({
      consumoMensualKwh: 250,
      ciudad: 'santiago',
      potenciaPanelW: 550,
      rendimientoSistema: 80,
      precioKwh: 200,
    });
    expect(r.kwp).toBe(1.94);
    expect(r.paneles).toBe(4);
    expect(r.ahorroMensual).toBe(50000);
  });

  it('requiere más paneles donde hay menos radiación', () => {
    const entrada = { consumoMensualKwh: 250, potenciaPanelW: 550, rendimientoSistema: 80, precioKwh: 0 };
    const norte = calculateCalculadoraPanelesSolaresChile({ ...entrada, ciudad: 'calama' });
    const sur = calculateCalculadoraPanelesSolaresChile({ ...entrada, ciudad: 'punta-arenas' });
    expect(sur.paneles).toBeGreaterThan(norte.paneles);
  });
});

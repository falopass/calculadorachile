import { expect, it } from 'vitest';
import { CONTRIBUCIONES_BIENES_RAICES } from '@/lib/values/constants';
import { RUTAS_PEAJES } from '../peajes-chile';

// Bloqueo a propósito: esta rama se publica desde el 2 de enero de 2027, con los datos
// oficiales cargados. Lo que falta está en el PR #217. No saltar ni aflojar esta prueba para
// dejar el CI en verde: se cargan los datos, se revisa la lista del PR y se borra este archivo.
it('no quedan datos oficiales de 2027 por cargar', () => {
  const pendientes = RUTAS_PEAJES.filter((ruta) => ruta.anio < 2027).map(
    (ruta) => `Peajes a ${ruta.destino}: src/lib/values/peajes.ts`,
  );
  if (CONTRIBUCIONES_BIENES_RAICES.vigencia < '2027-01-01') {
    pendientes.unshift('Contribuciones, 1.er semestre: CONTRIBUCIONES_BIENES_RAICES');
  }
  expect(pendientes).toEqual([]);
});

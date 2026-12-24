import Link from 'next/link';
import { combinaciones } from '@/lib/loterias/probabilidades';
import { readLoteriasChile } from '@/lib/loterias/store';
import { ADICIONALES_KINO, JUEGOS, type JuegoLoteria } from '@/lib/loterias/types';
import LoteriasPage from './LoteriasPage';
import VerificadorCarton from './VerificadorCarton';

const formatoFecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' });

function fechaSorteo(fecha: string) {
  return formatoFecha.format(new Date(fecha + 'T00:00:00Z'));
}

function Bolillas({ numeros }: { numeros: number[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Números sorteados">
      {numeros.map((numero) => (
        <li className="grid size-9 place-items-center rounded-full border border-slate-300 bg-white font-bold tabular-nums text-slate-900" key={numero}>{numero}</li>
      ))}
    </ul>
  );
}

export default async function ResultadosSorteo({ juego, info }: { juego: JuegoLoteria; info: { title: string; path: string; description: string } }) {
  const { documento, respaldo } = await readLoteriasChile();
  const historial = documento[juego];
  const [ultimo, ...anteriores] = historial;
  const desactualizado = ultimo && Date.now() - Date.parse(ultimo.fecha + 'T23:59:59Z') > 4 * 86_400_000;
  const frecuencias = new Map<number, number>();
  for (const sorteo of historial) {
    for (const numero of sorteo.numeros) frecuencias.set(numero, (frecuencias.get(numero) ?? 0) + 1);
  }
  const frecuentes = [...frecuencias].sort(([a, n], [b, m]) => m - n || a - b).slice(0, 5);
  const adicionales = ultimo && 'adicionales' in ultimo ? ultimo.adicionales : undefined;
  const formato = JUEGOS[juego];

  return (
    <LoteriasPage {...info} organismo={juego === 'loto' ? 'Polla Chilena de Beneficencia' : 'Lotería de Concepción'}>
      {juego === 'kino' ? (
        <p className="mb-4 leading-7">
          <strong>Calendario habitual del Kino. {formato.calendario}</strong>{' '}
          Busca el número y la fecha de tu sorteo antes de comparar el cartón. Aquí ves resultados
          guardados, sin actualización en vivo. Si aún no aparece tu sorteo, revisa el cartón en{' '}
          <a className="font-semibold text-primary underline underline-offset-4" href={formato.oficial}>
            Lotería de Concepción
          </a>.
        </p>
      ) : (
        <p className="mb-4 text-sm leading-6 text-neutral-700"><strong>Calendario habitual.</strong> {formato.calendario} Confirma cambios de horario en el sitio oficial.</p>
      )}
      {ultimo ? (
        <>
          {juego === 'kino' && (
            <p className="mb-4">
              <a href="#verificador-carton" className="inline-flex min-h-11 items-center rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-900">Comparar mis 14 números</a>
            </p>
          )}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5" aria-labelledby="ultimo-sorteo">
            <p className="text-sm font-semibold text-slate-700">{respaldo || !documento.generadoEn ? 'Resultado de archivo' : desactualizado ? 'Último registro guardado · sin actualización reciente' : 'Último resultado guardado'}</p>
            <h2 id="ultimo-sorteo" className="mt-1 text-xl font-bold">Sorteo N.° {ultimo.numero}</h2>
            <p className="mb-3 mt-1 text-sm text-neutral-700"><time dateTime={ultimo.fecha}>{fechaSorteo(ultimo.fecha)}</time></p>
            <Bolillas numeros={ultimo.numeros} />
            {'comodin' in ultimo && <p className="mt-3 text-sm text-neutral-700">Comodín <strong className="ml-1 tabular-nums">{ultimo.comodin}</strong></p>}
          </section>
          <VerificadorCarton juego={juego} historial={historial} />
          {adicionales && Object.keys(adicionales).length > 0 && (
            <section className="mt-6" aria-labelledby="sorteos-adicionales">
              <h2 id="sorteos-adicionales" className="text-xl font-bold">Sorteos adicionales publicados</h2>
              {Object.entries(ADICIONALES_KINO).map(([clave, etiqueta]) => {
                const numeros = adicionales[clave as keyof typeof ADICIONALES_KINO];
                return numeros ? (
                  <div key={clave} className="mt-3 rounded-lg border border-neutral-200 p-3">
                    <h3 className="mb-2 text-sm font-semibold">{etiqueta}</h3>
                    <Bolillas numeros={numeros} />
                  </div>
                ) : null;
              })}
            </section>
          )}
          {anteriores.length > 0 && (
            <section className="mt-6 border-t border-neutral-200 pt-5" aria-labelledby="historial-sorteos">
              <h2 id="historial-sorteos" className="text-xl font-bold">Historial de sorteos guardados</h2>
              <ul className="mt-3 divide-y divide-neutral-200">
                {anteriores.map((sorteo) => (
                  <li key={sorteo.numero} className="py-2 text-sm leading-6 text-neutral-700">
                    <strong>N.° {sorteo.numero}</strong> · <time dateTime={sorteo.fecha}>{fechaSorteo(sorteo.fecha)}</time> · {sorteo.numeros.join(', ')}
                    {'comodin' in sorteo && ' · Comodín ' + sorteo.comodin}
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 font-semibold">Apariciones observadas en los últimos {historial.length} sorteos guardados</h3>
              <p className="mt-1 text-sm text-neutral-700">{frecuentes.map(([numero, frecuencia]) => numero + ' (' + frecuencia + ')').join(' · ')}</p>
              <p className="mt-1 text-xs text-neutral-600">Dato meramente descriptivo: las bolillas no tienen memoria y todas conservan exactamente la misma probabilidad en cada nuevo sorteo.</p>
            </section>
          )}
        </>
      ) : <p className="rounded-lg bg-neutral-50 p-4 text-neutral-700">Aún no hay resultados guardados. Consulta el resultado en el sitio del operador.</p>}
      {juego === 'kino' && (
        <section className="mt-6 space-y-3 border-t border-neutral-200 pt-5" aria-labelledby="premios-kino">
          <h2 id="premios-kino" className="text-xl font-bold">Cómo revisar tu Kino con el código de barra</h2>
          <p>
            Entra a la{' '}
            <a className="underline underline-offset-4" href="https://www.loteria.cl/resultados/consulta-resultado/">
              consulta por código de barra de Lotería
            </a>, elige Kino, digita el código que aparece en tu cartón y presiona «Consultar». Esa
            consulta revisa el cartón completo. Aquí comparas solo tus 14 números, separados por
            espacios o comas.
          </p>
          <h3 className="font-semibold">¿Cuántos aciertos tienen premio?</h3>
          <p>
            El Kino principal tiene categorías de 10, 11, 12, 13 y 14 aciertos. Si acertaste 11,
            por ejemplo, consulta el monto para esa categoría en el sorteo de tu cartón. ReKino,
            RequeteKino y los premios por número de cartón se revisan por separado según el{' '}
            <a className="underline underline-offset-4" href="https://mc.loteria.cl/absolutenm/templates/PyR.aspx?articleid=868&amp;zoneid=47">
              reglamento de Lotería
            </a>.
          </p>
          <h3 className="font-semibold">¿Qué calcula el simulador?</h3>
          <p>
            Elige «Kino» para ver la probabilidad de cada categoría. Hay una sola combinación
            con los 14 aciertos entre las{' '}
            {combinaciones(formato.universo, formato.elegidos).toLocaleString('es-CL')} posibles.
            Puedes simular sorteos al azar. El simulador no predice números ni determina cuánto
            te corresponde cobrar.
          </p>
        </section>
      )}
      <Link href="/loterias/probabilidades-impuesto-premios" className="mt-5 inline-block font-semibold text-primary underline underline-offset-4">Consultar probabilidades e impuesto a los premios</Link>
    </LoteriasPage>
  );
}

import Link from 'next/link';
import { combinaciones } from '@/lib/loterias/probabilidades';
import { ADICIONALES, JUEGOS, type JuegoLoteria, type PremioCategoria } from '@/lib/loterias/types';
import { fechaSorteo, infoLoteria, leerLoterias, sinActualizar } from './datos';
import LoteriasPage from './LoteriasPage';
import VerificadorCarton from './VerificadorCarton';

const enPesos = (monto: number) => '$' + monto.toLocaleString('es-CL');

function Bolillas({ numeros }: { numeros: number[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Números sorteados">
      {numeros.map((numero) => (
        <li className="grid size-9 place-items-center rounded-full border border-slate-300 bg-white font-bold tabular-nums text-slate-900" key={numero}>{numero}</li>
      ))}
    </ul>
  );
}

function TablaPremios({ premios }: { premios: PremioCategoria[] }) {
  const mayor = premios[0];
  return (
    <section className="mt-6" aria-labelledby="premios-sorteo">
      <h2 id="premios-sorteo" className="text-xl font-bold">Ganadores y premios del sorteo</h2>
      <p className="mt-2 leading-7">
        {mayor.ganadores === 0
          ? `Nadie acertó los ${mayor.aciertos} números. El monto de esa categoría era ${enPesos(mayor.total)}.`
          : `Con ${mayor.aciertos} aciertos hubo ${mayor.ganadores.toLocaleString('es-CL')} ${mayor.ganadores === 1 ? 'cartón ganador' : 'cartones ganadores'}.`}
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th scope="col" className="py-2 pr-3">Aciertos</th>
              <th scope="col" className="py-2 pr-3 text-right">Ganadores</th>
              <th scope="col" className="py-2 text-right">Premio por ganador</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 tabular-nums">
            {premios.map((premio) => (
              <tr key={premio.aciertos}>
                <th scope="row" className="py-2 pr-3 font-semibold">{premio.aciertos}</th>
                <td className="py-2 pr-3 text-right">{premio.ganadores.toLocaleString('es-CL')}</td>
                <td className="py-2 text-right">{premio.porGanador === null ? 'Sin ganadores' : enPesos(premio.porGanador)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function ResultadosSorteo({ juego }: { juego: JuegoLoteria }) {
  const [{ documento, respaldo }, info] = await Promise.all([leerLoterias(), infoLoteria(juego)]);
  const historial = documento[juego];
  const [ultimo, ...anteriores] = historial;
  const desactualizado = ultimo && sinActualizar(ultimo);
  const frecuencias = new Map<number, number>();
  for (const sorteo of historial) {
    for (const numero of sorteo.numeros) frecuencias.set(numero, (frecuencias.get(numero) ?? 0) + 1);
  }
  const frecuentes = [...frecuencias].sort(([a, n], [b, m]) => m - n || a - b).slice(0, 5);
  const adicionales = ultimo?.adicionales ?? {};
  const formato = JUEGOS[juego];
  const otro = juego === 'kino' ? { path: '/loterias/loto', nombre: 'Loto', sorteo: documento.loto[0] } : { path: '/loterias/kino', nombre: 'Kino', sorteo: documento.kino[0] };

  return (
    <LoteriasPage {...info} organismo={juego === 'loto' ? 'Polla Chilena de Beneficencia' : 'Lotería de Concepción'}>
      {ultimo ? (
        <>
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5" aria-labelledby="ultimo-sorteo">
            <p className="text-sm font-semibold text-slate-700">{respaldo || !documento.generadoEn ? 'Resultado de archivo' : desactualizado ? 'Último registro guardado · sin actualización reciente' : 'Último sorteo'}</p>
            <h2 id="ultimo-sorteo" className="mt-1 text-xl font-bold">Sorteo N.° {ultimo.numero}</h2>
            <p className="mb-3 mt-1 text-sm text-neutral-700"><time dateTime={ultimo.fecha}>{fechaSorteo(ultimo.fecha)}</time></p>
            <Bolillas numeros={ultimo.numeros} />
            {ultimo.comodin !== undefined && <p className="mt-3 text-sm text-neutral-700">Comodín <strong className="ml-1 tabular-nums">{ultimo.comodin}</strong></p>}
            <p className="mt-4">
              <a href="#verificador-carton" className="inline-flex min-h-11 items-center rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-900">Comparar mis {formato.elegidos} números</a>
            </p>
          </section>
          <p className="mt-4 leading-7">
            <strong>Días de sorteo.</strong> {formato.calendario} Esta página se actualiza la noche de cada
            sorteo, cuando se publican los números. Los datos se toman de lotero.cl. Si aún no aparece tu
            sorteo, o para cobrar un premio, revisa el cartón en{' '}
            <a className="font-semibold text-primary underline underline-offset-4" href={formato.oficial}>
              {juego === 'kino' ? 'Lotería de Concepción' : 'Polla Chilena'}
            </a>.
          </p>
          {ultimo.premios && ultimo.premios.length > 0 && <TablaPremios premios={ultimo.premios} />}
          <VerificadorCarton juego={juego} historial={historial} />
          {Object.keys(adicionales).length > 0 && (
            <section className="mt-6" aria-labelledby="sorteos-adicionales">
              <h2 id="sorteos-adicionales" className="text-xl font-bold">Otros juegos del sorteo {ultimo.numero}</h2>
              {Object.entries(ADICIONALES[juego]).map(([clave, etiqueta]) => {
                const numeros = adicionales[clave];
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
                    {sorteo.comodin !== undefined && ' · Comodín ' + sorteo.comodin}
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
      <p className="mt-6 leading-7">
        ¿También juegas {otro.nombre}?{' '}
        <Link href={otro.path} className="font-semibold text-primary underline underline-offset-4">
          Resultados del {otro.nombre}{otro.sorteo && ` ${otro.sorteo.numero} del ${fechaSorteo(otro.sorteo.fecha)}`}
        </Link>.
      </p>
      <Link href="/loterias/probabilidades-impuesto-premios" className="mt-5 inline-block font-semibold text-primary underline underline-offset-4">Consultar probabilidades e impuesto a los premios</Link>
    </LoteriasPage>
  );
}

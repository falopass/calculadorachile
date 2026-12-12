import { notFound } from 'next/navigation';
import { UTM_ACTUALIZADA, aniosUtm, fuenteUtmAnio, resumenUtmAnio } from '@/data/uf-utm-historico';
import { calculateUTMCLP } from '@/lib/calculations/utm-clp';
import { formatCLP } from '@/lib/formatters';
import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../../utilidades/_components/PaginaUtilidad';
import TablaUtm from './TablaUtm';

const path = '/utm/a-pesos';
const conversor = '/calculadoras/calculadora-utm-clp';

export const metadata = buildPageMetadata({
  path,
  title: 'UTM a pesos por mes y año en Chile',
  description:
    'Compara 1,5, 6,2 o 12,4 UTM en pesos chilenos mes a mes. Elige el año y revisa las equivalencias históricas según las tablas del SII.',
});

export default function Page() {
  const series = aniosUtm().flatMap((anio) => {
    const resumen = resumenUtmAnio(anio);
    if (!resumen) return [];
    return [{
      anio,
      fuente: fuenteUtmAnio(anio).url,
      meses: resumen.meses.map(({ mes, nombre, utm }) => ({ mes, nombre, utm })),
    }];
  });
  const reciente = series[0];
  const inicio = series.at(-1);
  const ultimo = reciente?.meses.at(-1);
  if (!reciente || !inicio || !ultimo) notFound();

  const periodo = `${ultimo.nombre.toLowerCase()} de ${reciente.anio}`;
  const meses = series.reduce((suma, fila) => suma + fila.meses.length, 0);
  const equivalencia = (monto: number, valorUTM = ultimo.utm) =>
    formatCLP(calculateUTMCLP({ monto, direccion: 'utm-a-clp', valorUTM }).montoConvertido);
  const comparables = series.flatMap(({ anio, meses }) => {
    const referencia = meses.find(({ mes }) => mes === ultimo.mes);
    return referencia ? [{ anio, utm: referencia.utm }] : [];
  }).slice(0, 3);

  return (
    <PaginaUtilidad
      path={path}
      migas={[
        { name: 'Inicio', path: '/' },
        { name: 'Conversor UTM', path: conversor },
        { name: 'Comparar por mes' },
      ]}
      eyebrow="Histórico del SII"
      titulo="UTM a pesos chilenos por mes y año"
      respuesta={`Para convertir UTM a pesos chilenos, multiplica la cantidad de UTM por el valor del mes que necesitas. En ${periodo}, una UTM equivale a ${formatCLP(ultimo.utm)} y 6,2 UTM equivalen a ${equivalencia(6.2)}. Elige un año y compara el mismo monto mes a mes.`}
      dateModified={UTM_ACTUALIZADA}
      organismo="el SII"
      fuentes={comparables.map(({ anio }) => fuenteUtmAnio(anio))}
      faqs={[
        {
          question: `¿Cuánto son 6,2 UTM en pesos en ${periodo}?`,
          answer: `Son ${equivalencia(6.2)} al peso más cercano. Multiplica 6,2 por ${formatCLP(ultimo.utm)}, el valor de una UTM en ese mes.`,
        },
        {
          question: `¿A cuántos pesos equivalen 12,4 UTM en ${periodo}?`,
          answer: `Equivalen a ${equivalencia(12.4)}. Se multiplica el valor mensual por 12,4 y se redondea el resultado final al peso más cercano.`,
        },
        {
          question: '¿Cómo paso de pesos chilenos a UTM?',
          answer: 'Divide el monto en pesos por el valor de una UTM del mismo mes. Si comparas años distintos, usa el valor publicado para cada período.',
        },
      ]}
      enlaces={[
        { href: '/utm/multas-y-partes', label: 'Multas y partes en UTM hoy', description: 'Tabla de partes de tránsito en UTM y pesos con rebaja del 25%.' },
        { href: conversor, label: 'Conversor UTM de hoy', description: 'Ingresa otro monto o convierte de pesos a UTM.' },
        { href: '/guias/uf-utm-indicadores-chile', label: 'UF, UTM e IPC', description: 'Revisa las diferencias entre los indicadores.' },
        { href: '/metodologia', label: 'Metodología', description: 'Cómo trabaja CalculaChile con los datos oficiales.' },
      ]}
    >
      <h2 className="text-xl font-bold text-neutral-900">
        ¿Cuánto valían 6,2 y 12,4 UTM en {ultimo.nombre} de otros años?
      </h2>
      <div className="my-5 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Equivalencias en pesos de {ultimo.nombre} por año</caption>
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className="p-2 text-left">Año</th>
              <th scope="col" className="p-2">6,2 UTM</th>
              <th scope="col" className="p-2">12,4 UTM</th>
            </tr>
          </thead>
          <tbody>
            {comparables.map(({ anio, utm }) => (
              <tr key={anio} className="border-t border-neutral-100">
                <th scope="row" className="p-2 text-left">{anio}</th>
                <td className="p-2">{equivalencia(6.2, utm)}</td>
                <td className="p-2">{equivalencia(12.4, utm)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablaUtm series={series} />
      <p className="mt-5 text-sm leading-6 text-neutral-700">
        CalculaChile reúne {meses} valores mensuales del SII desde {inicio.anio} hasta {periodo}.
        Mostramos pesos nominales, sin ajustar por inflación. Redondeamos al peso más cercano
        después de multiplicar y solo mostramos meses publicados.
        Revisión de la serie hasta enero de 2027 el <time dateTime="2026-12-12">12 de diciembre de 2026</time>.
      </p>
    </PaginaUtilidad>
  );
}

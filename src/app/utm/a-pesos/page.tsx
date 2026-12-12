import { notFound } from 'next/navigation';
import { aniosUtm, fuenteUtmAnio, resumenUtmAnio } from '@/data/uf-utm-historico';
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
      meses: resumen.meses.map(({ nombre, utm }) => ({ nombre, utm })),
    }];
  });
  const reciente = series[0];
  const inicio = series.at(-1);
  const ultimo = reciente?.meses.at(-1);
  if (!reciente || !inicio || !ultimo) notFound();

  const periodo = `${ultimo.nombre.toLowerCase()} de ${reciente.anio}`;
  const meses = series.reduce((suma, fila) => suma + fila.meses.length, 0);
  const equivalencia = (monto: number) =>
    formatCLP(calculateUTMCLP({ monto, direccion: 'utm-a-clp', valorUTM: ultimo.utm }).montoConvertido);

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
      dateModified="2026-12-12"
      organismo="el SII"
      fuentes={[fuenteUtmAnio(reciente.anio)]}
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
        { href: conversor, label: 'Conversor UTM de hoy', description: 'Ingresa otro monto o convierte de pesos a UTM.' },
        { href: '/guias/uf-utm-indicadores-chile', label: 'UF, UTM e IPC', description: 'Revisa las diferencias entre los indicadores.' },
        { href: '/metodologia', label: 'Metodología', description: 'Cómo trabaja CalculaChile con los datos oficiales.' },
      ]}
    >
      <TablaUtm series={series} />
      <p className="mt-5 text-sm leading-6 text-neutral-700">
        CalculaChile reúne {meses} valores mensuales del SII desde {inicio.anio} hasta {periodo}.
        Mostramos pesos nominales, sin ajustar por inflación. Redondeamos al peso más cercano
        después de multiplicar y solo mostramos meses publicados.
        Revisión de la tabla de 2026 el <time dateTime="2026-12-12">12 de diciembre de 2026</time>.
      </p>
    </PaginaUtilidad>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { UTM_ACTUALIZADA } from '@/data/uf-utm-historico';
import { obtenerUtmVigenteSantiago } from './utm-vigente';

export const revalidate = 3600;
import {
  CATALOGO_MULTAS_PARTES,
  calcularMontoUtmConProntoPago,
  calculateMultasTransito,
} from '@/lib/calculations/multas-transito';
import { formatCLP } from '@/lib/formatters';
import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../../utilidades/_components/PaginaUtilidad';
import ConversorParteUtm from './ConversorParteUtm';

const path = '/utm/multas-y-partes';
const calcMultas = '/calculadoras/calculadora-multas-transito';
const calcTag = '/calculadoras/calculadora-costo-tag';
const calcUtm = '/calculadoras/calculadora-utm-clp';

export const metadata = buildPageMetadata({
  path,
  title: 'Multas y partes en UTM hoy: tabla en pesos y 25% descuento',
  description:
    'Consulta cuánto vale cada parte de tránsito en Chile en UTM y pesos chilenos: leves, graves, gravísimas, TAG, celular y rebaja de 25% en 5 días hábiles.',
});

const MONTOS_PARTE_UTM = [0.2, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 10];

export default function MultasYPartesPage() {
  const vigente = obtenerUtmVigenteSantiago();
  if (!vigente) notFound();

  const { anio, mesNombre, utm, fuente } = vigente;
  const periodo = `${mesNombre} de ${anio}`;

  const leve = calculateMultasTransito({ tipoMulta: 'leve', prontoPago5Dias: true, valorUTM: utm });
  const menosGrave = calculateMultasTransito({ tipoMulta: 'menos_grave', prontoPago5Dias: true, valorUTM: utm });
  const grave = calculateMultasTransito({ tipoMulta: 'grave', prontoPago5Dias: true, valorUTM: utm });
  const tag = calculateMultasTransito({ tipoMulta: 'sin_tag', prontoPago5Dias: true, valorUTM: utm });
  const gravisima = calculateMultasTransito({ tipoMulta: 'gravisima', prontoPago5Dias: true, valorUTM: utm });
  const extremo = calculateMultasTransito({ tipoMulta: 'exceso_mas_60', prontoPago5Dias: true, valorUTM: utm });

  const tramos = [
    { nombre: 'Leve (Art. 202)', utmTexto: '0,2 a 0,5 UTM', data: leve, reincidencia: 'No duplica automático' },
    { nombre: 'Menos grave (Art. 201)', utmTexto: '0,5 a 1 UTM', data: menosGrave, reincidencia: 'No duplica automático' },
    { nombre: 'Sin TAG / autopista (Art. 114)', utmTexto: '1 UTM fijo / día', data: tag, reincidencia: '1 multa máx. por día' },
    { nombre: 'Grave (Art. 200)', utmTexto: '1 a 1,5 UTM', data: grave, reincidencia: '2x en 2 años · 3x siguiente' },
    { nombre: 'Gravísima (Art. 199)', utmTexto: '1,5 a 3 UTM', data: gravisima, reincidencia: '2x en 3 años · 3x siguiente' },
    { nombre: 'Exceso > 60 km/h (Art. 197 quinquies)', utmTexto: '2 a 10 UTM', data: extremo, reincidencia: 'Delito + suspensión licencia' },
  ];

  const infraccionesFrecuentes = CATALOGO_MULTAS_PARTES.filter(
    (item) =>
      item.tipo !== 'monto_utm_parte' &&
      item.tipo !== 'leve' &&
      item.tipo !== 'menos_grave' &&
      item.tipo !== 'grave' &&
      item.tipo !== 'gravisima',
  );

  return (
    <PaginaUtilidad
      path={path}
      migas={[
        { name: 'Inicio', path: '/' },
        { name: 'UTM a pesos', path: '/utm/a-pesos' },
        { name: 'Multas y partes en UTM' },
      ]}
      eyebrow="Ley de Tránsito 18.290 · Ley 18.287"
      titulo="Multas y partes en UTM hoy en Chile: valores en pesos y descuento 25%"
      respuesta={`En ${periodo} (1 UTM = ${formatCLP(utm)}), un parte de tránsito en Chile va desde ${formatCLP(leve.minimoCLP)} (0,2 UTM, leve) hasta ${formatCLP(gravisima.maximoCLP)} (3 UTM, gravísima). En faltas leves, menos graves y graves sin lesiones ni daños puedes rebajar un 25% pagando dentro de 5 días hábiles (Art. 22 Ley 18.287); las gravísimas no tienen este descuento y las multas sin TAG (Art. 114, 1 UTM) tienen su régimen propio en el Art. 43 bis (30% en 5 días o hasta 80% bajo condiciones).`} 
      dateModified={UTM_ACTUALIZADA}
      organismo="el SII y la Biblioteca del Congreso Nacional"
      fuentes={[
        fuente,
        {
          name: 'BCN — Ley 18.290 (Ley de Tránsito, Arts. 114, 197 quinquies y 199–204)',
          url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469',
        },
        {
          name: 'BCN — Ley 18.287 (Art. 22, pronto pago 25% ante JPL)',
          url: 'https://www.bcn.cl/leychile/navegar?idNorma=29705',
        },
      ]}
      faqs={[
        {
          question: `¿Cuánto cuesta un parte grave y uno gravísimo en ${periodo}?`,
          answer: `Con la UTM de ${periodo} (${formatCLP(utm)}), un parte grave (1 a 1,5 UTM) cuesta entre ${formatCLP(grave.minimoCLP)} y ${formatCLP(grave.maximoCLP)} — o entre ${formatCLP(grave.totalMinimoConDescuentoCLP)} y ${formatCLP(grave.totalMaximoConDescuentoCLP)} con 25% de pronto pago. Un parte gravísimo (1,5 a 3 UTM, como celular, luz roja o exceso sobre 20 km/h) cuesta entre ${formatCLP(gravisima.minimoCLP)} y ${formatCLP(gravisima.maximoCLP)}, sin rebaja del 25% y con suspensión de licencia de 5 a 45 días.`,
        },
        {
          question: '¿Cómo funciona el descuento del 25% por pronto pago y a qué partes NO aplica?',
          answer: 'El artículo 22 de la Ley 18.287 permite pagar con 25% de rebaja en la Tesorería Municipal dentro de los primeros 5 días hábiles desde la notificación (o fecha de citación para partes empadronados), cerrando la causa sin ir al juzgado. Aplica solo a infracciones leves, menos graves y graves siempre que no haya lesiones ni daños; está excluido expresamente para infracciones gravísimas.',
        },
        {
          question: `¿Cuánto vale la multa por circular sin TAG en Chile en ${periodo}?`,
          answer: `Según el artículo 114 de la Ley 18.290, circular sin TAG y no regularizar el Pago Tardío de Transacciones (PTT) en pasastesintag.cl dentro de 30 días genera una multa de 1 UTM (${formatCLP(tag.minimoCLP)} en ${periodo}, máximo una multa por día calendario). Está excluida del 25% del Art. 22: el Art. 43 bis de la Ley 18.287 contempla una rebaja especial del 30% (${formatCLP(Math.round(utm * 0.7))}) dentro de 5 días de recibida la carta certificada y hasta 80% (${formatCLP(Math.round(utm * 0.2))}) si cumples las condiciones legales.`,
        },
        {
          question: '¿Qué valor de UTM se usa al pagar un parte o multa?',
          answer: 'Se aplica el valor oficial de la UTM vigente del mes en que se efectúa el pago en Tesorería Municipal o en el Juzgado de Policía Local (JPL). Por eso el monto en pesos cambia cada mes junto con la tabla del SII.',
        },
        {
          question: '¿Dónde consultar si un auto tiene partes o multas impagas por patente?',
          answer: 'Las multas impagas anotadas (partes empadronados y TAG) se consultan oficialmente por patente en el Registro de Multas de Tránsito No Pagadas del Registro Civil (registrocivil.cl). Deben estar pagadas para poder renovar el permiso de circulación.',
        },
      ]}
      enlaces={[
        {
          href: calcMultas,
          label: 'Calculadora de Multas de Tránsito',
          description: 'Simula tu infracción con reincidencia 2x/3x, cantidad de partes y 25% pronto pago.',
        },
        {
          href: calcTag,
          label: 'Calculadora TAG y Pasaste sin TAG',
          description: 'Calcula el Pago Tardío (PTT 2x) antes del día 30 frente a la multa de 1 UTM.',
        },
        {
          href: '/utm/a-pesos',
          label: 'UTM a pesos mes a mes (1990–2027)',
          description: 'Revisa valores históricos oficiales de la UTM del SII por año.',
        },
        {
          href: calcUtm,
          label: 'Conversor UTM de hoy',
          description: 'Pasa cualquier monto de UTM a pesos o de pesos a UTM.',
        },
      ]}
    >
      <ConversorParteUtm valorUTM={utm} periodo={periodo} />

      <h2 className="mt-8 text-xl font-bold text-neutral-900">
        Escala oficial de multas de tránsito en Chile ({periodo})
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Rangos legales según Ley 18.290 (Art. 114, 197 quinquies y 199–204) con UTM de{' '}
        <strong>{formatCLP(utm)}</strong>.
      </p>
      <div className="my-4 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Escala oficial de multas de tránsito en UTM y pesos chilenos</caption>
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className="p-3 text-left">Gravedad</th>
              <th scope="col" className="p-3">Rango UTM</th>
              <th scope="col" className="p-3">Valor normal (CLP)</th>
              <th scope="col" className="p-3">Con 25% pronto pago</th>
              <th scope="col" className="p-3 text-left">Reincidencia / nota</th>
            </tr>
          </thead>
          <tbody>
            {tramos.map(({ nombre, utmTexto, data, reincidencia }) => {
              const esFijo = data.minimoUTM === data.maximoUTM;
              const normal = esFijo
                ? formatCLP(data.minimoCLP)
                : `${formatCLP(data.minimoCLP)} – ${formatCLP(data.maximoCLP)}`;
              const rebajado =
                data.tipoMulta === 'sin_tag'
                  ? `Art. 43 bis: ${formatCLP(Math.round(utm * 0.7))} (30%) / ${formatCLP(Math.round(utm * 0.2))} (80%)`
                  : !data.admiteProntoPago
                    ? 'No aplica'
                    : esFijo
                  ? formatCLP(data.totalMinimoConDescuentoCLP)
                  : `${formatCLP(data.totalMinimoConDescuentoCLP)} – ${formatCLP(data.totalMaximoConDescuentoCLP)}`;
              return (
                <tr key={nombre} className="border-t border-neutral-100">
                  <th scope="row" className="p-3 text-left font-semibold text-neutral-900">{nombre}</th>
                  <td className="p-3">{utmTexto}</td>
                  <td className="p-3">{normal}</td>
                  <td className="p-3 font-semibold text-[var(--color-primary-600)]">{rebajado}</td>
                  <td className="p-3 text-left text-xs text-neutral-600">{reincidencia}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-xl font-bold text-neutral-900">
        Tabla rápida: cuánto es cada UTM por parte o multa ({periodo})
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Equivalencia exacta en pesos chilenos para los montos más comunes en partes municipales y
        de Juzgado de Policía Local.
      </p>
      <div className="my-4 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Tabla de equivalencia de UTM a pesos para multas y partes</caption>
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className="p-2.5 text-left">Multa en UTM</th>
              <th scope="col" className="p-2.5">Valor en pesos</th>
              <th scope="col" className="p-2.5">Con 25% pronto pago*</th>
              <th scope="col" className="p-2.5">Ahorro 25%</th>
            </tr>
          </thead>
          <tbody>
            {MONTOS_PARTE_UTM.map((cantidad) => {
              const { brutoCLP, conDescuentoCLP, ahorroCLP } = calcularMontoUtmConProntoPago(
                cantidad,
                utm,
                true,
              );
              return (
                <tr key={cantidad} className="border-t border-neutral-100">
                  <th scope="row" className="p-2.5 text-left font-semibold">
                    {cantidad.toLocaleString('es-CL')} UTM
                  </th>
                  <td className="p-2.5">{formatCLP(brutoCLP)}</td>
                  <td className="p-2.5 font-semibold text-[var(--color-primary-600)]">
                    {formatCLP(conDescuentoCLP)}
                  </td>
                  <td className="p-2.5 text-neutral-600">{formatCLP(ahorroCLP)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-neutral-600">
        * La columna de 25% pronto pago aplica únicamente si la infracción es leve, menos grave o
        grave (no gravísima), sin lesiones ni daños, y se paga dentro de 5 días hábiles (Ley 18.287 Art. 22).
      </p>

      <h2 className="mt-8 text-xl font-bold text-neutral-900">
        Partes e infracciones más frecuentes en Chile (UTM y pesos)
      </h2>
      <div className="my-4 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Catálogo de infracciones frecuentes de tránsito en Chile</caption>
          <thead className="bg-neutral-50">
            <tr>
              <th scope="col" className="p-2.5 text-left">Infracción / parte</th>
              <th scope="col" className="p-2.5 text-left">Norma</th>
              <th scope="col" className="p-2.5">UTM</th>
              <th scope="col" className="p-2.5">Monto normal</th>
              <th scope="col" className="p-2.5">Pronto pago 25%</th>
            </tr>
          </thead>
          <tbody>
            {infraccionesFrecuentes.map((item) => {
              const r = calculateMultasTransito({
                tipoMulta: item.tipo,
                prontoPago5Dias: true,
                valorUTM: utm,
              });
              const esFijo = r.minimoUTM === r.maximoUTM;
              const utmStr = esFijo
                ? `${r.minimoUTM.toLocaleString('es-CL')} UTM`
                : `${r.minimoUTM.toLocaleString('es-CL')}–${r.maximoUTM.toLocaleString('es-CL')} UTM`;
              const normalStr = esFijo
                ? formatCLP(r.minimoCLP)
                : `${formatCLP(r.minimoCLP)}–${formatCLP(r.maximoCLP)}`;
              const descStr =
                item.tipo === 'sin_tag'
                  ? `30% (${formatCLP(Math.round(utm * 0.7))}) / 80% (${formatCLP(Math.round(utm * 0.2))}) · Art. 43 bis`
                  : !r.admiteProntoPago
                    ? 'No aplica'
                    : esFijo
                  ? formatCLP(r.totalMinimoConDescuentoCLP)
                  : `${formatCLP(r.totalMinimoConDescuentoCLP)}–${formatCLP(r.totalMaximoConDescuentoCLP)}`;
              return (
                <tr key={item.tipo} className="border-t border-neutral-100">
                  <th scope="row" className="p-2.5 text-left font-medium text-neutral-900">
                    {item.etiquetaCorta}
                  </th>
                  <td className="p-2.5 text-left text-xs text-neutral-600">{item.norma}</td>
                  <td className="p-2.5 whitespace-nowrap">{utmStr}</td>
                  <td className="p-2.5 whitespace-nowrap">{normalStr}</td>
                  <td className="p-2.5 whitespace-nowrap font-semibold text-[var(--color-primary-600)]">
                    {descStr}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-5 text-sm leading-6 text-neutral-700">
        ¿Quieres calcular reincidencia (doble o triple en graves/gravísimas) o varios partes a la
        vez? Usa la{' '}
        <Link href={calcMultas} className="font-semibold underline underline-offset-4">
          Calculadora de Multas de Tránsito
        </Link>{' '}
        con la UTM vigente del mes.
      </p>
    </PaginaUtilidad>
  );
}

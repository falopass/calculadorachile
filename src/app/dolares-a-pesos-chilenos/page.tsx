import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentValues } from '@/lib/api/current-values';
import { formatCLP } from '@/lib/formatters';
import { getCalculatorBySlug } from '@/data/calculators';
import EmbeddedCalculator from '@/components/calculator/EmbeddedCalculator';
import { ValuesProvider } from '@/lib/context/ValuesContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import DolarHistory from './DolarHistory';

export const revalidate = 3600;
const UPDATED = '2026-11-30';
const fmtDate = (iso?: string) => iso ? iso.slice(0, 10).split('-').reverse().join('-') : '30-11-2026';
const money = (n: number) => formatCLP(Math.round(n));

export async function generateMetadata(): Promise<Metadata> {
  const v = await getCurrentValues();
  const d = fmtDate(v.dates.dolar ?? v.values.updatedAt);
  return {
    title: `Dólar hoy en Chile: ${money(v.values.dolar.observado)} (${d})`,
    description: `Dólar observado hoy en Chile: ${money(v.values.dolar.observado)} según la última fuente disponible. Convierte dólares a pesos chilenos y revisa tabla rápida e historial.`,
    alternates: { canonical: '/dolares-a-pesos-chilenos' },
  };
}

const faqs = [
  { question: '¿Cuánto está el dólar hoy en Chile?', answer: 'El valor publicado arriba corresponde al dólar observado más reciente disponible en la fuente de datos del sitio. El Banco Central lo publica para fines estadísticos y puede diferir del precio de compra o venta de bancos y casas de cambio.' },
  { question: '¿Dólar observado y dólar venta son lo mismo?', answer: 'No. El dólar observado es una referencia estadística del Banco Central. El dólar venta es el precio al que una institución vende divisas e incluye spread, comisiones y condiciones comerciales.' },
  { question: '¿Cómo convierto dólares a pesos chilenos?', answer: 'Multiplica los dólares por el valor del tipo de cambio. Por ejemplo, a $900 por dólar, US$100 equivalen a $90.000. La calculadora de esta página hace la conversión con el valor vigente.' },
];

export default async function DolaresPesosPage() {
  const v = await getCurrentValues();
  const calc = getCalculatorBySlug('calculadora-conversor-divisas');
  const dolar = v.values.dolar.observado;
  const fecha = fmtDate(v.dates.dolar ?? v.values.updatedAt);
  const quick = [1, 10, 50, 100, 500, 1000];
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={[
        webPageSchema({ name: `Dólar hoy en Chile: ${money(dolar)}`, description: 'Conversor de dólares a pesos chilenos con dólar observado actualizado.', url: '/dolares-a-pesos-chilenos', dateModified: UPDATED, breadcrumb: [{ name: 'Inicio', path: '/' }, { name: 'Dólares a pesos chilenos', path: '/dolares-a-pesos-chilenos' }] }),
        breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Dólares a pesos chilenos', path: '/dolares-a-pesos-chilenos' }]),
        faqPageSchema(faqs),
      ]} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Dólares a pesos chilenos' }]} />
      <header className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Dólar hoy en Chile: {money(dolar)}</h1>
        <p className="mt-3 text-lg text-slate-700">El dólar observado más reciente disponible es <strong>{money(dolar)}</strong> por dólar, publicado con fecha {fecha}; úsalo como referencia y verifica el precio final de tu banco o casa de cambio antes de operar.</p>
        <p className="mt-2 text-sm text-slate-500">Actualizado el {fecha}. Fuente principal: Banco Central de Chile; respaldos documentados del sitio.</p>
      </header>
      <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <h2 className="text-xl font-bold">Tabla rápida de dólares a pesos chilenos</h2>
        <div className="mt-3 overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Dólares</th><th>Pesos chilenos aprox.</th></tr></thead><tbody>
          {quick.map((n) => <tr key={n} className="border-b"><td className="py-2">US${n.toLocaleString('es-CL')}</td><td>{money(n*dolar)}</td></tr>)}
        </tbody></table></div>
      </section>
      {calc ? <ValuesProvider><EmbeddedCalculator calculator={calc} /></ValuesProvider> : null}
      <section className="prose prose-slate mt-8 max-w-none">
        <h2>Historial reciente del dólar observado</h2>
        <DolarHistory />
        <h2>Euro a pesos chilenos</h2>
        <p>El euro observado de referencia es <strong>{money(v.values.euro)}</strong>. El conversor embebido también permite convertir euros a pesos chilenos y pesos a euros con el valor vigente.</p>
        <h2>Preguntas frecuentes</h2>
        {faqs.map((f) => <section key={f.question}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
        <p>También puedes abrir la <Link href="/calculadoras/calculadora-conversor-divisas">calculadora conversor de divisas</Link> completa, estimar el IVA y arancel de <Link href="/calculadoras/calculadora-compras-internacionales">compras internacionales en Temu, AliExpress, Shein o Amazon</Link>, consultar el <Link href="/valor-bencina-hoy">valor de la bencina hoy en Chile</Link> o insertar el <Link href="/widget">widget gratuito de indicadores (UF, UTM y dólar)</Link> en tu sitio web.</p>
      </section>
    </div>
  );
}

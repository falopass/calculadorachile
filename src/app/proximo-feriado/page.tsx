import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import CuentasRegresivas from '../utilidades/_components/CuentasRegresivas';
import InternalResourceLinks from '@/components/seo/InternalResourceLinks';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { fechaLarga, diaSemana, GOB_FERIADOS_2026, type Feriado } from '@/lib/feriados';
import { getMesData, mesSlug, mesesDisponibles } from '@/lib/meses';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 3600;

const hoyISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

function proximo(): Feriado | null {
  const hoy = hoyISO();
  // Usa el calendario mensual ya consolidado: 2026 verificado por gob.cl y
  // 2027 solo en sus entradas `verificado`. Nunca muestra una fecha pasada.
  return mesesDisponibles
    .flatMap((ref) => getMesData(ref).feriados)
    .filter((f) => f.fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))[0] ?? null;
}

export async function generateMetadata() {
  const f = proximo();
  if (!f) {
    return buildPageMetadata({
      path: '/proximo-feriado',
      title: 'Próximo feriado en Chile',
      description: 'Calendario oficial de feriados en actualización. Revisa las normas y la fuente primaria.',
      noIndex: true,
    });
  }
  const dias = Math.max(0, Math.round((Date.parse(`${f.fecha}T00:00:00Z`) - Date.parse(`${hoyISO()}T00:00:00Z`)) / 86_400_000));
  const title = `Próximo feriado: ${f.nombre} (${dias} días)`.slice(0, 60);
  return buildPageMetadata({
    path: '/proximo-feriado',
    title,
    description: `El próximo feriado nacional es ${f.nombre}, ${fechaLarga(f.fecha)}. Cuenta regresiva, norma legal y calendario oficial de Chile.`,
    modifiedTime: new Date().toISOString(),
  });
}

export default function ProximoFeriadoPage() {
  const f = proximo();
  const hoy = hoyISO();
  if (!f) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Próximo feriado' }]} />
        <h1 className="mt-6 text-3xl font-bold text-neutral-900">Próximo feriado en Chile</h1>
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">No hay una fecha futura verificada en el calendario publicado. Revisa la fuente oficial antes de citar un feriado.</p>
      </main>
    );
  }
  const dias = Math.max(0, Math.round((Date.parse(`${f.fecha}T00:00:00Z`) - Date.parse(`${hoy}T00:00:00Z`)) / 86_400_000));
  const month = Number(f.fecha.slice(5, 7));
  const year = Number(f.fecha.slice(0, 4));
  const mesPath = `/mes/${mesSlug(year, month)}`;
  const todosFeriados = mesesDisponibles.flatMap((ref) => getMesData(ref).feriados);
  const feriadoHoy = todosFeriados.find((x) => x.fecha === hoy) ?? null;
  const hoyDate = new Date(`${hoy}T12:00:00Z`);
  const dayOfWeek = hoyDate.getUTCDay(); // 0=dom, 1=lun
  const daysToNextMonday = dayOfWeek === 1 ? 0 : (8 - dayOfWeek) % 7;
  const lunesISO = new Date(hoyDate.getTime() + daysToNextMonday * 86_400_000).toISOString().slice(0, 10);
  const feriadoLunes = todosFeriados.find((x) => x.fecha === lunesISO) ?? null;

  const answer = `El próximo feriado nacional en Chile es ${f.nombre}, el ${diaSemana(f.fecha)} ${fechaLarga(f.fecha)}; faltan ${dias} días.`;
  const respuestaHoy = feriadoHoy
    ? `Sí: hoy (${fechaLarga(hoy)}) es feriado nacional en Chile (${feriadoHoy.nombre}, ${feriadoHoy.norma}). ${feriadoHoy.irrenunciable ? 'Es feriado irrenunciable para el comercio (Ley 19.973).' : 'No es feriado irrenunciable para el comercio.'}`
    : `No: hoy (${fechaLarga(hoy)}) no es feriado nacional ni feriado irrenunciable en Chile. El próximo feriado es ${f.nombre} (${diaSemana(f.fecha)} ${fechaLarga(f.fecha)}).`;
  const respuestaLunes = feriadoLunes
    ? `Sí: el lunes ${fechaLarga(lunesISO)} es feriado nacional en Chile (${feriadoLunes.nombre}). ${feriadoLunes.irrenunciable ? 'Es irrenunciable para el comercio.' : 'No es irrenunciable.'}`
    : `No: el lunes ${fechaLarga(lunesISO)} no es feriado nacional en Chile. El próximo feriado oficial es ${f.nombre}, el ${diaSemana(f.fecha)} ${fechaLarga(f.fecha)}.`;

  const faqs = [
    { question: '¿Cuál es el próximo feriado en Chile?', answer },
    { question: '¿Hoy es feriado o feriado irrenunciable en Chile?', answer: respuestaHoy },
    { question: '¿El lunes es feriado en Chile?', answer: respuestaLunes },
    {
      question: '¿Cómo se pagan los feriados en Chile?',
      answer:
        'Si tu jornada incluye domingos y festivos (art. 38 del Código del Trabajo), trabajar un feriado genera un día de descanso compensatorio en la semana; las horas extraordinarias trabajadas en festivo se pagan con al menos 50% de recargo (y el comercio en días domingo tiene recargo legal de 30% sobre el valor hora base). En feriados irrenunciables el comercio no puede operar salvo excepciones legales.',
    },
    { question: '¿De dónde sale esta fecha?', answer: `La fecha se construye desde la normativa citada (${f.norma}) y el calendario oficial disponible; no es una fecha estimada.` },
    { question: '¿Es irrenunciable para el comercio?', answer: f.irrenunciable ? 'Sí. La Ley 19.973 lo señala como feriado irrenunciable para trabajadores del comercio.' : 'No aparece como irrenunciable para trabajadores del comercio según la Ley 19.973.' },
  ];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd data={[
        webPageSchema({ url: absoluteUrl('/proximo-feriado'), name: 'Próximo feriado en Chile', description: answer, dateModified: hoy, breadcrumb: [{ name: 'Inicio', path: '/' }, { name: 'Próximo feriado' }], speakableSelectors: ['#respuesta-directa'] }),
        breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Próximo feriado' }]),
        faqPageSchema(faqs),
      ]} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Próximo feriado' }]} />
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-primary">Calendario oficial</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">Próximo feriado en Chile</h1>
      <p id="respuesta-directa" className="mt-4 text-lg leading-8 text-neutral-700">{answer}</p>
      <DisclaimerYMYL organismo="la Dirección del Trabajo y las normas legales citadas" className="mt-3" />
      <section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Cuenta regresiva</p>
            <p className="mt-2 text-6xl font-bold text-neutral-950">{dias}</p>
            <p className="text-sm text-neutral-600">{dias === 1 ? 'día' : 'días'} restantes</p>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-700">
            <p><strong className="text-neutral-900">Fecha:</strong> {fechaLarga(f.fecha)}</p>
            <p className="mt-1"><strong className="text-neutral-900">Norma:</strong> {f.norma}</p>
            <p className="mt-1"><strong className="text-neutral-900">Estado:</strong> fecha verificada</p>
            <a href={f.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex font-semibold text-primary underline underline-offset-4">Ver fuente legal</a>
          </div>
        </div>
      </section>
      <section className="mt-8 rounded-3xl bg-neutral-50 p-6">
        <h2 className="text-xl font-bold text-neutral-900">Calendario del mes</h2>
        <p className="mt-2 text-neutral-700">Revisa todos los feriados, vencimientos y datos económicos de este mes en la página mensual.</p>
        <Link href={mesPath} className="mt-4 inline-flex rounded-full bg-primary px-5 py-3 font-semibold text-white">Ver feriados del mes</Link>
        <a href={GOB_FERIADOS_2026} target="_blank" rel="noopener noreferrer" className="ml-4 inline-flex font-semibold text-primary underline underline-offset-4">Calendario oficial</a>
      </section>
      <InternalResourceLinks
        links={[
          {
            href: '/guias/feriados-chile-2027',
            label: 'Feriados 2027 en Chile (calendario e irrenunciables)',
            description: 'Lista completa de feriados 2027, fines de semana largos, julio, agosto y normas legales.',
          },
          {
            href: '/guias/calendario-2027-chile',
            label: 'Calendario 2027 Chile para imprimir',
            description: 'Vista de los 12 meses con feriados y enlace a cada página mensual.',
          },
          {
            href: '/mes',
            label: 'Calendario mes a mes',
            description: 'Revisa todos los feriados, UF, UTM y vencimientos del mes.',
          },
          {
            href: '/calculadoras/calculadora-trabajo-en-feriado',
            label: 'Trabajo en feriado',
            description: 'Calcula el pago o descanso compensatorio por trabajar un festivo.',
          },
          {
            href: '/calculadoras/calculadora-feriado-progresivo',
            label: 'Feriado progresivo',
            description: 'Estima días adicionales por antigüedad y el feriado base según zona.',
          },
        ]}
        title="Calculadoras y calendario relacionado"
        description="Usa la fecha para revisar descanso, remuneraciones y planificación mensual."
        className="mt-10"
      />
      <CuentasRegresivas />

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-neutral-900">Preguntas frecuentes</h2>
        <div className="mt-4 space-y-4">{faqs.map((faq) => <details key={faq.question} className="rounded-2xl border border-neutral-200 bg-white p-5"><summary className="cursor-pointer font-semibold text-neutral-900">{faq.question}</summary><p className="mt-3 leading-7 text-neutral-700">{faq.answer}</p></details>)}</div>
      </section>
    </main>
  );
}

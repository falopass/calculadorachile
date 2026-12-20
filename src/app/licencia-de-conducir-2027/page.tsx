import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { PORTALES_LICENCIA } from '@/lib/q1-2027/licencia-conducir';
import { buildPageMetadata } from '@/lib/seo/metadata';
import LicenciaConducirClient from './LicenciaConducirClient';

const ficha = {
  path: '/licencia-de-conducir-2027',
  title: 'Renovar licencia de conducir en Chile 2027',
  tituloVisible: '¿Cuándo vence tu licencia de conducir y cuánto cuesta renovarla en 2027?',
  description:
    'Verifica la prórroga de tu licencia de conducir, estima el costo en pesos y revisa los exámenes y dónde sacar hora para renovar clases B, C y A1 a A5.',
  organismo: 'el Ministerio de Transportes y la Dirección de Tránsito municipal',
  vigencia: 'Prórrogas revisadas al 19 de diciembre de 2026 · Chile, Ley 21.806, artículo 120.',
  fuentes: [
    { label: 'BCN · Ley 21.806, artículo 120', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1221118' },
    { label: 'BCN · Ley 21.579', href: 'https://www.bcn.cl/leychile/navegar?idLey=21579' },
    { label: 'BCN · Ley de Tránsito, artículo 19', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469' },
    {
      label: 'ChileAtiende · Renovación y prórrogas',
      href: 'https://www.chileatiende.gob.cl/fichas/20592-licencias-de-conducir',
    },
    {
      label: 'CONASET · Licencias A1 y A2 antiguas',
      href: 'https://mejoresconductores.conaset.cl/DudasFrecuentes/LicenciaClaseAantiguas/',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function LicenciaConducirPage() {
  return (
    <Pagina ficha={ficha}>
      <LicenciaConducirClient />
      <section className="max-w-3xl space-y-3 leading-relaxed">
        <h2 className="text-2xl font-bold">¿Qué prórrogas llegan a 2027?</h2>
        <p>
          Si tu licencia vence el 15 de diciembre de 2026, los seis meses adicionales te dan hasta
          el 15 de junio de 2027. La extensión opera automáticamente. Si la fecha original ya es
          de 2027, el artículo 120 de la Ley 21.806 no agrega meses.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Vencimiento en 2023 o 2024. La Ley 21.579 otorgó un año adicional.</li>
          <li>Vencimiento en 2025. El plazo se extiende hasta el 31 de diciembre de 2026.</li>
          <li>Vencimiento en 2026. Cuenta seis meses desde la fecha impresa.</li>
        </ul>
        <p>
          Ingresa siempre la fecha original. El cálculo considera el plazo general y no verifica
          suspensiones, restricciones médicas ni resoluciones judiciales.
        </p>
        <h2 className="text-2xl font-bold">Exámenes y documentos para renovar</h2>
        <p>
          El control habitual es cada seis años para B y C y cada cuatro para las profesionales
          A1 a A5. Lleva tu cédula y licencia anterior. Confirma si debes presentar antecedentes
          o acreditar domicilio. Además del control médico y psicotécnico, las A1 y A2 obtenidas
          antes del 8 de marzo de 1997 requieren examen teórico.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Dónde sacar hora y consultar la tarifa</h2>
        <p className="max-w-3xl leading-relaxed">
          Cada municipalidad fija sus derechos. Por ejemplo, Maipú publica 0,50 UTM para el
          control ordinario de B o C y cobra la fotografía aparte. Revisa el canal de reserva
          antes de ir. Maipú indica que la solicitud de hora es presencial.
        </p>
        <ul className="grid grid-cols-2 gap-x-3 sm:grid-cols-4">
          {PORTALES_LICENCIA.map(([nombre, href]) => (
            <li key={href}>
              <a href={href} className={claseEnlace + ' py-3'}>{nombre}</a>
            </li>
          ))}
        </ul>
      </section>
      <Tarjetas enlaces={[
        {
          href: '/guias/licencia-de-conducir-chile-2027-renovacion-prorroga-clases',
          label: 'Guía de renovación, prórroga y clases de licencia',
        },
        { href: '/permiso-circulacion', label: 'Permiso de circulación por comuna' },
        { href: '/revision-tecnica', label: 'Calendario de revisión técnica' },
      ]} />
    </Pagina>
  );
}

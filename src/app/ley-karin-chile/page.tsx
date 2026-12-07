import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, claseEnlace } from '@/app/tramites/_components/pagina';
import CalculadoraKarin from './calculadora';

const dt = 'https://dt.gob.cl/portal/1626/w3-propertyname-2558.html';
const ficha = {
  path: '/ley-karin-chile',
  title: 'Ley Karin en Chile: plazos de denuncia',
  description:
    'Calcula días hábiles de derivación e investigación de acoso laboral, sexual y violencia en el trabajo bajo la Ley 21.643.',
  organismo: 'la Dirección del Trabajo',
  vigencia: 'Ley 21.643 vigente desde el 1 de agosto de 2024',
  padres: [{ href: '/tramites', label: 'Trámites' }],
  fuentes: [
    { label: 'Dirección del Trabajo · Ley Karin', href: dt },
    {
      label: 'Dirección del Trabajo · Cómputo de días hábiles',
      href: 'https://www.dt.gob.cl/legislacion/1624/w3-propertyvalue-174920.html',
    },
    {
      label: 'SUSESO · Reglamento de investigación',
      href: 'https://www.suseso.gob.cl/605/w3-article-733662.html',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function LeyKarinPage() {
  return (
    <Pagina ficha={ficha}>
      <CalculadoraKarin />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          La <strong>Ley Karin (Ley 21.643)</strong> obliga a prevenir, investigar y sancionar el
          acoso laboral (incluso por un solo acto grave), el acoso sexual y la violencia en el
          trabajo ejercida por terceros ajenos a la empresa, como clientes o usuarios. Al recibir
          una denuncia, el empleador debe aplicar medidas de resguardo inmediatas y tiene{' '}
          <strong>3 días hábiles</strong> para derivarla a la Inspección del Trabajo o informar el
          inicio de una investigación interna.
        </p>
        <p>
          Conforme al Decreto N.° 21 y la doctrina de la Dirección del Trabajo, estos plazos se
          cuentan en <strong>días hábiles administrativos</strong> (lunes a viernes, excluyendo
          sábados, domingos y festivos). Tanto la investigación interna como el pronunciamiento de
          la DT cuentan con un límite de <strong>30 días hábiles</strong>. Si el empleador deriva la
          denuncia, el plazo de investigación de la DT se cuenta desde la recepción de esa
          derivación en el servicio, no desde la recepción inicial en la empresa. Recibido el
          pronunciamiento (o vencido el plazo de la DT), el empleador dispone de{' '}
          <strong>15 días corridos</strong> para aplicar las medidas o sanciones que correspondan.
        </p>
        <p>
          La calculadora descuenta automáticamente los feriados nacionales de 2026 y 2027. Si tu
          región tiene un festivo local (como el 7 de junio en Arica o el 20 de agosto en Chillán y
          Chillán Viejo), agrégalo en el campo de feriados adicionales.
        </p>
      </div>
      <section aria-labelledby="protocolo" className="max-w-3xl">
        <h2 id="protocolo" className="mb-2 text-2xl font-semibold">
          Checklist básico del protocolo
        </h2>
        <ul className="space-y-1">
          {[
            'Recibir la denuncia (verbal o escrita) y entregar copia o comprobante fechado a la persona denunciante.',
            'Adoptar medidas de resguardo inmediatas y proporcionales (separación de espacios, cambio de turno o teletrabajo) y derivar a atención psicológica temprana en la mutualidad.',
            'Dentro de 3 días hábiles, definir si se investiga internamente o se deriva a la Inspección del Trabajo, resguardando confidencialidad e imparcialidad.',
            'Al cerrar la investigación interna, remitir el informe y conclusiones a la DT dentro de 2 días hábiles y esperar su pronunciamiento antes de aplicar sanciones.',
          ].map((paso) => (
            <li key={paso}>
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="h-5 w-5 shrink-0 accent-blue-700" />
                {paso}
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="denuncia" className="max-w-3xl">
        <h2 id="denuncia" className="mb-2 text-2xl font-semibold">
          Dónde y cómo denunciar
        </h2>
        <p className="leading-relaxed">
          Puedes denunciar directamente ante tu empleador, de forma presencial en cualquier
          Inspección del Trabajo o en línea con ClaveÚnica en{' '}
          <a className={claseEnlace} href={dt}>
            MiDT · Denuncias y Solicitudes
          </a>
          . Si trabajas en el sector público o municipal, rigen los sumarios y canales internos de
          tu servicio y la Contraloría General de la República.
        </p>
      </section>
      <section aria-labelledby="faq-karin" className="max-w-3xl">
        <h2 id="faq-karin" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre Ley Karin
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Basta un solo episodio para denunciar acoso laboral?
          </summary>
          <p className="mt-2 leading-relaxed">
            Sí. La Ley 21.643 eliminó el requisito de reiteración: una sola conducta grave de
            agresión u hostigamiento que menoscabe, maltrate o humille a una persona trabajadora ya
            puede denunciarse como acoso laboral.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Los 30 días de investigación son hábiles o corridos?
          </summary>
          <p className="mt-2 leading-relaxed">
            Son 30 días hábiles (lunes a viernes, sin contar sábados, domingos ni festivos), de
            acuerdo con el reglamento del Decreto N.° 21 y los dictámenes de la Dirección del
            Trabajo. En cambio, el plazo final del empleador para ejecutar las medidas tras el
            pronunciamiento de la DT es de 15 días corridos.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué ocurre si la denuncia involucra a un gerente o al propio empleador?
          </summary>
          <p className="mt-2 leading-relaxed">
            Cuando la persona denunciada tiene facultades de representación o administración que
            comprometan la imparcialidad interna, la denuncia debe derivarse a la Inspección del
            Trabajo (o presentarse directamente ante ella) para que realice la investigación.
          </p>
        </details>
      </section>
    </Pagina>
  );
}

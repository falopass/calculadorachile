import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, claseEnlace } from '@/app/tramites/_components/pagina';
import { SELLO_VERDE, SIN_SELLO } from '@/lib/movilidad/movilidad';
import { VerificadorRestriccion } from '@/app/movilidad/herramientas';

const mtt = 'https://mtt.gob.cl/restriccion-vehicular-2026/';
const ficha = {
  path: '/restriccion-vehicular-santiago',
  title: 'Restricción vehicular Santiago 2027: calendario y dígitos',
  description:
    'Revisa si hay restricción vehicular hoy en Santiago, calendario por dígito de patente (mayo a agosto), multas y perímetro Anillo Américo Vespucio.',
  organismo: 'el Ministerio de Transportes y Telecomunicaciones',
  vigencia: 'Referencia temporada 2026 (1 mayo–31 agosto) · Calendario 2027 pendiente de resolución MTT',
  padres: [{ href: '/movilidad', label: 'Movilidad' }],
  fuentes: [
    { href: mtt, label: 'MTT · Restricción vehicular (ref. 2026)' },
    {
      href: 'https://www.bcn.cl/leychile/Navegar/imprimir?idNorma=1223662&idVersion=2026-04-30',
      label: 'BCN · Resolución Exenta 1698',
    },
    { href: 'https://airerm.mma.gob.cl/calendario/', label: 'MMA · Calendario ambiental' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function RestriccionPage() {
  return (
    <Pagina ficha={ficha}>
      <aside className="rounded-lg border-l-4 border-amber-600 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>Estado 2027:</strong> el calendario oficial de la restricción vehicular 2027 se
        publica habitualmente a fines de abril por el MTT. La tabla y el verificador muestran la
        última resolución oficial vigente (temporada 2026, 1 de mayo al 31 de agosto) como
        referencia.
      </aside>
      <VerificadorRestriccion />
      <section aria-labelledby="calendario">
        <h2 id="calendario" className="mb-3 text-2xl font-semibold">
          Calendario permanente para automóviles
        </h2>
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="p-2">
                Día
              </th>
              <th scope="col" className="p-2">
                Sello verde anterior a septiembre de 2011
              </th>
              <th scope="col" className="p-2">
                Sin sello, fuera del anillo
              </th>
            </tr>
          </thead>
          <tbody>
            {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map((dia, i) => (
              <tr key={dia} className="border-b border-slate-200">
                <th scope="row" className="p-2 font-medium">
                  {dia}
                </th>
                <td className="p-2">{SELLO_VERDE[i].join(', ')}</td>
                <td className="p-2">{SIN_SELLO[i].join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 max-w-3xl leading-relaxed">
          Rige de <strong>lunes a viernes (excepto festivos), entre 07:30 y 21:00 horas</strong>, en
          toda la provincia de Santiago más las comunas de Puente Alto y San Bernardo. Los vehículos
          sin sello verde tienen prohibición total dentro del anillo Américo Vespucio de lunes a
          viernes, sin importar el dígito; fuera del anillo siguen el calendario de 4 dígitos
          diarios. Las motocicletas inscritas antes del 1 de septiembre de 2010 siguen el calendario
          de sello verde, y las anteriores a 2002 el de sin sello.
        </p>
      </section>
      <section aria-labelledby="excepciones" className="max-w-3xl">
        <h2 id="excepciones" className="mb-2 text-2xl font-semibold">
          Excepciones principales y episodios críticos
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
          <li>
            <strong>Autos catalíticos más nuevos:</strong> los vehículos con sello verde inscritos
            desde el 1 de septiembre de 2011 en adelante no tienen restricción permanente.
          </li>
          <li>
            <strong>Cero emisiones y servicios esenciales:</strong> quedan exentos vehículos
            eléctricos o híbridos con recarga exterior, vehículos de emergencia (ambulancias,
            Bomberos, Carabineros, PDI), transporte público, transporte escolar autorizado y
            vehículos acreditados para personas con discapacidad (con trámite vigente en el MTT).
          </li>
          <li>
            <strong>Preemergencia y Emergencia Ambiental:</strong> cuando la autoridad decreta un
            episodio crítico de contaminación, se suman restricciones adicionales (principalmente a
            vehículos de carga y motos anteriores a 2010, o dígitos extra según la resolución del
            día). Revisa siempre el{' '}
            <a className={claseEnlace} href={mtt}>
              calendario y las excepciones oficiales del MTT
            </a>
            .
          </li>
        </ul>
      </section>
      <section aria-labelledby="faq-restriccion" className="max-w-3xl">
        <h2 id="faq-restriccion" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cuál es la multa por circular con restricción vehicular en Santiago?
          </summary>
          <p className="mt-2 leading-relaxed">
            La infracción se fiscaliza mediante cámaras automatizadas y controles de Carabineros e
            inspectores del MTT, y conlleva una multa entre <strong>1 y 1,5 UTM</strong> en el
            Juzgado de Policía Local.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Aplica restricción en feriados o fines de semana?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. La restricción vehicular permanente rige solo de lunes a viernes hábiles entre el 1
            de mayo y el 31 de agosto. Sábados, domingos y festivos nacionales quedan libres de la
            restricción permanente.
          </p>
        </details>
      </section>
    </Pagina>
  );
}

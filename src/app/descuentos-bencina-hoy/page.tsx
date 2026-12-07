import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  DESCUENTOS_BENCINA_VIGENCIA,
  DIAS_SEMANA,
  FUENTES_DESCUENTOS_BENCINA,
  MARCAS_BENCINA,
  descuentosDelDia,
  diaSemanaDesdeIso,
  type DescuentoBencina,
} from '@/data/descuentos-bencina';
import PaginaUtilidad, { hoyIsoChile } from '../utilidades/_components/PaginaUtilidad';

export const revalidate = 3600;

const PATH = '/descuentos-bencina-hoy';

function vigente(hoy: string): boolean {
  return hoy >= DESCUENTOS_BENCINA_VIGENCIA.desde && hoy <= DESCUENTOS_BENCINA_VIGENCIA.hasta;
}

function mesVigencia(): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${DESCUENTOS_BENCINA_VIGENCIA.desde}T12:00:00Z`));
}

export function generateMetadata() {
  const hoy = hoyIsoChile();
  const dia = DIAS_SEMANA.find((d) => d.id === diaSemanaDesdeIso(hoy))?.nombre ?? '';
  const mejores = descuentosDelDia(diaSemanaDesdeIso(hoy));
  const top = mejores[0];
  const estaVigente = vigente(hoy);
  return buildPageMetadata({
    path: PATH,
    // Fuera de la vigencia de la matriz no se promete «hoy»: la página queda
    // indexable con aviso visible de que las promociones pueden haber cambiado.
    title: (estaVigente ? `Descuentos en bencina hoy ${dia.toLowerCase()}: Copec, Shell, Aramco` : 'Descuentos en bencina por día: Copec, Shell, Aramco').slice(0, 60),
    description: `Descuentos en bencina de hoy ${dia.toLowerCase()} por banco y app en Copec, Shell y Aramco${
      top ? `: hasta ${top.descuento.toLowerCase()} con ${top.entidad} en ${top.marca}` : ''
    }. Calendario semanal de ${mesVigencia()} con topes y condiciones.`.slice(0, 160),
    keywords: ['descuentos bencina hoy', 'descuento bencina', 'copec descuento hoy', 'shell descuento', 'aramco descuento'],
  });
}

function TablaDescuentos({ filas }: { filas: DescuentoBencina[] }) {
  if (filas.length === 0) return <p className="text-sm text-neutral-600">Sin descuentos informados para este día.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
            <th scope="col" className="px-3 py-2 font-semibold">Bencinera</th>
            <th scope="col" className="px-3 py-2 font-semibold">Banco o app</th>
            <th scope="col" className="px-3 py-2 font-semibold">Descuento</th>
            <th scope="col" className="px-3 py-2 font-semibold">Condiciones</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((d) => (
            <tr key={`${d.marca}-${d.entidad}-${d.dias.join('')}`} className="border-b border-neutral-100 align-top">
              <td className="px-3 py-2 font-semibold text-neutral-900">{d.marca}</td>
              <td className="px-3 py-2">{d.entidad}</td>
              <td className="px-3 py-2 font-semibold text-neutral-900">{d.descuento}</td>
              <td className="px-3 py-2 text-neutral-600">{d.condiciones}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  const hoy = hoyIsoChile();
  const diaHoy = diaSemanaDesdeIso(hoy);
  const nombreHoy = DIAS_SEMANA.find((d) => d.id === diaHoy)?.nombre ?? '';
  const deHoy = descuentosDelDia(diaHoy);
  const estaVigente = vigente(hoy);
  const top = deHoy[0];

  const respuesta = estaVigente
    ? `Hoy ${nombreHoy.toLowerCase()} hay ${deHoy.length} descuentos en bencina en Copec, Shell y Aramco${
        top ? `; el mayor es ${top.descuento.toLowerCase()} con ${top.entidad} en ${top.marca}` : ''
      }. Revisa topes y medio de pago antes de cargar.`
    : `La matriz de descuentos corresponde a ${mesVigencia()} y puede haber cambiado. Confirma en la app de cada bencinera antes de cargar.`;

  const faqs = [
    { question: '¿Qué descuentos en bencina hay hoy?', answer: respuesta },
    ...MARCAS_BENCINA.map((m) => {
      const lista = descuentosDelDia(diaHoy, m);
      return {
        question: `¿Qué descuento hay hoy en ${m}?`,
        answer: lista.length
          ? `Hoy ${nombreHoy.toLowerCase()} en ${m}: ${lista.map((d) => `${d.entidad} (${d.descuento.toLowerCase()})`).join('; ')}.`
          : `No hay descuentos informados en ${m} para hoy ${nombreHoy.toLowerCase()}.`,
      };
    }),
    {
      question: '¿Los descuentos se pueden combinar?',
      answer:
        'Por lo general no: cada promoción se aplica pagando con un medio específico y tiene topes de litros, de monto o de cargas al mes. Revisa las bases de cada banco o app.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Bencina hoy', path: '/valor-bencina-hoy' }, { name: 'Descuentos en bencina' }]}
      eyebrow="Movilidad"
      titulo={`Descuentos en bencina hoy ${nombreHoy.toLowerCase()}`}
      respuesta={respuesta}
      dateModified={DESCUENTOS_BENCINA_VIGENCIA.revisado}
      organismo="cada banco, app y bencinera en sus bases de promoción"
      fuentes={FUENTES_DESCUENTOS_BENCINA.map((f) => ({ name: f.nombre, url: f.url }))}
      enlaces={[
        { href: '/valor-bencina-hoy', label: 'Precio de la bencina hoy', description: 'Precio promedio por región según la CNE.' },
        { href: '/calculadoras/calculadora-costo-viaje', label: 'Costo de un viaje en auto', description: 'Bencina y peajes según distancia y rendimiento.' },
        { href: '/calculadoras/calculadora-costo-mensual-auto', label: 'Costo mensual del auto', description: 'Combustible, seguro, permiso y mantención.' },
      ]}
      enlacesTitulo="Movilidad"
      faqs={faqs}
      despues={
        <section aria-labelledby="semana-bencina">
          <h2 id="semana-bencina" className="text-2xl font-bold text-neutral-900">
            Descuentos por día de la semana ({mesVigencia()})
          </h2>
          <div className="mt-4 space-y-6">
            {DIAS_SEMANA.filter((d) => d.id !== diaHoy).map((d) => (
              <div key={d.id}>
                <h3 className="mb-2 font-semibold text-neutral-900">{d.nombre}</h3>
                <TablaDescuentos filas={descuentosDelDia(d.id)} />
              </div>
            ))}
          </div>
        </section>
      }
    >
      {!estaVigente ? (
        <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          Esta información corresponde a {mesVigencia()}. Las promociones cambian cada mes: verifica en la app de tu banco o bencinera.
        </p>
      ) : null}
      <section aria-labelledby="bencina-hoy">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="bencina-hoy" className="text-xl font-bold text-neutral-900">
            Hoy, {nombreHoy.toLowerCase()}
          </h2>
          <span className="inline-flex rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold capitalize text-neutral-700">
            Vigencia: {mesVigencia()}
          </span>
        </div>
        <p className="mb-3 text-sm text-neutral-600">
          Los descuentos cambian cada mes y no son acumulables entre sí. Revisa en la columna de condiciones si exigen pagar desde la app de la bencinera (App Copec, MiCopiloto/Shell o Aramco), el tope en pesos o litros y la cantidad de cargas permitidas al mes.
        </p>
        <TablaDescuentos filas={deHoy} />
        <p className="mt-2 text-xs text-neutral-500">
          Matriz vigente del {DESCUENTOS_BENCINA_VIGENCIA.desde} al {DESCUENTOS_BENCINA_VIGENCIA.hasta} · revisado el {DESCUENTOS_BENCINA_VIGENCIA.revisado}.
        </p>
      </section>
    </PaginaUtilidad>
  );
}

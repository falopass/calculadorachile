import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { TARIFAS_METRO } from '@/lib/movilidad/movilidad';
import { Pagina } from '@/app/tramites/_components/pagina';
import { SimuladorMetro } from '../herramientas';

const ficha = {
  path: '/movilidad/tarifa-metro-bip',
  title: 'Tarifa Metro y bip!: calculadora mensual',
  description:
    'Calcula tu gasto mensual de Metro, bus y Tren Nos por horario, tarifa preferencial o tope Dale QR.',
  organismo: 'Red Movilidad',
  vigencia: 'Tarifas consultadas el 7 de diciembre de 2026',
  padres: [{ href: '/movilidad', label: 'Movilidad' }],
  fuentes: [
    {
      href: 'https://www.red.cl/tarifas-y-recargas/conoce-las-tarifas/',
      label: 'Red Movilidad · Tarifas y horarios',
    },
    {
      href: 'https://www.red.cl/daleqr/Dale-QR---Preguntas-Frecuentes.html',
      label: 'Red Movilidad · Dale QR',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function TarifaMetroPage() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorMetro />
      <section aria-labelledby="tarifas" className="max-w-3xl">
        <h2 id="tarifas" className="mb-3 text-2xl font-semibold">
          Horarios y tarifas vigentes Red Movilidad y Metro
        </h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>
            <strong>Horario Punta</strong> (lunes a viernes, 07:00–08:59 y 18:00–19:59):{' '}
            {formatCLP(TARIFAS_METRO.punta)} en Metro y Tren Nos.
          </li>
          <li>
            <strong>Horario Valle</strong> (lunes a viernes, 09:00–17:59 y 20:00–20:44; fines de
            semana y festivos todo el día): {formatCLP(TARIFAS_METRO.valle)}.
          </li>
          <li>
            <strong>Horario Bajo</strong> (lunes a viernes, 06:00–06:59 y 20:45–23:00):{' '}
            {formatCLP(TARIFAS_METRO.bajo)} en viajes solo Metro o Tren Nos.
          </li>
          <li>
            <strong>Buses Red</strong> (o combinación Metro horario Bajo + bus):{' '}
            {formatCLP(TARIFAS_METRO.bus)} tarifa adulta en todo horario.
          </li>
          <li>
            <strong>Tarifas rebajadas:</strong> TNE media y superior {formatCLP(TARIFAS_METRO.tne)}{' '}
            (TNE básica es gratuita), bip! Adulto Mayor integrada{' '}
            {formatCLP(TARIFAS_METRO.bipMayor)} (buses, Metro y Tren Nos) y TAM exclusiva de Metro{' '}
            {formatCLP(TARIFAS_METRO.tamMetro)}.
          </li>
        </ul>
        <p className="mt-3 leading-relaxed">
          Cada viaje integrado permite hasta dos transbordos (tres tramos en total) dentro de 120
          minutos pagando una sola tarifa (o la diferencia si pasas de bus a Metro en horario Punta o
          Valle).
        </p>
      </section>
      <section aria-labelledby="faq-metro" className="max-w-3xl">
        <h2 id="faq-metro" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre Dale QR y tarjeta bip!
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo se activa el tope mensual Dale QR de {formatCLP(TARIFAS_METRO.daleQr)}?
          </summary>
          <p className="mt-2 leading-relaxed">
            No necesitas inscribirte: basta pagar tus pasajes adultos con código QR asociado a tu
            RUT (desde la app Red Movilidad, BancoEstado, Mercado Pago u otra billetera habilitada).
            Al acumular {formatCLP(TARIFAS_METRO.daleQr)} dentro del mismo mes calendario, todos los
            viajes restantes de ese mes salen $0 (debes seguir validando tu QR en cada torniquete o
            bus).
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Sirve Dale QR si pago con tarjeta bip! física o TNE?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. El Monto Máximo Mensual Dale QR aplica únicamente a pagos adultos realizados con
            código QR personal. La tarjeta bip! física no acumula para el tope, y la TNE o tarjetas
            de adulto mayor ya tienen tarifa rebajada propia.
          </p>
        </details>
      </section>
    </Pagina>
  );
}

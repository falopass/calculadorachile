import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';

const ficha = {
  path: '/conaf',
  title: 'CONAF 2027: parques y brigadistas Chile',
  tituloVisible: 'CONAF en Chile 2027: Pases Parques Nacionales y Brigadistas Forestales',
  description:
    'Guía y herramientas CONAF 2027: planifica tu visita en pasesparques.cl con 20 parques verificados, reglas de gratuidad y mascotas, o simula sueldos y postulación a brigadistas.',
  organismo: 'la Corporación Nacional Forestal (CONAF)',
  vigencia: 'Normativa verificada al 8 de diciembre de 2026 · Tarifas 2027 según reajuste IPC oficial',
  fuentes: [
    { href: 'https://www.conaf.cl/', label: 'CONAF · Corporación Nacional Forestal' },
    { href: 'https://www.pasesparques.cl/', label: 'Pases Parques · Entradas Oficiales' },
    { href: 'https://www.empleospublicos.cl/', label: 'Empleos Públicos · Convocatorias' },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1195666',
      label: 'BCN · Ley N° 21.600 (SBAP — Áreas Protegidas)',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function ConafHubPage() {
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="herramientas-conaf" className="space-y-4">
        <h2 id="herramientas-conaf" className="text-2xl font-bold text-slate-900">
          Herramientas interactivas de CONAF 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/conaf/parques-nacionales',
              label: 'Pases Parques Nacionales 2027 (pasesparques.cl)',
              descripcion:
                'Planificador de grupo familiar (tickets de cortesía <=12 y >=60 años), regla de 48h en Sencillito, alerta mascotas Ley SBAP y directorio de 20 parques.',
            },
            {
              href: '/conaf/brigadistas',
              label: 'Brigadistas Forestales CONAF: sueldos y requisitos',
              descripcion:
                'Verificador de postulación nacional (Atacama a Magallanes) y simulador mensual con horas extraordinarias al 50%.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="reglas-criticas-conaf" className="space-y-4">
        <h2 id="reglas-criticas-conaf" className="text-2xl font-bold text-slate-900">
          Cuatro reglas críticas que debes conocer antes de visitar un parque o postular
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">
              1. Gratuidad con ticket digital obligatorio
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Niños y niñas hasta 12 años y personas mayores desde 60 años (chilenos o residentes)
              ingresan sin costo, pero deben emitir igualmente su boleto digital nominativo en{' '}
              <strong>pasesparques.cl</strong> y llevar el código QR descargado sin depender de señal.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">
              2. Prohibición absoluta de mascotas y pago Sencillito 48 h
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Por normativa de conservación (Ley SBAP), no está permitido ingresar perros ni gatos a
              las áreas silvestres protegidas. Si pagas en efectivo en más de 3.000 puntos
              Sencillito, debes hacerlo al menos <strong>48 horas antes</strong>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">
              3. Tarifas 2027 sujetas a reajuste anual por IPC
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Los valores de entrada se reajustan anualmente por variación del IPC tras la pausa
              técnica de fin de año y apertura desde diciembre. No publicamos tarifas proyectadas:
              confirma el valor definitivo directamente en{' '}
              <a
                href="https://www.pasesparques.cl/"
                target="_blank"
                rel="noopener noreferrer"
                className={claseEnlace}
              >
                pasesparques.cl
              </a>
              .
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">
              4. Convocatorias de Brigadistas Forestales
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Las postulaciones se canalizan en <strong>conaf.cl</strong> y{' '}
              <strong>empleospublicos.cl</strong> desde Atacama a Magallanes, con sueldos base
              referenciales entre $500.000 y $780.000+ según cargo antes de horas extra y turnos.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="lecturas-conaf" className="space-y-3">
        <h2 id="lecturas-conaf" className="text-2xl font-bold text-slate-900">
          Guía completa y artículos relacionados
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/guias/conaf-parques-nacionales-pasesparques-brigadistas-2027',
              label: 'Guía CONAF 2027: Parques Nacionales, pasesparques.cl y Brigadistas',
              descripcion:
                'Normativa de acceso, gratuidad, pago Sencillito, circuito Macizo Paine y carrera en brigadas forestales.',
            },
            {
              href: '/blog/pases-parques-conaf-2027-entradas-requisitos',
              label: 'Cómo comprar entradas en pasesparques.cl 2027 sin contratiempos',
              descripcion:
                'Paso a paso para emitir entradas nominativas, descargar el QR offline y evitar los errores más comunes en portería.',
            },
          ]}
        />
        <p className="text-sm text-slate-700">
          ¿Planeas viajar en auto hacia el sur? Calcula peajes y bencina en nuestra{' '}
          <Link href="/calculadoras/calculadora-costo-viaje" className={claseEnlace}>
            calculadora de costo de viaje
          </Link>
          .
        </p>
      </section>
    </Pagina>
  );
}

import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';

const ficha = {
  path: '/empleo-chile',
  title: 'Empleo Chile 2027: público, EUS y cursos',
  tituloVisible: 'Modo Empleo Total en Chile 2027: Empleos Públicos, SENCE, BNE y Derechos',
  description:
    'Centro laboral de Chile 2027: simula la Escala Única de Sueldos (EUS), postula a Empleos Públicos, encuentra cursos SENCE gratis y enlaza BNE, AFC y derechos laborales.',
  organismo: 'el Servicio Civil, SENCE, la Dirección del Trabajo y la AFC',
  vigencia: 'Fuentes institucionales verificadas al 8 de diciembre de 2026',
  fuentes: [
    { href: 'https://www.empleospublicos.cl/', label: 'Servicio Civil · Portal Empleos Públicos' },
    { href: 'https://www.serviciocivil.cl/', label: 'Dirección Nacional del Servicio Civil' },
    { href: 'https://www.bne.cl/', label: 'BNE · Bolsa Nacional de Empleo' },
    { href: 'https://www.sence.gob.cl/', label: 'SENCE · Capacitación y Subsidios' },
    { href: 'https://www.afc.cl/', label: 'AFC · Seguro de Cesantía' },
    { href: 'https://www.dipres.gob.cl/', label: 'DIPRES · Escalas de Remuneraciones' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function EmpleoChileHubPage() {
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="rutas-empleo-total" className="space-y-4">
        <h2 id="rutas-empleo-total" className="text-2xl font-bold text-slate-900">
          Herramientas clave para buscar trabajo y evaluar ofertas en 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/empleo-chile/escala-unica-sueldos',
              label: 'Escala Única de Sueldos (EUS) 2027: grados 1–28 y simulador',
              descripcion:
                'Explora los 5 estamentos del sector público y simula el líquido y reajuste escalonado sobre la oferta de empleospublicos.cl.',
            },
            {
              href: '/empleo-chile/cursos-sence-gratis',
              label: 'Cursos SENCE gratis 2027: Despega Mipe y Talento Digital',
              descripcion:
                'Programas 100% gratuitos en programación, datos, ciberseguridad, marketing digital y contabilidad con subsidios de apoyo.',
            },
            {
              href: '/sence/franquicia-tributaria',
              label: 'Franquicia Tributaria SENCE 2027 (Ley N° 21.850)',
              descripcion:
                'Calcula el tope anual de tu empresa y el nuevo copago obligatorio mínimo de 20% para rentas hasta 25 UTM.',
            },
            {
              href: '/conaf/brigadistas',
              label: 'Brigadistas Forestales CONAF: requisitos y simulador salarial',
              descripcion:
                'Verifica los requisitos de convocatoria Atacama–Magallanes y estima el ingreso mensual con horas extraordinarias.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="portales-oficiales-empleo" className="space-y-4">
        <h2 id="portales-oficiales-empleo" className="text-2xl font-bold text-slate-900">
          Portales oficiales obligatorios para postular y cobrar beneficios
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">Empleos Públicos y ADP</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Centraliza concursos de planta, contrata y Alta Dirección Pública del Estado de Chile.
              Requiere ClaveÚnica, currículum estandarizado y certificados vigentes en PDF.
            </p>
            <p className="mt-3">
              <a
                href="https://www.empleospublicos.cl/"
                target="_blank"
                rel="noopener noreferrer"
                className={claseEnlace}
              >
                Abrir empleospublicos.cl
              </a>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">Bolsa Nacional de Empleo (BNE)</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Plataforma pública de intermediación laboral administrada por SENCE. Mantener la
              inscripción y certificación activa en BNE es <strong>obligatorio</strong> para cobrar
              los giros del Fondo de Cesantía Solidario (FCS).
            </p>
            <p className="mt-3">
              <a
                href="https://www.bne.cl/"
                target="_blank"
                rel="noopener noreferrer"
                className={claseEnlace}
              >
                Abrir bne.cl
              </a>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">AFC Chile y Cesantía</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Gestiona la Cuenta Individual de Cesantía (CIC) y el Fondo de Cesantía Solidario. Antes
              de firmar un finiquito o solicitar giros, revisa plazos y causales.
            </p>
            <p className="mt-3 flex flex-wrap gap-3">
              <Link href="/cesantia" className={claseEnlace}>
                Ir a Hub Cesantía
              </Link>
              <a
                href="https://www.afc.cl/"
                target="_blank"
                rel="noopener noreferrer"
                className={claseEnlace}
              >
                afc.cl
              </a>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="calculadoras-laborales-empleo" className="space-y-4">
        <h2 id="calculadoras-laborales-empleo" className="text-2xl font-bold text-slate-900">
          Calculadoras laborales y derechos del trabajador en Chile
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-sueldo-liquido',
              label: 'Calculadora de Sueldo Líquido',
              descripcion:
                'Convierte cualquier oferta de sueldo bruto del sector privado a líquido con AFP, Fonasa/Isapre, AFC e impuesto.',
            },
            {
              href: '/calculadoras/calculadora-finiquito',
              label: 'Calculadora de Finiquito',
              descripcion:
                'Estima indemnización por años de servicio, aviso previo y vacaciones según causal del Código del Trabajo.',
            },
            {
              href: '/calculadoras/calculadora-vacaciones-proporcionales',
              label: 'Calculadora de Vacaciones Proporcionales',
              descripcion:
                'Calcula los días hábiles y corridos pendientes al terminar un contrato laboral.',
            },
            {
              href: '/ley-karin-chile',
              label: 'Plazos de la Ley Karin (Ley 21.643)',
              descripcion:
                'Calcula plazos legales de denuncia, derivación e investigación por acoso laboral, sexual o violencia en el trabajo.',
            },
            {
              href: '/calculadoras/calculadora-bono-mujer-trabajadora',
              label: 'Bono al Trabajo de la Mujer (BTM)',
              descripcion:
                'Revisa requisitos RSH, tabla de tramos SENCE y cálculo de anticipo mensual o pago anual.',
            },
            {
              href: '/calculadoras/calculadora-subsidio-unificado-empleo',
              label: 'Subsidio Unificado al Empleo (Ley 21.808)',
              descripcion:
                'Simula el beneficio unificado para personas trabajadoras y empleadores con tope de renta vigente.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="guias-empleo-2027" className="space-y-3">
        <h2 id="guias-empleo-2027" className="text-2xl font-bold text-slate-900">
          Guías prácticas del ecosistema laboral 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/guias/empleos-publicos-escala-unica-sueldos-chile-2027',
              label: 'Guía Empleos Públicos y Escala Única de Sueldos 2027',
              descripcion:
                'Cómo leer avisos de planta y contrata, estamentos 1–28, asignaciones Dipres y postulación sin rechazos formales.',
            },
            {
              href: '/blog/como-postular-empleos-publicos-chile-2027',
              label: 'Cómo postular a Empleos Públicos en Chile en 2027',
              descripcion:
                'Paso a paso con ClaveÚnica, documentos obligatorios, puntajes curriculares y cómo interpretar la renta bruta.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}

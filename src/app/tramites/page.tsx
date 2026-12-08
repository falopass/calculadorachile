import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from './_components/pagina';

const ficha = {
  path: '/tramites',
  title: 'Trámites y beneficios sociales en Chile',
  description:
    'Simula tu ingreso equivalente en el Registro Social de Hogares, revisa bonos escolares y de niñez, compara requisitos DS1 y DS19, y calcula los plazos de la Ley Karin.',
  organismo: 'la institución que administra cada trámite',
  vigencia: 'Fuentes revisadas el 7 de diciembre de 2026',
  fuentes: [
    { href: 'https://www.ventanillaunicasocial.gob.cl/', label: 'MDSF · Ventanilla Única Social' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function TramitesPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={[
          {
            href: '/tramites/simulador-tramo-rsh',
            label: 'Simulador de tramo del Registro Social de Hogares',
            descripcion:
              'Calcula el ingreso equivalente de tu hogar y revisa a qué beneficios puedes acceder según el tramo de tu Cartola Hogar.',
          },
          {
            href: '/tramites/bono-logro-escolar',
            label: 'Calculadora de Bono Logro Escolar',
            descripcion:
              'Revisa si te corresponde el pago 2026 ($85.057 o $51.036 por estudiante) según curso, edad y rendimiento escolar.',
          },
          {
            href: '/tramites/bono-control-nino-sano',
            label: 'Calculadora de Bono por Control Niño Sano',
            descripcion:
              'Verifica el aporte de $10.000 mensuales para menores de 6 años en Chile Seguridades y Oportunidades.',
          },
          {
            href: '/tramites/subsidio-ds1-ds19',
            label: 'Simulador de subsidios habitacionales DS1 y DS19',
            descripcion:
              'Compara el ahorro mínimo en UF y el tramo del RSH exigido por el MINVU para comprar vivienda.',
          },
          {
            href: '/ley-karin-chile',
            label: 'Plazos de la Ley Karin (Ley 21.643)',
            descripcion:
              'Calcula días hábiles de derivación, investigación interna y pronunciamiento de la Dirección del Trabajo.',
          },
          {
            href: '/bono-pad',
            label: 'Bonos PAD de Fonasa',
            descripcion:
              'Busca por nombre o código las 99 prestaciones 2026, su copago fijo y el préstamo de salud.',
          },
          {
            href: '/bonos-2027',
            label: 'Bonos y subsidios Chile 2027',
            descripcion:
              'Revisa requisitos y fechas del Subsidio Eléctrico, Aporte Familiar Permanente (Bono Marzo), PGU 2027 y beneficios del IPS.',
          },
          {
            href: '/fondos-concursables',
            label: 'Fondos concursables Chile 2027',
            descripcion:
              'Compara 16 instrumentos de SERCOTEC, CORFO, FOSIS y GORE, calcula tu aporte propio e IVA y revisa ventanas de postulación.',
          },
          {
            href: '/becas-2027',
            label: 'Becas del Estado, FUAS, JUNAEB y ANID 2027',
            descripcion:
              'Simula montos y requisitos de Gratuidad, becas de arancel, JUNAEB, TNE, becas ANID de postgrado y créditos universitarios.',
          },
          {
            href: '/sence',
            label: 'SENCE 2027 y Franquicia Tributaria',
            descripcion:
              'Calcula el crédito y copago según la reforma de la Ley 21.850 y revisa programas de capacitación y subsidios al empleo.',
          },
          {
            href: '/empleo-chile',
            label: 'Empleo público, EUS y cursos SENCE gratis',
            descripcion:
              'Simula remuneraciones de la Escala Única de Sueldos (grados 1 al 28), postulación en Empleos Públicos y cursos gratuitos.',
          },
          {
            href: '/conaf',
            label: 'CONAF: parques nacionales y brigadistas',
            descripcion:
              'Consulta entradas y reglas de pasesparques.cl para 20 parques nacionales y simula sueldos de brigadistas forestales.',
          },
        ]}
      />
    </Pagina>
  );
}

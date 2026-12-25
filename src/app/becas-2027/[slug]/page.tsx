import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BECAS_ESTADO_2027,
  BECAS_VIGENCIA,
  getBecaBySlug,
  type BecaEstado2027,
} from '@/data/becas-estado-2027';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema } from '@/lib/seo/schema';
import {
  CalculadoraAnidIndividual,
  CalculadoraArancelBecaIndividual,
  CalculadoraBprUtm,
  DesgloseCuotasJunaeb,
} from '../SimuladorBecas2027';

export const dynamicParams = true;
export const revalidate = 86400;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BECAS_ESTADO_2027.map(({ slug }) => ({ slug }));
}

async function buscarBeca({ params }: Props): Promise<BecaEstado2027> {
  const { slug } = await params;
  const beca = getBecaBySlug(slug);
  if (!beca) notFound();
  return beca;
}

function fichaBeca(beca: BecaEstado2027) {
  return {
    path: `/becas-2027/${beca.slug}`,
    title: beca.seoTitle,
    tituloVisible: `${beca.nombre} — Requisitos, montos y fechas`,
    description: beca.seoDescription,
    ogDescription: beca.ogDescription,
    organismo: beca.organismo,
    fuentes: beca.fuentes,
    vigencia: BECAS_VIGENCIA,
    padres: [{ href: '/becas-2027', label: 'Becas del Estado 2027' }],
  };
}

function guiaRecomendada(
  beca: BecaEstado2027,
): { href: string; label: string; descripcion: string } {
  if (beca.organismo === 'JUNAEB') {
    return {
      href: '/guias/becas-junaeb-2027-postulacion-renovacion',
      label: 'Guía completa Becas JUNAEB y TNE 2027',
      descripcion:
        'Calendario 1 dic – 29 ene, BPR, Beca Indígena, BMES, becas territoriales y revalidación TNE.',
    };
  }
  if (beca.organismo === 'ANID') {
    return {
      href: '/guias/becas-anid-magister-doctorado-2027',
      label: 'Guía completa Becas ANID Magíster y Doctorado 2027',
      descripcion:
        'Manutención reajustable por IPC, brecha de arancel, gastos de tesis y Becas Chile.',
    };
  }
  return {
    href: '/guias/becas-y-creditos-educacion-superior-chile-2027',
    label: 'Guía Becas y Créditos Educación Superior 2027',
    descripcion:
      'Gratuidad, becas de arancel, Fondo Solidario, CAE, compatibilidades y debate FES.',
  };
}

function articuloRecomendado(
  beca: BecaEstado2027,
): { href: string; label: string; descripcion: string } {
  if (beca.organismo === 'JUNAEB') {
    return {
      href: '/blog/beca-presidente-republica-indigena-junaeb-2027',
      label: 'Artículo: Beca Presidente de la República e Indígena JUNAEB 2027',
      descripcion:
        'Montos en UTM y CLP, requisitos de renovación y plazos hasta el 29 de enero.',
    };
  }
  if (beca.organismo === 'ANID') {
    return {
      href: '/blog/beca-magister-nacional-anid-2027-requisitos-montos',
      label: 'Artículo: Beca Magíster Nacional ANID 2027 paso a paso',
      descripcion:
        'Cálculo de manutención, hijos 5%, cobertura de salud y cómo financiar la brecha sobre $1.000.000.',
    };
  }
  if (beca.organismo === 'Créditos') {
    return {
      href: '/blog/cae-vs-fondo-solidario-fscu-2027',
      label: 'Artículo: CAE vs Fondo Solidario (FSCU) 2027',
      descripcion:
        'Diferencias en tasas, pago del 5% vs 10% del ingreso, tope de 12/15 años y situación del proyecto FES.',
    };
  }
  return {
    href: '/blog/resultados-fuas-2027-fechas-apelacion',
    label: 'Artículo: Resultados FUAS 2027, fechas y apelación',
    descripcion:
      'Cómo leer tu pila de resultados, qué hacer el 14 de enero y el 10 de marzo, y cómo apelar hasta el 25 de marzo.',
  };
}

export async function generateMetadata(props: Props) {
  const beca = await buscarBeca(props);
  const ficha = fichaBeca(beca);
  return buildPageMetadata({
    path: ficha.path,
    title: ficha.title,
    description: ficha.description,
    ogDescription: ficha.ogDescription,
    keywords: [
      beca.nombreCorto.toLowerCase(),
      `${beca.organismo.toLowerCase()} 2027`,
      'becas del estado chile 2027',
      'requisitos y montos',
    ],
  });
}

export default async function BecaEstadoDetallePage(props: Props) {
  const beca = await buscarBeca(props);
  const ficha = fichaBeca(beca);

  const mismasOrg = BECAS_ESTADO_2027.filter(
    (otra) => otra.organismo === beca.organismo && otra.slug !== beca.slug,
  ).slice(0, 4);

  const relacionadas =
    mismasOrg.length >= 3
      ? mismasOrg
      : [
          ...mismasOrg,
          ...BECAS_ESTADO_2027.filter(
            (otra) => otra.slug !== beca.slug && !mismasOrg.some((m) => m.slug === otra.slug),
          ).slice(0, 4 - mismasOrg.length),
        ];

  return (
    <Pagina ficha={ficha}>
      {/* Pagina ya inyecta BreadcrumbList y WebPage; aquí sumamos FAQPage */}
      <JsonLd id={`faq-${beca.slug}`} data={faqPageSchema(beca.faq)} />

      {beca.respuestaDirecta && (
        <section
          aria-labelledby="respuesta-directa-beca"
          className="max-w-3xl rounded-2xl border border-blue-200 bg-blue-50/60 p-5 text-slate-900"
        >
          <h2 id="respuesta-directa-beca" className="text-lg font-semibold">
            Respuesta rápida
          </h2>
          <p className="mt-2 leading-relaxed">{beca.respuestaDirecta}</p>
        </section>
      )}

      {beca.seccionClave && (
        <section
          id={beca.seccionClave.id}
          aria-labelledby={`${beca.seccionClave.id}-titulo`}
          className="max-w-3xl scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900"
        >
          <h2 id={`${beca.seccionClave.id}-titulo`} className="text-lg font-semibold">
            {beca.seccionClave.titulo}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {beca.seccionClave.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Tarjetas de datos clave */}
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Organismo</dt>
          <dd className="mt-1 text-lg font-bold text-slate-900">{beca.organismo}</dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Tope RSH</dt>
          <dd className="mt-1 text-base font-bold text-slate-900">{beca.topeRshTexto}</dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Modalidad</dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">{beca.modalidadAcceso}</dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Ventana 2027</dt>
          <dd className="mt-1 text-sm font-bold text-blue-900">{beca.ventana2027}</dd>
        </div>
      </dl>

      {/* Alerta crítica si aplica */}
      {beca.alertaCritica && (
        <aside
          aria-labelledby="alerta-critica-beca"
          className="max-w-3xl rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <h2 id="alerta-critica-beca" className="text-lg font-bold">
            {beca.alertaCritica.titulo}
          </h2>
          <p className="mt-2 text-sm leading-relaxed">{beca.alertaCritica.cuerpo}</p>
        </aside>
      )}

      {/* Perfil y montos */}
      <section aria-labelledby="perfil-beca" className="max-w-3xl space-y-3">
        <h2 id="perfil-beca" className="text-2xl font-semibold text-slate-900">
          Quién puede acceder y montos referenciales 2027
        </h2>
        <p className="leading-relaxed text-slate-800">{beca.perfilObjetivo}</p>
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800">
          <p>
            <strong>Nivel educacional:</strong> {beca.nivelTexto}.
          </p>
          <p>
            <strong>Monto o cobertura:</strong> {beca.montoReferencialTexto}.
          </p>
          <p>
            <strong>Forma de entrega:</strong> {beca.cuotasTexto}.
          </p>
        </div>
      </section>

      {/* Calculadora integrada según tipo de beca */}
      <section aria-labelledby="calculadora-beca" className="space-y-3">
        {beca.tipoCalculadora === 'anid' && (
          <>
            <div className="max-w-3xl space-y-1.5">
              <h2 id="calculadora-beca" className="text-2xl font-semibold text-slate-900">
                Calculadora de manutención, hijos y brecha de arancel ({beca.nombreCorto})
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Ingresa el arancel real de tu programa, número de hijos/as menores de 18 años y la
                manutención anual vigente (o % de reajuste IPC) para estimar tu ingreso mensual y el
                costo de bolsillo.
              </p>
            </div>
            <CalculadoraAnidIndividual
              tipoInicial={beca.anidTipo ?? 'magister'}
              bloquearTipo
            />
          </>
        )}

        {beca.tipoCalculadora === 'bpr_utm' && (
          <>
            <div className="max-w-3xl space-y-1.5">
              <h2 id="calculadora-beca" className="text-2xl font-semibold text-slate-900">
                Equivalencia en pesos de 6,2 UTM y 12,4 UTM (10 cuotas mar–dic)
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                El monto legal de la Beca Presidente de la República se expresa en UTM. Verifica la
                conversión actualizada con la UTM vigente o simula un valor futuro.
              </p>
            </div>
            <CalculadoraBprUtm />
          </>
        )}

        {beca.tipoCalculadora === 'arancel' && (
          <>
            <div className="max-w-3xl space-y-1.5">
              <h2 id="calculadora-beca" className="text-2xl font-semibold text-slate-900">
                Comparador de arancel real, cobertura y copago para {beca.nombreCorto}
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Ingresa el arancel real y matrícula de tu carrera para estimar cuánto cubre el Estado
                y qué saldo anual o mensual deberías financiar aparte.
              </p>
            </div>
            <CalculadoraArancelBecaIndividual becaSlug={beca.slug} />
          </>
        )}

        {beca.tipoCalculadora === 'cuotas_junaeb' && (
          <>
            <div className="max-w-3xl space-y-1.5">
              <h2 id="calculadora-beca" className="text-2xl font-semibold text-slate-900">
                Desglose anual y por cuotas de {beca.nombreCorto}
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Revisa los montos anuales referenciales y el valor aproximado de cada cuota
                depositada en CuentaRUT BancoEstado.
              </p>
            </div>
            <DesgloseCuotasJunaeb becaSlug={beca.slug} />
          </>
        )}

        {beca.tipoCalculadora === 'informativa' && (
          <div className="max-w-3xl rounded-2xl border border-blue-200 bg-blue-50/60 p-5 text-slate-900">
            <h2 id="calculadora-beca" className="text-xl font-semibold">
              Evalúa si calificas junto con otras becas del Estado 2027
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Usa nuestro simulador integral para cruzar tu nivel educacional, RSH, notas, PAES y
              condiciones territoriales frente a los 14 beneficios y el Crédito CAE en un solo paso.
            </p>
            <p className="mt-3">
              <Link className={claseEnlace} href="/becas-2027">
                Ir al Simulador Integral de Becas y Créditos 2027 →
              </Link>
            </p>
          </div>
        )}
      </section>

      {/* Fechas clave 2027 */}
      <section aria-labelledby="fechas-beca" className="max-w-3xl space-y-3">
        <h2 id="fechas-beca" className="text-2xl font-semibold text-slate-900">
          Fechas clave 2027
        </h2>
        <ol className="space-y-3">
          {beca.fechasClave.map((item) => (
            <li
              key={`${item.fecha}-${item.hito}`}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                {item.fecha}
              </p>
              <p className="mt-0.5 font-semibold text-slate-900">{item.hito}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{item.detalle}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Checklist de requisitos */}
      <section aria-labelledby="requisitos-beca" className="max-w-3xl space-y-3">
        <h2 id="requisitos-beca" className="text-2xl font-semibold text-slate-900">
          Requisitos oficiales
        </h2>
        <ul className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-800">
          {beca.requisitos.map((requisito) => (
            <li key={requisito} className="flex items-start gap-2.5 leading-relaxed">
              <span
                aria-hidden="true"
                className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-900"
              >
                ✓
              </span>
              <span>{requisito}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Paso a paso */}
      <section aria-labelledby="pasos-beca" className="max-w-3xl space-y-3">
        <h2 id="pasos-beca" className="text-2xl font-semibold text-slate-900">
          Cómo postular o renovar paso a paso
        </h2>
        <ol className="list-decimal space-y-2.5 pl-5 leading-relaxed text-slate-800">
          {beca.pasosPostulacion.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ol>
        {beca.accesosOficiales && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">Accesos oficiales</h3>
            <ul className="mt-2 space-y-1">
              {beca.accesosOficiales.map((acceso) => (
                <li key={acceso.href}>
                  <a
                    className={`${claseEnlace} inline-block py-1`}
                    href={acceso.href}
                    target="_blank"
                    rel="noopener"
                  >
                    {acceso.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Preguntas frecuentes */}
      <section aria-labelledby="faq-beca" className="max-w-3xl space-y-2">
        <h2 id="faq-beca" className="text-2xl font-semibold text-slate-900">
          Preguntas frecuentes sobre {beca.nombreCorto}
        </h2>
        {beca.faq.map((item) => (
          <details key={item.question} className="border-b border-slate-200 py-3">
            <summary className="min-h-6 cursor-pointer font-medium text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              {item.question}
            </summary>
            <p className="mt-2 leading-relaxed text-slate-700">{item.answer}</p>
          </details>
        ))}
      </section>

      {/* Relacionados */}
      <section aria-labelledby="relacionados-beca" className="space-y-4">
        <h2 id="relacionados-beca" className="text-2xl font-semibold text-slate-900">
          Otras becas, guías y calculadoras útiles
        </h2>
        <Tarjetas
          enlaces={[
            ...relacionadas.map((otra) => ({
              href: `/becas-2027/${otra.slug}`,
              label: otra.nombre,
              descripcion: otra.resumen,
            })),
            guiaRecomendada(beca),
            articuloRecomendado(beca),
            {
              href: '/educacion/beca-baes',
              label: 'Beca BAES: monto mensual y presupuesto',
              descripcion: 'Revisa los montos vigentes y comercios adheridos de alimentación JUNAEB.',
            },
            {
              href: '/educacion/arancel-referencia',
              label: 'Arancel real vs arancel de referencia',
              descripcion: 'Calcula la brecha exacta de tu carrera con becas y créditos Mineduc.',
            },
            {
              href: '/calculadoras/calculadora-credito-cae',
              label: 'Calculadora de Crédito CAE',
              descripcion: 'Estima cuotas UF + 2%, rebaja del 10% de la renta y prepago.',
            },
            {
              href: '/becas-2027',
              label: 'Volver al Simulador Integral de Becas 2027',
              descripcion: 'Compara los 14 beneficios estatales y créditos en una sola vista.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}

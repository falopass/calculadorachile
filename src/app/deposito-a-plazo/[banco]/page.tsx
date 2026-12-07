import { notFound } from 'next/navigation';
import { BANCOS_DAP, CMF_DAP, REVISION_DAP } from '@/data/bancos-dap';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { SimuladorDAP } from '../simulador';

export const dynamicParams = false;
type Props = { params: Promise<{ banco: string }> };

export function generateStaticParams() {
  return BANCOS_DAP.map(({ slug }) => ({ banco: slug }));
}

async function fichaBanco({ params }: Props) {
  const { banco } = await params;
  const entidad = BANCOS_DAP.find(({ slug }) => slug === banco);
  if (!entidad) notFound();
  return {
    path: `/deposito-a-plazo/${entidad.slug}`,
    title:
      'comparacion' in entidad
        ? `DAP y alternativas en ${entidad.nombre}`
        : `Depósito a plazo en ${entidad.nombre}`,
    description: entidad.detalle,
    organismo: 'la entidad financiera',
    vigencia: REVISION_DAP,
    padres: [{ href: '/deposito-a-plazo', label: 'Depósitos a plazo' }],
    fuentes: [CMF_DAP, { href: entidad.href, label: entidad.nombre }],
  };
}

export async function generateMetadata(props: Props) {
  return buildPageMetadata(await fichaBanco(props));
}

export default async function BancoPage(props: Props) {
  const { banco } = await props.params;
  const entidad = BANCOS_DAP.find(({ slug }) => slug === banco);
  const esComparacion = Boolean(entidad && 'comparacion' in entidad);
  return (
    <Pagina ficha={await fichaBanco(props)}>
      <SimuladorDAP />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          La simulación usa interés simple con la tasa que ingreses. Como los bancos ajustan sus
          tasas de depósito a plazo a diario según la TPM y el plazo elegido, verifica siempre la
          cotización vigente en tu banca en línea antes de contratar.
        </p>
        <p>
          {esComparacion
            ? 'Recuerda que el saldo remunerado de Mercado Pago corresponde a un fondo mutuo y no cuenta con Garantía Estatal de Depósitos ni tasa fija garantizada. Este simulador te sirve para compararlo con un depósito a plazo bancario tradicional.'
            : 'Los montos se muestran antes de impuestos (solo tributa el interés real sobre el IPC según las reglas del SII) y el equivalente en pesos de los DAP en UF usa el valor de la UF que ingreses.'}
        </p>
      </div>
      <Tarjetas
        enlaces={[
          { href: '/deposito-a-plazo', label: 'Comparar otras entidades' },
          {
            href: '/calculadoras/calculadora-deposito-a-plazo',
            label: 'Calcular renovaciones del depósito',
          },
        ]}
      />
    </Pagina>
  );
}

import Link from 'next/link';

export interface InternalResourceLink {
  href: string;
  label: string;
  description: string;
}

export const OFFICIAL_DATA_LINKS: InternalResourceLink[] = [
  {
    href: '/mes',
    label: 'Calendario mes a mes',
    description: 'UF, UTM, feriados y vencimientos tributarios por mes.',
  },
  {
    href: '/proximo-feriado',
    label: 'Próximo feriado en Chile',
    description: 'Fecha verificada, cuenta regresiva y norma legal.',
  },
  {
    href: '/guias/feriados-chile-2027',
    label: 'Feriados 2027 en Chile',
    description: 'Calendario 2027, irrenunciables y fines de semana largos.',
  },
  {
    href: '/dolares-a-pesos-chilenos',
    label: 'Dólar hoy en Chile',
    description: 'Dólar observado, tabla rápida y conversor a pesos.',
  },
  {
    href: '/euro-hoy',
    label: 'Euro hoy en Chile',
    description: 'Euro observado publicado para Chile con fecha y fuente.',
  },
  {
    href: '/ipc-del-mes',
    label: 'IPC del mes',
    description: 'Variación mensual publicada por el INE.',
  },
  {
    href: '/tasa-de-politica-monetaria-hoy',
    label: 'Tasa de Política Monetaria',
    description: 'TPM vigente publicada por el Banco Central.',
  },
  {
    href: '/tasa-maxima-convencional',
    label: 'Tasa Máxima Convencional',
    description: 'TMC publicada por la CMF con tramo y vigencia.',
  },
  {
    href: '/precio-del-cobre-hoy',
    label: 'Precio del cobre hoy',
    description: 'Cotización publicada en la serie estadística del Banco Central.',
  },
  {
    href: '/valor-bencina-hoy',
    label: 'Valor bencina hoy',
    description: 'Precios promedio de 93, 95, 97, diésel y parafina según CNE y calendario ENAP/MEPCO.',
  },
  {
    href: '/ultimo-sismo-en-chile',
    label: 'Último sismo en Chile',
    description: 'Eventos recientes reportados por el Centro Sismológico Nacional.',
  },
];

export const CONSUMO_VIDA_DIARIA_LINKS: InternalResourceLink[] = [
  {
    href: '/valor-bencina-hoy',
    label: 'Valor bencina hoy',
    description: 'Precios promedio de 93, 95, 97, diésel y parafina (CNE) y calendario ENAP/MEPCO.',
  },
  {
    href: '/calculadoras/calculadora-cuotas-tarjeta-credito',
    label: 'Cuotas de tarjeta de crédito',
    description: 'Cuota mensual, intereses, Impuesto de Timbres (DL 3.475), CTC y CAE aproximada.',
  },
  {
    href: '/calculadoras/calculadora-transferencia-auto-usado',
    label: 'Transferencia de auto usado',
    description: 'Impuesto municipal 1,5% (DL 3.063) y aranceles Registro Civil 2026 o notaría.',
  },
  {
    href: '/calculadoras/calculadora-costo-mensual-auto',
    label: 'Costo mensual de un auto',
    description: 'Bencina, TAG, seguro y prorrateo de permiso de circulación, SOAP y mantenciones.',
  },
  {
    href: '/calculadoras/calculadora-costo-viaje',
    label: 'Costo de viaje en auto',
    description: 'Rutas chilenas MOP 2026, bencina, peajes y reparto del gasto entre pasajeros.',
  },
  {
    href: '/calculadoras/calculadora-costo-tag',
    label: 'TAG y Pasaste sin TAG',
    description: 'Bandas horarias 1x/2x/3x, Pago Tardío PTT 2x y multa Art. 114 de 1 UTM/día.',
  },
  {
    href: '/calculadoras/calculadora-contribuciones#exencion-65',
    label: 'Exención de contribuciones desde los 65 años',
    description: 'Requisitos y plazo para declarar tu vivienda principal en el SII.',
  },
  {
    href: '/calculadoras/calculadora-arrendar-vs-comprar',
    label: 'Arrendar vs comprar casa',
    description: 'Comparación en UF constante: dividendo, gastos operacionales y punto de equilibrio.',
  },
  {
    href: '/calculadoras/calculadora-compras-internacionales',
    label: 'Compras internacionales',
    description: 'IVA 19% y arancel 6% en Temu, AliExpress, Shein y Amazon: checkout vs Aduanas.',
  },
  {
    href: '/calculadoras/calculadora-descuentos',
    label: 'Descuentos, 2x1, 3x2 y PPUM',
    description: 'Descuentos sucesivos, promociones multiunidad y precio por kilo o litro.',
  },
  {
    href: '/calculadoras/calculadora-nota-para-aprobar',
    label: 'Qué nota necesito en el examen',
    description: 'Nota mínima en escala 1,0 a 7,0 para aprobar con 4,0 (con o sin redondeo 3,95).',
  },
  {
    href: '/calculadoras/calculadora-asado-chileno',
    label: 'Calculadora de asado chileno',
    description: 'Kilos de carne con o sin hueso, choripanes, pan, carbón y cuota por adulto.',
  },
  {
    href: '/calculadoras/calculadora-dividir-cuenta',
    label: 'Dividir la cuenta y propina',
    description: 'Propina sugerida 10% voluntaria (Ley 20.918), descuentos, extras y redondeo CLP.',
  },
];

export const WIDGET_RESOURCE_LINK: InternalResourceLink = {
  href: '/widget',
  label: 'Widget de indicadores para tu sitio',
  description: 'Inserta UF, UTM, dólar e ingreso mínimo con fecha y fuente oficial sin registro.',
};

interface InternalResourceLinksProps {
  links: InternalResourceLink[];
  title?: string;
  description?: string;
  className?: string;
}

export default function InternalResourceLinks({
  links,
  title = 'Datos oficiales y calendario',
  description,
  className = '',
}: InternalResourceLinksProps) {
  if (links.length === 0) return null;

  return (
    <section className={className} aria-label={title}>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="text-xl font-bold text-[var(--foreground)]">{title}</h2>
        {description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {description}
          </p>
        )}
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block h-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 transition-colors hover:border-[var(--color-primary-500)]/40 hover:bg-[var(--background-secondary)]/40"
              >
                <span className="block text-sm font-semibold text-[var(--foreground)]">
                  {link.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  {link.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

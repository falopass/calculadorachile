import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { ParquesConafClient } from '../ParquesConafClient';

const ficha = {
  path: '/conaf/parques-nacionales',
  title: 'Pases Parques Nacionales CONAF 2027',
  tituloVisible: 'Pases Parques Nacionales CONAF 2027 (pasesparques.cl): 20 Parques y Reglas',
  description:
    'Planifica tu grupo para pasesparques.cl: tickets de cortesía <=12 y >=60 años, pago Sencillito 48 h, prohibición de mascotas Ley SBAP y directorio de 20 parques CONAF.',
  organismo: 'CONAF (Corporación Nacional Forestal)',
  vigencia: 'Normativa verificada al 8 de diciembre de 2026 · Tarifas 2027 confirmadas al emitir en pasesparques.cl',
  padres: [{ href: '/conaf', label: 'CONAF 2027' }],
  fuentes: [
    { href: 'https://www.pasesparques.cl/', label: 'Pases Parques · Portal Oficial de Entradas' },
    { href: 'https://www.conaf.cl/parques-nacionales/', label: 'CONAF · Áreas Silvestres Protegidas' },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1195666',
      label: 'BCN · Ley N° 21.600 (SBAP — Biodiversidad y Áreas Protegidas)',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function ParquesNacionalesConafPage() {
  return (
    <Pagina ficha={ficha}>
      <ParquesConafClient />

      <section aria-labelledby="faq-pasesparques" className="max-w-3xl space-y-2">
        <h2 id="faq-pasesparques" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre pasesparques.cl 2027
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Por qué debo emitir ticket para niños hasta 12 años o mayores de 60 si es gratis?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Porque los parques tienen aforo diario y registro nominal de seguridad. Aunque el valor
            es $0 para chilenos y residentes en esos tramos (los turistas extranjeros de 60+ años
            pagan tarifa general extranjera salvo norma específica del parque), pasesparques.cl
            emite un ticket digital de cortesía con código QR que los guardaparques escanean al
            ingresar.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cómo funciona el pago en efectivo en Sencillito?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Al reservar en pasesparques.cl puedes generar un comprobante para pagar en efectivo en
            más de 3.000 puntos Sencillito a lo largo del país. Debes realizar la gestión con al
            menos <strong>48 horas de anticipación</strong> para que el pago se valide y llegue tu
            código QR antes del viaje.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Puedo entrar con mi perro si lleva correa o mochila transportadora?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No. El ingreso de mascotas (perros, gatos u otros animales domésticos) está
            estrictamente prohibido por normativa de conservación (Ley SBAP), incluso con correa o
            dentro del vehículo, para proteger a especies nativas como pudúes, huemules y zorros.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Qué pasa con los precios de 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Las tarifas se actualizan anualmente según la variación del IPC tras una pausa temporal
            de venta hacia fin de año y apertura del calendario 2027 desde diciembre de 2026.
            Comprueba siempre el monto exacto por categoría en{' '}
            <a
              href="https://www.pasesparques.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className={claseEnlace}
            >
              pasesparques.cl
            </a>{' '}
            antes de pagar.
          </p>
        </details>
      </section>

      <section aria-labelledby="herramientas-viaje-conaf" className="space-y-3">
        <h2 id="herramientas-viaje-conaf" className="text-2xl font-bold text-slate-900">
          Prepara tu viaje por Chile
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-costo-viaje',
              label: 'Calculadora de costo de viaje en auto',
              descripcion: 'Estima bencina, rendimiento y peajes entre todos los pasajeros.',
            },
            {
              href: '/conaf/brigadistas',
              label: 'Brigadistas Forestales CONAF 2027',
              descripcion:
                'Requisitos de postulación y simulador salarial para la temporada de incendios.',
            },
          ]}
        />
        <p className="text-sm text-slate-700">
          Lee la guía completa en{' '}
          <Link href="/guias/conaf-parques-nacionales-pasesparques-brigadistas-2027" className={claseEnlace}>
            CONAF Parques Nacionales y Brigadistas 2027
          </Link>
          .
        </p>
      </section>
    </Pagina>
  );
}

import { buildPageMetadata } from '@/lib/seo/metadata';
import { combinaciones, TRATAMIENTO_PREMIOS } from '@/lib/loterias/probabilidades';
import LoteriasPage from '../LoteriasPage';
import CalculadoraProbabilidades from './CalculadoraProbabilidades';

const info = {
  path: '/loterias/probabilidades-impuesto-premios',
  title: 'Probabilidades e impuestos de premios Loto y Kino',
  description: 'Calcula las probabilidades exactas de Loto y Kino, simula extracciones y consulta las normas chilenas que se aplican a sus premios.',
};
export const metadata = buildPageMetadata(info);

export default function ProbabilidadesPremiosPage() {
  return (
    <LoteriasPage {...info} organismo="el Servicio de Impuestos Internos (SII)">
      <p className="mb-5 leading-7 text-neutral-700">El Loto tiene {combinaciones(41, 6).toLocaleString('es-CL')} combinaciones de seis números entre 41. El Kino tiene {combinaciones(25, 14).toLocaleString('es-CL')} combinaciones de catorce números entre 25. El orden de extracción no cambia el resultado.</p>
      <CalculadoraProbabilidades />
      <section className="mt-6 max-w-3xl" aria-labelledby="valor-esperado">
        <h2 id="valor-esperado" className="text-xl font-bold">Qué significa el valor esperado</h2>
        <p className="mt-2 leading-7 text-neutral-700">Se multiplica el premio de cada categoría por su probabilidad, se suman esos valores y se resta el costo del cartón. Para cuantificarlo hacen falta el importe efectivo de cada premio y las reglas de reparto. Los pozos compartidos pueden cambiar lo que recibe cada ganador.</p>
      </section>
      <section className="mt-6 space-y-4 border-t border-neutral-200 pt-5" aria-labelledby="impuesto-premios">
        <h2 id="impuesto-premios" className="text-xl font-bold">Impuesto a los premios en Chile</h2>
        {TRATAMIENTO_PREMIOS.map(({ titulo, detalle, fuente, url }) => (
          <div key={titulo} className="max-w-3xl">
            <h3 className="font-semibold">{titulo}</h3>
            <p className="mt-1 leading-7 text-neutral-700">{detalle}</p>
            <a href={url} className="mt-1 inline-block text-sm font-semibold text-primary underline underline-offset-4">{fuente}</a>
          </div>
        ))}
      </section>
      <section className="mt-6 max-w-3xl border-t border-neutral-200 pt-5" aria-labelledby="faq-loterias">
        <h2 id="faq-loterias" className="text-xl font-bold">Preguntas frecuentes</h2>
        <details className="border-b border-neutral-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">¿Sirve elegir los números que más o menos han salido?</summary>
          <p className="mt-2 text-sm leading-6 text-neutral-700">No. Cada sorteo de Loto o Kino es un evento independiente: elegir números «atrasados», «repetidos» o fechas de cumpleaños tiene exactamente la misma probabilidad matemática que cualquier otra combinación (1 en 4.496.388 en Loto y 1 en 4.457.400 en Kino).</p>
        </details>
        <details className="border-b border-neutral-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">¿Cuánto plazo existe para cobrar un premio en Chile?</summary>
          <p className="mt-2 text-sm leading-6 text-neutral-700">El plazo depende del operador. <a href="https://www.pollachilena.cl/preguntas-frecuentes/" className="font-semibold text-primary underline underline-offset-4">Loto (Polla Chilena)</a>: 60 días desde la publicación de los resultados. <a href="https://mc.loteria.cl/absolutenm/templates/PyR.aspx?articleid=868&amp;zoneid=47" className="font-semibold text-primary underline underline-offset-4">Kino (Lotería de Concepción)</a>: 60 días corridos desde el día del sorteo. Confirma siempre las bases vigentes y conserva tu boleto físico en buen estado o el respaldo digital en tu cuenta oficial.</p>
        </details>
      </section>
    </LoteriasPage>
  );
}

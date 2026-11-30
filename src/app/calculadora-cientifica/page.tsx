import type { Metadata } from 'next';
import Link from 'next/link';
import ScientificCalculator from '@/components/scientific-calculator/ScientificCalculator';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';

const UPDATED = '2026-11-30';

export const metadata: Metadata = {
  title: 'Calculadora científica online gratis',
  description: 'Calculadora científica online gratis: potencias, raíces, logaritmos, trigonometría, porcentajes y paréntesis. Funciona en tu navegador, sin registro.',
  alternates: { canonical: '/calculadora-cientifica' },
};

const faqs = [
  { question: '¿La calculadora científica online es gratis?', answer: 'Sí. Puedes usarla gratis, sin registro y sin instalar nada. Los cálculos se ejecutan localmente en tu navegador.' },
  { question: '¿Las funciones trigonométricas usan grados o radianes?', answer: 'Usan grados por defecto, porque es la convención más común en enseñanza media. Así, sin(90) entrega 1.' },
  { question: '¿Qué funciones incluye?', answer: 'Incluye suma, resta, multiplicación, división, potencias, raíz cuadrada, logaritmo decimal y natural, seno, coseno, tangente, porcentaje, paréntesis, π y e.' },
];

export default function CalculadoraCientificaPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={[
        webPageSchema({ name: 'Calculadora científica online gratis', description: String(metadata.description), url: '/calculadora-cientifica', dateModified: UPDATED, breadcrumb: [{ name: 'Inicio', path: '/' }, { name: 'Calculadora científica', path: '/calculadora-cientifica' }] }),
        breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Calculadora científica', path: '/calculadora-cientifica' }]),
        faqPageSchema(faqs),
      ]} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Calculadora científica' }]} />
      <header className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Calculadora científica online gratis</h1>
        <p className="mt-3 text-lg text-slate-700">Haz cálculos científicos directamente aquí: escribe o presiona las teclas y obtén el resultado al instante, sin registro ni instalación.</p>
        <p className="mt-2 text-sm text-slate-500">Actualizado el 30-11-2026.</p>
      </header>
      <div className="mt-6"><ScientificCalculator /></div>
      <section className="prose prose-slate mt-10 max-w-none">
        <h2>Cómo usarla</h2>
        <p>Puedes escribir expresiones como <code>(2+3)*4</code>, <code>sqrt(9)+log(100)</code> o <code>sin(90)</code>. La multiplicación implícita también funciona: <code>2(3+4)</code> equivale a 14. Usa <code>^</code> para potencias y <code>%</code> para convertir un número a porcentaje.</p>
        <h2>Tabla de funciones</h2>
        <table><thead><tr><th>Función</th><th>Ejemplo</th><th>Resultado</th></tr></thead><tbody>
          <tr><td>Raíz cuadrada</td><td>sqrt(9)</td><td>3</td></tr>
          <tr><td>Potencia</td><td>2^3</td><td>8</td></tr>
          <tr><td>Seno en grados</td><td>sin(90)</td><td>1</td></tr>
          <tr><td>Logaritmo base 10</td><td>log(100)</td><td>2</td></tr>
          <tr><td>Logaritmo natural</td><td>ln(e)</td><td>1</td></tr>
        </tbody></table>
        <p>Si buscas una calculadora básica para operaciones simples, usa la <Link href="/">calculadora online gratis de la portada</Link>.</p>
        <h2>Preguntas frecuentes</h2>
        {faqs.map((f) => <section key={f.question}><h3>{f.question}</h3><p>{f.answer}</p></section>)}
      </section>
    </main>
  );
}

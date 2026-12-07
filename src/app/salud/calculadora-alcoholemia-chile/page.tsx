import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.alcohol;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina
      ficha={{ ...ficha, padres: [SALUD], organismo: 'la autoridad competente bajo la Ley 20.580' }}
    >
      <HerramientasSalud tipo="alcohol" />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 font-medium text-amber-950">
          <strong>La única cifra segura para manejar es 0,0 g/L.</strong> Esta calculadora entrega
          una estimación teórica con la fórmula de Widmark (eliminación promedio de 0,15 g/L por
          hora), pero el nivel real cambia mucho según comida, metabolismo, medicamentos y
          hidratación. Nunca uses este número para decidir si puedes conducir.
        </p>
        <p>
          En Chile, la <strong>Ley Tolerancia Cero (Ley 20.580)</strong> fija dos umbrales clave en
          el artículo 111 de la Ley de Tránsito: sobre <strong>0,3 g/L</strong> y bajo 0,8 g/L se
          sanciona como <strong>conducción bajo la influencia del alcohol</strong> (multa y
          suspensión de licencia), mientras que <strong>0,8 g/L o más</strong> constituye{' '}
          <strong>estado de ebriedad</strong> (sanciones penales, multa y suspensión prolongada o
          cancelación de licencia).
        </p>
        <p>
          Además, la <strong>Ley Emilia (Ley 20.770)</strong> endurece las penas con cárcel efectiva
          (al menos un año de cumplimiento efectivo), inhabilitación perpetua para conducir y
          agravantes cuando la conducción en estado de ebriedad provoca lesiones graves, gravísimas
          o la muerte, o si el conductor se da a la fuga o se niega injustificadamente al alcotest o
          alcoholemia.
        </p>
      </div>
      <section aria-labelledby="faq-alcohol" className="max-w-3xl">
        <h2 id="faq-alcohol" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre alcoholemia en Chile
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Sirve tomar café, agua o ducharse para bajar la alcoholemia más rápido?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. El café o el agua pueden hacerte sentir más despierto, pero no aceleran el trabajo
            del hígado: solo el paso del tiempo reduce el alcohol en sangre.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Puedo negarme al alcotest de Carabineros en un control?
          </summary>
          <p className="mt-2 leading-relaxed">
            No conviene y tiene sanción legal: negarse injustificadamente a la prueba respiratoria o
            examen de alcoholemia constituye una infracción gravísima o delito (especialmente ante un
            accidente con lesionados bajo Ley Emilia), con multas y suspensión o inhabilitación de
            licencia.
          </p>
        </details>
      </section>
    </Pagina>
  );
}

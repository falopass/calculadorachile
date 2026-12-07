import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import AstrologiaPage from '../AstrologiaPage';
import CartaForm from '../carta-astral/CartaForm';

const info = {
  path: '/astrologia/calculadora-ascendente',
  title: 'Calculadora de ascendente zodiacal',
  description: 'Encuentra tu ascendente con tu fecha, hora local y ciudad de nacimiento.',
};

export const metadata = buildPageMetadata(info);

export default function AscendentePage() {
  return (
    <AstrologiaPage {...info}>
      <CartaForm soloAscendente />
      <p className="mt-5 max-w-2xl leading-7 text-neutral-700">El ascendente marca el signo que asomaba por el horizonte oriental en el instante exacto de tu nacimiento y cambia aproximadamente cada dos horas. Si no sabes tu hora exacta en Chile, puedes revisarla en tu certificado de nacimiento completo del Registro Civil. La <Link className="font-semibold text-primary underline underline-offset-4" href="/astrologia/carta-astral">carta astral</Link> también calcula Sol, Luna y Medio Cielo.</p>
    </AstrologiaPage>
  );
}

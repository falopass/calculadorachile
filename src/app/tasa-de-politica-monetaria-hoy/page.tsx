import OfficialIndicatorPage from '@/components/oficiales/OfficialIndicatorPage';
import { indicatorPageMetadata } from '@/lib/oficiales/metadata';
import { INDICATOR_PAGES } from '@/lib/oficiales/seo';

export const revalidate = 3600;

const config = INDICATOR_PAGES['tasa-de-politica-monetaria-hoy'];

export async function generateMetadata() {
  return indicatorPageMetadata(config);
}

export default function Page() {
  return <OfficialIndicatorPage config={config} />;
}

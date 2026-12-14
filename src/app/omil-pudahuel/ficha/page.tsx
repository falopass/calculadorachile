import type { Metadata } from 'next';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  Lock,
  QrCode,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { encodeQrCode, qrCodeToSvgPath } from '@/lib/qr/encode';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/omil-pudahuel/ficha',
  title: 'Ficha gráfica OMIL Pudahuel — CalculaChile',
  description: 'Pieza gráfica oficial para difusión en redes sociales de OMIL Pudahuel.',
  noIndex: true,
});

const QR_TARGET_URL = 'https://calculadorachile.cl/ir/omil-pudahuel-qr';
const DISPLAY_LINK = 'calculadorachile.cl/ir/omil-pudahuel';

const FEATURED_ITEMS = [
  {
    title: 'Sueldo Líquido 2026',
    desc: 'Descuentos AFP, Fonasa/Isapre, AFC y cuánto bruto pedir',
    icon: Wallet,
  },
  {
    title: 'Finiquito Laboral',
    desc: 'Indemnización, vacaciones proporcionales y mes de aviso',
    icon: FileText,
  },
  {
    title: 'Seguro de Cesantía',
    desc: 'Giros estimados en cuenta individual AFC y Fondo Solidario',
    icon: ShieldCheck,
  },
  {
    title: 'Sueldo Part-Time',
    desc: 'Pago proporcional 20–30 h ajustado a jornada legal de 42 h',
    icon: Clock,
  },
  {
    title: 'Boleta de Honorarios',
    desc: 'Retención vigente 15,25% (2026) y cambio a 16% en 2027',
    icon: FileSpreadsheet,
  },
  {
    title: 'Licencia y Subsidios',
    desc: 'Licencia médica, Subsidio al Empleo y +110 herramientas',
    icon: HeartPulse,
  },
] as const;

export default async function OmilFichaPage({
  searchParams,
}: {
  searchParams: Promise<{ formato?: string }>;
}) {
  const sp = await searchParams;
  const isStory = sp.formato === 'story';
  const qr = encodeQrCode(QR_TARGET_URL);
  const { viewBoxSize, pathD } = qrCodeToSvgPath(qr, 4);

  const width = 1080;
  const height = isStory ? 1920 : 1350;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-start overflow-auto bg-[#0b1f13]"
      style={{ margin: 0, padding: 0 }}
    >
      <div
        id="ficha-omil-canvas"
        style={{
          width: `${width}px`,
          minWidth: `${width}px`,
          flexShrink: 0,
          height: `${height}px`,
          backgroundColor: '#FAF8F3',
          color: '#1A1A1A',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isStory ? '72px 64px 64px' : '50px 56px 44px',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '14px',
            backgroundColor: '#14532D',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-nav-3x.png"
            alt="CalculadoraChile"
            style={{ height: isStory ? '66px' : '58px', width: 'auto', display: 'block' }}
          />
          <div
            style={{
              backgroundColor: '#E8F0EA',
              border: '1.5px solid #B7D3BF',
              color: '#14532D',
              borderRadius: '999px',
              padding: '10px 22px',
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <Briefcase size={20} strokeWidth={2.3} />
            ORIENTACIÓN LABORAL · OMIL PUDAHUEL
          </div>
        </div>

        <div style={{ marginTop: isStory ? '44px' : '22px' }}>
          <h1
            style={{
              fontSize: isStory ? '68px' : '56px',
              lineHeight: 1.07,
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: '#14291C',
              margin: 0,
            }}
          >
            ¿Dudas con tu sueldo, finiquito o cesantía?
          </h1>
          <p
            style={{
              marginTop: isStory ? '22px' : '14px',
              fontSize: isStory ? '29px' : '24px',
              lineHeight: 1.38,
              color: '#424640',
              fontWeight: 400,
              maxWidth: '920px',
            }}
          >
            Calcúlalo <strong style={{ color: '#14532D', fontWeight: 700 }}>gratis en segundos</strong>{' '}
            con normativa oficial de Chile{' '}
            <span style={{ color: '#5A5E57' }}>(Dirección del Trabajo, SII, AFC y Previred)</span>.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: isStory ? '26px' : '18px',
            marginTop: isStory ? '40px' : '24px',
          }}
        >
          {FEATURED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #E4DFD1',
                  borderRadius: '22px',
                  padding: isStory ? '30px 28px' : '22px 24px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '18px',
                  boxShadow: '0 4px 14px rgba(20, 41, 28, 0.05)',
                }}
              >
                <div
                  style={{
                    width: isStory ? '60px' : '52px',
                    height: isStory ? '60px' : '52px',
                    borderRadius: '16px',
                    backgroundColor: '#E8F0EA',
                    color: '#14532D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={isStory ? 30 : 26} strokeWidth={2.2} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: isStory ? '27px' : '23px',
                      fontWeight: 700,
                      color: '#1A1A1A',
                      lineHeight: 1.2,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      marginTop: '7px',
                      fontSize: isStory ? '21px' : '18px',
                      lineHeight: 1.32,
                      color: '#4E524C',
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: isStory ? '44px' : '24px',
            backgroundColor: '#14532D',
            color: '#FFFFFF',
            borderRadius: '28px',
            padding: isStory ? '44px 42px' : '30px 36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '34px',
            boxShadow: '0 12px 28px rgba(20, 83, 45, 0.18)',
          }}
        >
          <div style={{ flex: '1 1 auto', minWidth: 0 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '18px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#BBF7D0',
              }}
            >
              <QrCode size={20} />
              Escanea el QR o entra desde el enlace
            </div>

            <div
              style={{
                marginTop: '12px',
                fontSize: isStory ? '36px' : '31px',
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.015em',
                color: '#FFFFFF',
              }}
            >
              Accede gratis desde tu celular
            </div>

            <div
              style={{
                marginTop: '16px',
                display: 'inline-block',
                backgroundColor: 'rgba(255,255,255,0.14)',
                border: '1.5px solid rgba(255,255,255,0.28)',
                borderRadius: '14px',
                padding: '12px 20px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: isStory ? '24px' : '22px',
                fontWeight: 600,
                color: '#FFFFFF',
              }}
            >
              {DISPLAY_LINK}
            </div>

            <div
              style={{
                marginTop: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '18px',
                fontSize: isStory ? '21px' : '18.5px',
                fontWeight: 600,
                color: '#E8F0EA',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <CheckCircle2 size={20} color="#86EFAC" />
                100% gratis
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <CheckCircle2 size={20} color="#86EFAC" />
                Sin registro
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <Lock size={19} color="#86EFAC" />
                No guarda tus datos
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '22px',
              padding: isStory ? '22px' : '18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flexShrink: 0,
              boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
            }}
          >
            <svg
              width={isStory ? 280 : 236}
              height={isStory ? 280 : 236}
              viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
              shapeRendering="crispEdges"
              role="img"
              aria-label="Código QR hacia CalculaChile — acceso OMIL Pudahuel"
            >
              <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
              <path d={pathD} fill="#0F291A" />
            </svg>
            <div
              style={{
                marginTop: '8px',
                fontSize: '16px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: '#14532D',
              }}
            >
              ESCANEA AQUÍ
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: isStory ? '28px' : '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '16px',
            color: '#6B6E68',
          }}
        >
          <span>Cálculos referenciales basados en normativa oficial vigente en Chile (2026)</span>
          <span style={{ fontWeight: 700, color: '#14532D' }}>calculadorachile.cl</span>
        </div>
      </div>
    </div>
  );
}

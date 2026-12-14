// ============================================
// Afiche tipográfico editorial — OMIL Pudahuel + CalculaChile
// ----------------------------------------------
// Sin fotografías artificiales, sin tarjetas redondeadas, sin espacio desperdiciado.
//   - /omil-pudahuel/ficha?formato=feed   -> 1080×1350 (Instagram / Facebook 4:5, ítems 01–06)
//   - /omil-pudahuel/ficha?formato=story  -> 1080×1920 (Instagram Story / WhatsApp 9:16, ítems 01–08)
// Incluye logos oficiales Pudahuel + OMIL Pudahuel + CalculadoraChile y QR ISO/IEC 18004 real.
// ============================================

import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { encodeQrCode, qrCodeToSvgPath } from '@/lib/qr/encode';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/omil-pudahuel/ficha',
  title: 'Ficha editorial OMIL Pudahuel — CalculaChile',
  description: 'Afiche editorial para difusión en redes sociales de OMIL Pudahuel.',
  noIndex: true,
});

const QR_TARGET_URL = 'https://calculadorachile.cl/ir/omil-pudahuel-qr';
const DISPLAY_LINK = 'calculadorachile.cl/ir/omil-pudahuel';

const ALL_ITEMS = [
  {
    num: '01',
    title: 'Sueldo Líquido 2026',
    desc: 'Descuentos AFP, Fonasa/Isapre, AFC y cálculo inverso para entrevistas.',
  },
  {
    num: '02',
    title: 'Finiquito Laboral',
    desc: 'Indemnización por años de servicio, vacaciones proporcionales y mes de aviso.',
  },
  {
    num: '03',
    title: 'Seguro de Cesantía',
    desc: 'Giros estimados desde Cuenta Individual AFC y Fondo Solidario.',
  },
  {
    num: '04',
    title: 'Sueldo Part-Time',
    desc: 'Pago proporcional de 20 a 30 horas ajustado a la jornada legal de 42 h.',
  },
  {
    num: '05',
    title: 'Boleta de Honorarios',
    desc: 'Retención vigente de 15,25% (2026) y cambio legal a 16% desde enero 2027.',
  },
  {
    num: '06',
    title: 'Licencia Médica',
    desc: 'Días de carencia, requisitos y monto estimado del subsidio laboral.',
  },
  {
    num: '07',
    title: 'Horas Extra y Feriados',
    desc: 'Valor hora ordinaria y recargo mínimo legal del 50% por hora extraordinaria.',
  },
  {
    num: '08',
    title: 'Subsidios al Empleo',
    desc: 'Subsidio Unificado al Empleo, Bono Mujer Trabajadora y más de 110 cálculos.',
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
  const items = isStory
    ? ALL_ITEMS
    : [
        ...ALL_ITEMS.slice(0, 5),
        {
          num: '06',
          title: 'Licencia y Subsidios',
          desc: 'Licencia médica, Subsidio al Empleo, horas extra y más de 110 cálculos.',
        },
      ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-start overflow-auto bg-[#141413]"
      style={{ margin: 0, padding: 0 }}
    >
      <div
        id="ficha-omil-canvas"
        style={{
          width: `${width}px`,
          minWidth: `${width}px`,
          flexShrink: 0,
          height: `${height}px`,
          backgroundColor: '#F5F1E8',
          color: '#141413',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Cinta superior 4 colores oficiales de Pudahuel */}
        <div style={{ display: 'flex', width: '100%', height: isStory ? '12px' : '10px', flexShrink: 0 }}>
          <div style={{ flex: 1, backgroundColor: '#FBBF00' }} />
          <div style={{ flex: 1, backgroundColor: '#9E0B68' }} />
          <div style={{ flex: 1, backgroundColor: '#009944' }} />
          <div style={{ flex: 1, backgroundColor: '#0072BC' }} />
        </div>

        {/* Cabezal institucional blanco con los 3 logos oficiales */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '2.5px solid #141413',
            padding: isStory ? '22px 52px' : '16px 50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div
              style={{
                width: isStory ? '96px' : '86px',
                height: isStory ? '88px' : '80px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/omil/logo-pudahuel.jpg"
                alt="Municipalidad de Pudahuel"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: 'scale(1.42)',
                  transformOrigin: '48% 48%',
                  display: 'block',
                }}
              />
            </div>

            <div style={{ width: '1.5px', height: isStory ? '56px' : '50px', backgroundColor: '#D6D1C6' }} />

            <div
              style={{
                width: isStory ? '186px' : '170px',
                height: isStory ? '90px' : '84px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/omil/logo-omil-pudahuel.jpg"
                alt="OMIL Pudahuel"
                style={{
                  width: '100%',
                  height: 'auto',
                  transform: 'scale(1.12)',
                  transformOrigin: '47% 50%',
                  display: 'block',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div
              style={{
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#5C5A52',
                textAlign: 'right',
                lineHeight: 1.3,
              }}
            >
              DIFUSIÓN
              <br />
              CONJUNTA
            </div>
            <div style={{ width: '1.5px', height: isStory ? '56px' : '50px', backgroundColor: '#D6D1C6' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-nav-3x.png"
              alt="CalculadoraChile"
              style={{ height: isStory ? '52px' : '46px', width: 'auto', display: 'block' }}
            />
          </div>
        </div>

        {/* Hero tipográfico a sangre completa en magenta Pudahuel — cero foto falsa, impacto inmediato */}
        <div
          style={{
            backgroundColor: '#9E0B68',
            borderBottom: '3px solid #141413',
            padding: isStory ? '54px 52px 52px' : '38px 50px 36px',
            color: '#FFFFFF',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {/* Acento vertical amarillo Pudahuel a la izquierda */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: '14px',
              backgroundColor: '#FBBF00',
            }}
          />

          <div
            style={{
              fontFamily: 'var(--font-geist-mono), monospace',
              fontSize: isStory ? '18px' : '16px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#FBBF00',
            }}
          >
            ORIENTACIÓN LABORAL GRATUITA · CHILE 2026
          </div>

          <h1
            style={{
              margin: isStory ? '18px 0 0' : '14px 0 0',
              fontSize: isStory ? '80px' : '66px',
              lineHeight: 1.0,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
            }}
          >
            ¿Dudas con tu sueldo,
            <br />
            <span style={{ color: '#FBBF00' }}>finiquito o cesantía?</span>
          </h1>

          <p
            style={{
              margin: isStory ? '26px 0 0' : '18px 0 0',
              fontSize: isStory ? '28px' : '23px',
              lineHeight: 1.35,
              color: '#FBE8F3',
              maxWidth: '940px',
            }}
          >
            Calcúlalo en segundos con parámetros oficiales vigentes{' '}
            <strong style={{ color: '#FFFFFF', fontWeight: 700 }}>
              (Dirección del Trabajo, SII, AFC y Previred)
            </strong>
            . Gratis, sin cuenta y sin pedir tu RUT.
          </p>
        </div>

        {/* Grilla editorial completa que llena todo el espacio útil sin huecos muertos */}
        <div
          style={{
            flex: '1 1 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gridAutoRows: '1fr',
            backgroundColor: '#F5F1E8',
          }}
        >
          {items.map((item, idx) => {
            const isRightCol = idx % 2 === 1;
            const isLastRow = idx >= items.length - 2;
            return (
              <div
                key={item.num}
                style={{
                  padding: isStory ? '30px 44px' : '24px 44px',
                  borderRight: isRightCol ? 'none' : '1.5px solid #C8C1B2',
                  borderBottom: isLastRow ? 'none' : '1.5px solid #C8C1B2',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-geist-mono), monospace',
                      fontSize: isStory ? '26px' : '22px',
                      fontWeight: 700,
                      color: idx % 2 === 0 ? '#9E0B68' : '#14532D',
                      flexShrink: 0,
                    }}
                  >
                    {item.num}
                  </span>
                  <div
                    style={{
                      fontSize: isStory ? '30px' : '25px',
                      fontWeight: 800,
                      color: '#141413',
                      lineHeight: 1.15,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {item.title}
                  </div>
                </div>
                <div
                  style={{
                    marginTop: isStory ? '10px' : '8px',
                    paddingLeft: isStory ? '44px' : '38px',
                    fontSize: isStory ? '22px' : '18.5px',
                    lineHeight: 1.34,
                    color: '#3F3D38',
                  }}
                >
                  {item.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie arquitectónico limpio en tinta oscura con QR real ISO/IEC 18004 */}
        <div
          style={{
            backgroundColor: '#141816',
            borderTop: '5px solid #141413',
            color: '#FFFFFF',
            padding: isStory ? '44px 52px 48px' : '32px 50px 34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '34px',
            flexShrink: 0,
          }}
        >
          <div style={{ flex: '1 1 auto', minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: isStory ? '18px' : '15.5px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#FBBF00',
              }}
            >
              ACCESO DIRECTO DESDE TU CELULAR
            </div>

            <div
              style={{
                marginTop: '12px',
                fontSize: isStory ? '40px' : '33px',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              Escanea el QR o entra al enlace
            </div>

            <div
              style={{
                marginTop: '20px',
                display: 'inline-block',
                border: '1.5px solid rgba(255,255,255,0.45)',
                backgroundColor: 'rgba(255,255,255,0.08)',
                padding: isStory ? '14px 20px' : '12px 18px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: isStory ? '23px' : '22px',
                fontWeight: 600,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              {DISPLAY_LINK}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderTop: '5px solid #FBBF00',
              padding: isStory ? '16px 16px 12px' : '14px 14px 10px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <svg
              width={isStory ? 252 : 220}
              height={isStory ? 252 : 220}
              viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
              shapeRendering="crispEdges"
              role="img"
              aria-label="Código QR hacia CalculaChile — difusión OMIL Pudahuel"
            >
              <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
              <path d={pathD} fill="#141413" />
            </svg>
            <div
              style={{
                marginTop: '6px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#141413',
              }}
            >
              ESCANEA AQUÍ
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

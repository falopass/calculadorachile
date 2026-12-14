// ============================================
// Afiche editorial para difusión en redes sociales — OMIL Pudahuel + CalculaChile
// ----------------------------------------------
// Estética de afiche impreso chileno (sin tarjetas redondeadas, sin íconos genéricos).
//   - /omil-pudahuel/ficha?formato=feed   -> 1080×1350 (Instagram / Facebook 4:5)
//   - /omil-pudahuel/ficha?formato=story  -> 1080×1920 (Instagram Story / WhatsApp 9:16)
// Incluye logos oficiales de Pudahuel + OMIL Pudahuel + CalculadoraChile y QR ISO/IEC 18004 real.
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

const LEDGER_ITEMS = [
  {
    num: '01',
    title: 'Sueldo Líquido 2026',
    desc: 'AFP, Fonasa/Isapre, AFC y cálculo inverso para entrevistas.',
  },
  {
    num: '02',
    title: 'Finiquito Laboral',
    desc: 'Indemnización, vacaciones proporcionales y mes de aviso.',
  },
  {
    num: '03',
    title: 'Seguro de Cesantía',
    desc: 'Giros estimados en cuenta individual AFC y Fondo Solidario.',
  },
  {
    num: '04',
    title: 'Sueldo Part-Time',
    desc: 'Pago proporcional de 20 a 30 h según jornada legal de 42 h.',
  },
  {
    num: '05',
    title: 'Boleta de Honorarios',
    desc: 'Retención vigente 15,25% (2026) y cambio a 16% en 2027.',
  },
  {
    num: '06',
    title: 'Licencia y Subsidios',
    desc: 'Licencia médica, Subsidio al Empleo y más de 110 cálculos.',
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
        {/* Cinta cromática de 4 colores del emblema oficial de Pudahuel (corte recto) */}
        <div style={{ display: 'flex', width: '100%', height: '10px', flexShrink: 0 }}>
          <div style={{ flex: 1, backgroundColor: '#FBBF00' }} />
          <div style={{ flex: 1, backgroundColor: '#9E0B68' }} />
          <div style={{ flex: 1, backgroundColor: '#009944' }} />
          <div style={{ flex: 1, backgroundColor: '#0072BC' }} />
        </div>

        {/* Cabezal institucional blanco limpio: Pudahuel + OMIL Pudahuel | CalculadoraChile */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '2px solid #141413',
            padding: isStory ? '22px 54px' : '16px 52px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Logo oficial Municipalidad de Pudahuel (recorte óptico limpio sobre blanco) */}
            <div
              style={{
                width: isStory ? '96px' : '86px',
                height: isStory ? '86px' : '78px',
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
                  transform: 'scale(1.45)',
                  transformOrigin: '48% 48%',
                  display: 'block',
                }}
              />
            </div>

            <div style={{ width: '1.5px', height: isStory ? '54px' : '48px', backgroundColor: '#D6D1C6' }} />

            {/* Logo oficial OMIL Pudahuel */}
            <div
              style={{
                width: isStory ? '176px' : '156px',
                height: isStory ? '78px' : '70px',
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
                  transform: 'scale(1.18)',
                  transformOrigin: '47% 54%',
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
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#6B6860',
                textAlign: 'right',
                lineHeight: 1.3,
              }}
            >
              DIFUSIÓN
              <br />
              CONJUNTA
            </div>
            <div style={{ width: '1.5px', height: isStory ? '54px' : '48px', backgroundColor: '#D6D1C6' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-nav-3x.png"
              alt="CalculadoraChile"
              style={{ height: isStory ? '52px' : '46px', width: 'auto', display: 'block' }}
            />
          </div>
        </div>

        {/* Franja fotográfica documental a sangre completa (0px border-radius) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: isStory ? '440px' : '248px',
            overflow: 'hidden',
            borderBottom: '2px solid #141413',
            flexShrink: 0,
            backgroundColor: '#26211B',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/omil/editorial-desk.png"
            alt="Persona revisando apuntes laborales en escritorio con luz natural"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: isStory ? '58% 48%' : '56% 52%',
              display: 'block',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '52px',
              bottom: '0',
              backgroundColor: '#9E0B68',
              color: '#FFFFFF',
              padding: '9px 18px',
              fontFamily: 'var(--font-geist-mono), monospace',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '0.11em',
              textTransform: 'uppercase',
            }}
          >
            ORIENTACIÓN LABORAL GRATUITA · CHILE 2026
          </div>
        </div>

        {/* Zona editorial principal en papel cálido: titular + índice numerado de imprenta */}
        <div
          style={{
            flex: '1 1 auto',
            padding: isStory ? '48px 54px 44px' : '32px 52px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Titular de alto impacto editorial */}
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: isStory ? '68px' : '54px',
                lineHeight: 1.03,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#141413',
              }}
            >
              ¿Dudas con tu sueldo,
              <br />
              <span
                style={{
                  color: '#9E0B68',
                }}
              >
                finiquito o cesantía?
              </span>
            </h1>
            <p
              style={{
                margin: isStory ? '22px 0 0' : '12px 0 0',
                fontSize: isStory ? '25px' : '21px',
                lineHeight: 1.38,
                color: '#3A3935',
                maxWidth: '920px',
              }}
            >
              Resuélvelo en segundos con cifras oficiales vigentes{' '}
              <strong style={{ color: '#141413', fontWeight: 700 }}>
                (Dirección del Trabajo, SII, AFC y Previred)
              </strong>
              . Sin crear cuenta y sin pedir tu RUT.
            </p>
          </div>

          {/* Índice editorial 2 columnas con filetes rectos — CERO cards redondeadas, CERO íconos */}
          <div
            style={{
              marginTop: isStory ? '40px' : '22px',
              borderTop: '2.5px solid #141413',
              borderBottom: '2px solid #141413',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            }}
          >
            {LEDGER_ITEMS.map((item, idx) => {
              const isRightCol = idx % 2 === 1;
              const isLastRow = idx >= 4;
              return (
                <div
                  key={item.num}
                  style={{
                    padding: isStory
                      ? isRightCol
                        ? '28px 0 28px 34px'
                        : '28px 34px 28px 0'
                      : isRightCol
                        ? '18px 0 18px 28px'
                        : '18px 28px 18px 0',
                    borderRight: isRightCol ? 'none' : '1.5px solid #CFC9BC',
                    borderBottom: isLastRow ? 'none' : '1.5px solid #CFC9BC',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '16px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-geist-mono), monospace',
                      fontSize: isStory ? '24px' : '20px',
                      fontWeight: 700,
                      color: idx % 2 === 0 ? '#9E0B68' : '#14532D',
                      flexShrink: 0,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {item.num}
                  </span>
                  <div>
                    <div
                      style={{
                        fontSize: isStory ? '27px' : '22px',
                        fontWeight: 700,
                        color: '#141413',
                        lineHeight: 1.18,
                        letterSpacing: '-0.015em',
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        marginTop: '5px',
                        fontSize: isStory ? '20px' : '16.5px',
                        lineHeight: 1.32,
                        color: '#4B4943',
                      }}
                    >
                      {item.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie arquitectónico a sangre completa en tinta oscura (0px border-radius) */}
        <div
          style={{
            backgroundColor: '#141816',
            borderTop: '5px solid #9E0B68',
            color: '#FFFFFF',
            padding: isStory ? '44px 54px 48px' : '30px 52px 32px',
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
                fontSize: isStory ? '17px' : '15px',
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
                marginTop: '10px',
                fontSize: isStory ? '36px' : '30px',
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              Escanea el QR o entra al enlace
            </div>

            {/* URL garantizada en una sola línea en Feed y Story */}
            <div
              style={{
                marginTop: '16px',
                display: 'inline-block',
                border: '1.5px solid rgba(255,255,255,0.4)',
                backgroundColor: 'rgba(255,255,255,0.07)',
                padding: isStory ? '12px 18px' : '11px 18px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: isStory ? '22px' : '21px',
                fontWeight: 600,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              {DISPLAY_LINK}
            </div>

            <div
              style={{
                marginTop: '18px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: isStory ? '16px' : '14.5px',
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: '#D4DCD7',
                textTransform: 'uppercase',
              }}
            >
              100% GRATIS &nbsp;/&nbsp; SIN REGISTRO &nbsp;/&nbsp; NO GUARDA TUS DATOS
            </div>

            <div
              style={{
                marginTop: '12px',
                fontSize: '14px',
                color: '#9AA39D',
              }}
            >
              Estimaciones referenciales basadas en normativa chilena vigente · calculadorachile.cl
            </div>
          </div>

          {/* Placa cuadrada blanca recta (0px) con QR ISO/IEC 18004 real */}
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
              width={isStory ? 244 : 216}
              height={isStory ? 244 : 216}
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

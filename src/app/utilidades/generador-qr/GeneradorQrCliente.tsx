'use client';

import { useMemo, useState } from 'react';
import { codificarQr, qrASvg, type NivelCorreccion } from '@/lib/calculations/qr-encoder';
import { CLASE_BOTON, CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

type TipoQr = 'texto' | 'wifi';
type Seguridad = 'WPA' | 'WEP' | 'nopass';

/** Escapa caracteres especiales del formato WIFI: de los QR. */
function escaparWifi(valor: string): string {
  return valor.replace(/([\\;,:"])/g, '\\$1');
}

function descargar(nombre: string, contenido: Blob) {
  const url = URL.createObjectURL(contenido);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function GeneradorQrCliente() {
  const [tipo, setTipo] = useState<TipoQr>('texto');
  const [texto, setTexto] = useState('https://calculadorachile.cl');
  const [ssid, setSsid] = useState('');
  const [clave, setClave] = useState('');
  const [seguridad, setSeguridad] = useState<Seguridad>('WPA');
  const [nivel, setNivel] = useState<NivelCorreccion>('M');

  const contenido =
    tipo === 'wifi'
      ? `WIFI:T:${seguridad};S:${escaparWifi(ssid)};${seguridad === 'nopass' ? '' : `P:${escaparWifi(clave)};`};`
      : texto;

  const resultado = useMemo(() => {
    if (tipo === 'wifi' && !ssid.trim()) return { error: 'Escribe el nombre de la red Wi-Fi.' };
    try {
      const qr = codificarQr(contenido, { nivel });
      return { svg: qrASvg(qr, { escala: 8 }), version: qr.version, tamano: qr.tamano };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'No se pudo generar el código.' };
    }
  }, [contenido, nivel, tipo, ssid]);

  function descargarSvg() {
    if ('error' in resultado) return;
    descargar('codigo-qr.svg', new Blob([resultado.svg], { type: 'image/svg+xml' }));
  }

  function descargarPng() {
    if ('error' in resultado) return;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([resultado.svg], { type: 'image/svg+xml' }));
    img.onload = () => {
      const lado = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = lado;
      canvas.height = lado;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, lado, lado);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) descargar('codigo-qr.png', blob);
      }, 'image/png');
    };
    img.src = url;
  }

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-qr">
      <h2 id="herramienta-qr" className="text-xl font-bold text-neutral-900">
        Crea tu código QR
      </h2>
      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_minmax(0,280px)]">
        <div className="space-y-4">
          <fieldset>
            <legend className={CLASE_ETIQUETA}>Tipo de contenido</legend>
            <div className="mt-2 flex gap-4 text-sm text-neutral-800">
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="tipo-qr" checked={tipo === 'texto'} onChange={() => setTipo('texto')} />
                Enlace o texto
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="tipo-qr" checked={tipo === 'wifi'} onChange={() => setTipo('wifi')} />
                Red Wi-Fi
              </label>
            </div>
          </fieldset>
          {tipo === 'texto' ? (
            <label className={CLASE_ETIQUETA}>
              Enlace o texto
              <textarea className={`${CLASE_INPUT} min-h-[6rem] resize-y`} value={texto} onChange={(e) => setTexto(e.target.value)} />
            </label>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={CLASE_ETIQUETA}>
                Nombre de la red (SSID)
                <input className={CLASE_INPUT} value={ssid} onChange={(e) => setSsid(e.target.value)} autoComplete="off" />
              </label>
              <label className={CLASE_ETIQUETA}>
                Seguridad
                <select className={CLASE_INPUT} value={seguridad} onChange={(e) => setSeguridad(e.target.value as Seguridad)}>
                  <option value="WPA">WPA/WPA2/WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Sin contraseña</option>
                </select>
              </label>
              {seguridad !== 'nopass' ? (
                <label className={`${CLASE_ETIQUETA} sm:col-span-2`}>
                  Contraseña
                  <input className={CLASE_INPUT} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="off" />
                </label>
              ) : null}
            </div>
          )}
          <label className={CLASE_ETIQUETA}>
            Corrección de errores
            <select className={CLASE_INPUT} value={nivel} onChange={(e) => setNivel(e.target.value as NivelCorreccion)}>
              <option value="L">Baja (L, ~7%): más capacidad</option>
              <option value="M">Media (M, ~15%): recomendada</option>
              <option value="Q">Alta (Q, ~25%)</option>
              <option value="H">Máxima (H, ~30%): para imprimir con logo</option>
            </select>
          </label>
        </div>
        <div aria-live="polite">
          {'error' in resultado ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{resultado.error}</p>
          ) : (
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- el SVG se genera en memoria como data URI; next/image no lo optimiza. */}
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(resultado.svg)}`}
                alt="Código QR generado"
                width={280}
                height={280}
                className="h-auto w-full rounded-2xl border border-neutral-200"
              />
              <p className="mt-2 text-xs text-neutral-500">
                Versión {resultado.version} · {resultado.tamano}×{resultado.tamano} módulos
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={CLASE_BOTON} onClick={descargarPng}>
                  Descargar PNG
                </button>
                <button type="button" className={CLASE_BOTON_SECUNDARIO} onClick={descargarSvg}>
                  SVG
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

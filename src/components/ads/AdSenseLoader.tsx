'use client';

/**
 * Carga AdSense (anuncios automáticos) salvo en visitas de bots, previews o pruebas.
 *
 * Bloquea anuncios cuando:
 *  - el host no es el dominio de producción (calculadorachile.cl)
 *  - la URL trae ?noads=1  (deja una cookie por 30 días; ?noads=0 la borra)
 *  - existe la cookie cc_noads=1
 *  - el navegador está automatizado (navigator.webdriver, HeadlessChrome, Playwright,
 *    Puppeteer, Selenium, PhantomJS) o tiene viewport 0x0
 *
 * Además retrasa la inyección de adsbygoogle.js hasta que la pestaña esté visible
 * y ocurra la primera interacción real del usuario (o un respaldo de 3 s en pestaña
 * visible), evitando impresiones inválidas de scrapers en segundo plano.
 */
import { useEffect } from 'react';

const NOADS_COOKIE = 'cc_noads';
const THIRTY_DAYS = 60 * 60 * 24 * 30;
const PROD_HOSTNAME = 'calculadorachile.cl';
const INTERACTION_FALLBACK_MS = 3000;
const AUTOMATION_UA_RE = /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Selenium|Scrapy/i;

export function isAdSenseBlocked(): boolean {
  try {
    if (typeof window === 'undefined') return true;
    const param = new URLSearchParams(window.location.search).get('noads');
    if (param === '1') {
      document.cookie = `${NOADS_COOKIE}=1; path=/; max-age=${THIRTY_DAYS}; SameSite=Lax; Secure`;
      return true;
    }
    if (param === '0') {
      document.cookie = `${NOADS_COOKIE}=; path=/; max-age=0; SameSite=Lax; Secure`;
    }
    if (window.location.hostname !== PROD_HOSTNAME) return true;
    if (document.cookie.split('; ').includes(`${NOADS_COOKIE}=1`)) return true;
    if (navigator.webdriver) return true;
    if (AUTOMATION_UA_RE.test(navigator.userAgent)) return true;
    if (window.innerWidth === 0 && window.innerHeight === 0) return true;
  } catch {
    return true;
  }
  return false;
}

/**
 * AdSenseLoader - inyecta adsbygoogle.js desde el cliente, respetando el modo
 * sin anuncios y las protecciones contra tráfico no válido.
 */
export default function AdSenseLoader({ client }: { client: string }) {
  useEffect(() => {
    if (isAdSenseBlocked()) return;
    if (document.querySelector('script[data-adsense-loader]')) return;

    let loaded = false;
    let armed = false;
    let fallbackTimer: number | null = null;
    const interactionEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'wheel',
      'touchstart',
    ];

    function cleanup() {
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, triggerLoad);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }

    function injectScript() {
      if (loaded) return;
      if (document.visibilityState !== 'visible') return;
      if (isAdSenseBlocked()) {
        cleanup();
        return;
      }
      loaded = true;
      cleanup();
      if (document.querySelector('script[data-adsense-loader]')) return;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      script.crossOrigin = 'anonymous';
      script.dataset.adsenseLoader = '1';
      document.head.appendChild(script);
    }

    function triggerLoad(event: Event) {
      if (!event.isTrusted) return;
      if (document.visibilityState === 'visible') {
        injectScript();
      }
    }

    function armWhenVisible() {
      if (loaded || document.visibilityState !== 'visible') return;
      if (!armed) {
        armed = true;
        for (const evt of interactionEvents) {
          window.addEventListener(evt, triggerLoad, { passive: true });
        }
      }
      if (fallbackTimer === null) {
        fallbackTimer = window.setTimeout(() => {
          fallbackTimer = null;
          injectScript();
        }, INTERACTION_FALLBACK_MS);
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') {
        armWhenVisible();
      } else if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    if (document.visibilityState === 'visible') {
      armWhenVisible();
    }

    return cleanup;
  }, [client]);

  return null;
}

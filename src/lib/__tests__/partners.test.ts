import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  PARTNER_CALCULATOR_IDS,
  SPONSORED_DISCLOSURE_TEXT,
  getPartnerOffer,
  isPartnerCalculatorId,
  sanitizePartnerUrl,
} from '../partners';

describe('partners', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('expone las 6 calculadoras de alta intención en la allowlist', () => {
    expect(PARTNER_CALCULATOR_IDS).toEqual([
      'soap-2027',
      'finiquito',
      'credito-hipotecario',
      'boleta-honorarios',
      'iva',
      'patente-comercial',
    ]);
    expect(isPartnerCalculatorId('soap-2027')).toBe(true);
    expect(isPartnerCalculatorId('sueldo-liquido')).toBe(false);
  });

  it('retorna null para calculadoras fuera de allowlist', () => {
    expect(getPartnerOffer('sueldo-liquido')).toBeNull();
    expect(getPartnerOffer('uf-clp')).toBeNull();
    expect(getPartnerOffer('')).toBeNull();
  });

  it('retorna modo official sin rel="sponsored" ni disclosure cuando no hay env vars', () => {
    vi.stubEnv('NEXT_PUBLIC_PARTNER_SOAP_URL', '');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_LABORAL_URL', '');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL', '');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_PYME_URL', '');

    for (const id of PARTNER_CALCULATOR_IDS) {
      const offer = getPartnerOffer(id);
      expect(offer).not.toBeNull();
      expect(offer?.mode).toBe('official');
      expect(offer?.rel).toBe('noopener noreferrer');
      expect(offer?.disclosure).toBeNull();
      expect(offer?.href.startsWith('https://')).toBe(true);
    }

    expect(getPartnerOffer('soap-2027')?.href).toContain('cmfchile.cl');
    expect(getPartnerOffer('finiquito')?.href).toContain('dt.gob.cl');
    expect(getPartnerOffer('credito-hipotecario')?.href).toContain('cmfchile.cl');
    expect(getPartnerOffer('boleta-honorarios')?.href).toContain('sii.cl');
    expect(getPartnerOffer('iva')?.href).toContain('sii.cl');
    expect(getPartnerOffer('patente-comercial')?.href).toContain('sii.cl');
  });

  it('retorna modo sponsored con rel="sponsored noopener noreferrer" y aviso transparente cuando se inyecta env var https://', () => {
    vi.stubEnv('NEXT_PUBLIC_PARTNER_SOAP_URL', 'https://partner.ejemplo.cl/soap-2027?ref=cc');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_LABORAL_URL', 'https://partner.ejemplo.cl/laboral');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL', 'https://partner.ejemplo.cl/hipotecario');
    vi.stubEnv('NEXT_PUBLIC_PARTNER_PYME_URL', 'https://partner.ejemplo.cl/pyme');

    const soapOffer = getPartnerOffer('soap-2027');
    expect(soapOffer?.mode).toBe('sponsored');
    expect(soapOffer?.href).toBe('https://partner.ejemplo.cl/soap-2027?ref=cc');
    expect(soapOffer?.rel).toBe('sponsored noopener noreferrer');
    expect(soapOffer?.disclosure).toBe(SPONSORED_DISCLOSURE_TEXT);

    const finiquitoOffer = getPartnerOffer('finiquito');
    expect(finiquitoOffer?.mode).toBe('sponsored');
    expect(finiquitoOffer?.href).toBe('https://partner.ejemplo.cl/laboral');

    const hipOffer = getPartnerOffer('credito-hipotecario');
    expect(hipOffer?.mode).toBe('sponsored');
    expect(hipOffer?.href).toBe('https://partner.ejemplo.cl/hipotecario');

    for (const pymeId of ['boleta-honorarios', 'iva', 'patente-comercial'] as const) {
      const pymeOffer = getPartnerOffer(pymeId);
      expect(pymeOffer?.mode).toBe('sponsored');
      expect(pymeOffer?.href).toBe('https://partner.ejemplo.cl/pyme');
      expect(pymeOffer?.rel).toBe('sponsored noopener noreferrer');
      expect(pymeOffer?.disclosure).toBe(SPONSORED_DISCLOSURE_TEXT);
    }
  });

  it('rechaza URLs inseguras o malformadas (javascript:, http://, data:, credenciales) y cae a modo official', () => {
    const unsafeUrls = [
      'javascript:alert(1)',
      'http://partner.ejemplo.cl/soap',
      'data:text/html,<script>alert(1)</script>',
      'https://user:pass@partner.ejemplo.cl/soap',
      'https://localhost/soap',
      'not-a-url',
      '   ',
    ];

    for (const unsafe of unsafeUrls) {
      expect(sanitizePartnerUrl(unsafe)).toBeNull();
      vi.stubEnv('NEXT_PUBLIC_PARTNER_SOAP_URL', unsafe);
      const offer = getPartnerOffer('soap-2027');
      expect(offer?.mode).toBe('official');
      expect(offer?.rel).toBe('noopener noreferrer');
      expect(offer?.disclosure).toBeNull();
      expect(offer?.href).toContain('cmfchile.cl');
    }
  });
});

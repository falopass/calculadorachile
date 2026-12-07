import { describe, expect, it } from 'vitest';
import { diasEntreIso, domingoDePascua, enesimoDiaSemana, proximoHito } from '../fechas-eventos';
import { EVENTOS_CHILE, getEventoChile, hitosDelEvento } from '@/data/eventos-chile';

describe('fechas-eventos', () => {
  it('calcula el domingo de Pascua', () => {
    expect(domingoDePascua(2026)).toBe('2026-04-05');
    expect(domingoDePascua(2027)).toBe('2027-03-28');
    expect(domingoDePascua(2028)).toBe('2028-04-16');
  });

  it('calcula el n-ésimo domingo del mes', () => {
    expect(enesimoDiaSemana(2027, 5, 0, 2)).toBe('2027-05-09');
    expect(enesimoDiaSemana(2027, 6, 0, 3)).toBe('2027-06-20');
    expect(enesimoDiaSemana(2027, 8, 0, 2)).toBe('2027-08-08');
    expect(enesimoDiaSemana(2026, 11, 4, 4)).toBe('2026-11-26');
    expect(enesimoDiaSemana(2027, 2, 0, -1)).toBe('2027-02-28');
  });

  it('cuenta días calendario entre fechas', () => {
    expect(diasEntreIso('2026-12-07', '2026-12-25')).toBe(18);
    expect(diasEntreIso('2026-12-31', '2027-01-01')).toBe(1);
  });

  it('elige el próximo hito vigente y marca los eventos en curso', () => {
    const navidad = getEventoChile('navidad');
    expect(navidad).toBeDefined();
    const prox = proximoHito(hitosDelEvento(navidad!, 2026), '2026-12-07');
    expect(prox?.hito.inicio).toBe('2026-12-25');
    expect(prox?.dias).toBe(18);
    const despues = proximoHito(hitosDelEvento(navidad!, 2026), '2026-12-26');
    expect(despues?.hito.inicio).toBe('2027-12-25');
    const fiestas = getEventoChile('18-de-septiembre')!;
    const enCurso = proximoHito(hitosDelEvento(fiestas, 2027), '2027-09-19');
    expect(enCurso?.enCurso).toBe(true);
    expect(enCurso?.dias).toBe(0);
  });

  it('tiene los 12 eventos del brief con un próximo hito desde hoy', () => {
    expect(EVENTOS_CHILE).toHaveLength(12);
    for (const evento of EVENTOS_CHILE) {
      expect(proximoHito(hitosDelEvento(evento, 2026), '2026-12-07')).not.toBeNull();
    }
  });
});

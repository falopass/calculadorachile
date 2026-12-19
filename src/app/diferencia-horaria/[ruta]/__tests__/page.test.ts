import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RUTAS_DIFERENCIA_HORARIA } from '@/data/diferencia-horaria';
import Page from '../page';

Object.assign(globalThis, { React });

describe('diferencia horaria en el HTML inicial', () => {
  it.each(RUTAS_DIFERENCIA_HORARIA)('$slug no fija el día ni la hora del render', async (ruta) => {
    const page = await Page({ params: Promise.resolve({ ruta: ruta.slug }) });
    // Solo la herramienta: las tablas sí contienen horarios de ejemplo y fechas de cambios.
    const html = renderToStaticMarkup(page.props.children);

    expect(html.match(/--:--:--/g)).toHaveLength(2 + Math.min(ruta.otras.length, 1));
    expect(html).toContain(ruta.principal.ciudad);
    expect(html).not.toMatch(
      /\d{2}:\d{2}|\d{4}-\d{2}-\d{2}|lunes|martes|miércoles|jueves|viernes|sábado|domingo/i,
    );
    expect(html.includes('type="date"')).toBe(Boolean(ruta.comparador));
  });
});

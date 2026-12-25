// ============================================
// Fechas de pago de pensiones 2027 por AFP, aseguradora y caja
// ----------------------------------------------
// Fuente única para las páginas mensuales de pagos y el calendario anual.
// Copiado de la página oficial de cada entidad, revisado el 25-12-2026.
// Solo se guarda el número del día: el día de la semana se calcula aquí,
// así no puede quedar mal escrito. `null` = la entidad aún no lo publica
// (o, en ProVida, lo publica en imágenes que no se han podido revisar).
// La PGU de quien recibe una de estas pensiones se paga el mismo día:
// https://www.spensiones.cl/portal/institucional/594/w3-article-15954.html
// ============================================

export interface CalendarioPension2027 {
  readonly nombre: string;
  /** Grupo dentro de la misma entidad (apellido o tipo de póliza). */
  readonly grupo?: string;
  readonly fuente: string;
  /** Día de pago de enero a diciembre de 2027. */
  readonly dias: readonly (number | null)[];
}

export const FECHA_REVISION_CALENDARIOS = '25 de diciembre de 2026';

const CAPITAL = 'https://www.afpcapital.cl/pensiones/calendario-pago';
const SANTANDER = 'https://banco.santander.cl/rentas-vitalicias';

export const CALENDARIOS_AFP_2027: readonly CalendarioPension2027[] = [
  {
    nombre: 'AFP Cuprum',
    fuente: 'https://www6.cuprum.cl/pensiones/mundo-pensiones/fechas-pago',
    dias: [15, 17, 17, 16, 17, 17, 16, 17, 15, 15, 17, 17],
  },
  {
    nombre: 'AFP Capital',
    grupo: 'apellidos A a L',
    fuente: CAPITAL,
    dias: [18, 18, 19, 19, 19, 18, 19, 18, 14, 18, 18, 17],
  },
  {
    nombre: 'AFP Capital',
    grupo: 'apellidos M a Z',
    fuente: CAPITAL,
    dias: [19, 19, 22, 20, 20, 22, 20, 19, 15, 19, 19, 20],
  },
  {
    nombre: 'AFP ProVida',
    fuente: 'https://www.provida.cl/tu-pension/pago-pension/',
    dias: [19, 18, null, null, null, null, null, null, null, null, null, null],
  },
  {
    nombre: 'AFP PlanVital',
    fuente: 'https://www.planvital.cl/pensionado/pago-pension/calendario',
    dias: [20, 19, 19, 20, 20, 18, 20, 20, 15, 18, 19, null],
  },
  {
    // El título de su página dice 2026, pero los días de la semana son los de 2027.
    nombre: 'AFP Modelo',
    fuente: 'https://nueva.afpmodelo.cl/pensionados/calendario-pago-pensiones',
    dias: [22, 22, 24, 23, 24, 23, 23, 23, 15, 20, 19, 20],
  },
];

export const CALENDARIOS_ASEGURADORAS_2027: readonly CalendarioPension2027[] = [
  {
    nombre: 'BICE Vida',
    fuente: 'https://www.bicevida.cl/renta-vitalicia/calendario-de-pago-de-pensiones',
    dias: [15, 15, 15, 15, 17, 15, 15, 16, 15, 15, 15, 15],
  },
  {
    nombre: 'Santander Rentas Vitalicias (ex Principal)',
    grupo: 'primera fecha',
    fuente: SANTANDER,
    dias: [15, 15, 15, 15, 17, 15, 15, 16, 15, 15, 15, 15],
  },
  {
    nombre: 'Santander Rentas Vitalicias (ex Principal)',
    grupo: 'segunda fecha',
    fuente: SANTANDER,
    dias: [20, 19, 19, 20, 20, 22, 20, 20, 16, 20, 19, 20],
  },
  {
    nombre: 'Penta Vida',
    fuente: 'https://www.pentavida.cl/te-ayudamos/pago-de-pensiones/',
    dias: [18, 18, 18, 16, 18, 17, 15, 18, 15, 18, 18, 16],
  },
  {
    nombre: 'AuguStar',
    fuente: 'https://www.augustarseguros.cl/index.php/rentas-vitalicias-resumen',
    dias: [19, 19, 19, 19, 19, 18, 19, 19, 16, 19, 19, 17],
  },
];

export const CALENDARIO_CAPREDENA_2027: CalendarioPension2027 = {
  nombre: 'Capredena',
  fuente: 'https://www.capredena.gob.cl/noticias/2026/12/23/fechas-de-pago-2027',
  dias: [21, 22, 22, 21, 20, 22, 22, 19, 15, 21, 22, 20],
};

/** AFP que el 25-12-2026 seguían mostrando solo su calendario 2026. */
export const AFP_SIN_CALENDARIO_2027 = [
  {
    nombre: 'AFP Habitat',
    fuente:
      'https://www.afphabitat.cl/pensiones/pagos-de-pension/fechas-de-pago-de-pension/',
  },
  { nombre: 'AFP Uno', fuente: 'https://www.uno.cl/te-puede-interesar/pago-de-pensiones' },
] as const;

export const MESES_2027 = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** «martes 19» para el mes indicado (1 = enero) de 2027. */
export function diaDePago2027(calendario: CalendarioPension2027, mes: number): string {
  const dia = calendario.dias[mes - 1];
  if (dia === null || dia === undefined) return 'Por publicar';
  return `${DIAS_SEMANA[new Date(Date.UTC(2027, mes - 1, dia)).getUTCDay()]} ${dia}`;
}

const enlace = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${texto}</a>`;

const nombreConGrupo = (c: CalendarioPension2027) =>
  `${enlace(c.fuente, c.nombre)}${c.grupo ? `, ${c.grupo}` : ''}`;

/** Filas «quién paga | mes | mes siguiente» para las páginas mensuales. */
export function filasPagoPensiones2027(
  calendarios: readonly CalendarioPension2027[],
  meses: readonly number[],
): string {
  return calendarios
    .map(
      (c) =>
        `<tr><td>${nombreConGrupo(c)}</td>${meses
          .map((mes, i) => {
            const dia = diaDePago2027(c, mes);
            const texto = dia.charAt(0).toUpperCase() + dia.slice(1);
            return `<td>${i === 0 ? `<strong>${texto}</strong>` : texto}</td>`;
          })
          .join('')}</tr>`,
    )
    .join('');
}

/** Tabla del año completo: una fila por mes y una columna por entidad. */
export function tablaAnualPensiones2027(
  calendarios: readonly CalendarioPension2027[],
  titulo: string,
): string {
  const cabecera = calendarios
    .map((c) => `<th scope="col">${nombreConGrupo(c)}</th>`)
    .join('');
  const filas = MESES_2027.map(
    (mes, i) =>
      `<tr><th scope="row">${mes}</th>${calendarios
        .map((c) => `<td>${c.dias[i] ?? '—'}</td>`)
        .join('')}</tr>`,
  ).join('');
  return `<div class="table-scroll"><table><caption>${titulo}</caption><thead><tr><th scope="col">Mes</th>${cabecera}</tr></thead><tbody>${filas}</tbody></table></div>`;
}

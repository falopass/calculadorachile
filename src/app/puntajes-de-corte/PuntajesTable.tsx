'use client';

import Link from 'next/link';
import { useState } from 'react';
import { type UniversidadPaes } from '@/data/puntajes-corte-demre';
import { fieldClass, panelClass, textLinkClass } from '@/app/conversor/styles';

const scoreFormat = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 3 });
const normalize = (value: string) =>
  value
    .toLocaleLowerCase('es-CL')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function PuntajesTable({ universidades }: { universidades: UniversidadPaes[] }) {
  const showUniversity = universidades.length > 1;
  const [university, setUniversity] = useState('');
  const [career, setCareer] = useState('');
  const [myScore, setMyScore] = useState('');
  const [onlyReached, setOnlyReached] = useState(false);
  const [sort, setSort] = useState('score-desc');
  const parsedScore = Number(myScore.trim().replace(',', '.'));
  const validScore =
    /^\d{3,4}(?:[.,]\d{1,3})?$/.test(myScore.trim()) && parsedScore >= 100 && parsedScore <= 1000;
  const careerQuery = normalize(career.trim());
  const rows = universidades
    .filter((item) => !university || item.slug === university)
    .flatMap((institution) => institution.carreras.map((item) => ({ ...item, institution })))
    .filter(
      (item) =>
        normalize(item.nombre + ' ' + item.sede).includes(careerQuery) &&
        (!onlyReached || !validScore || item.ultimoMatriculado <= parsedScore),
    );

  rows.sort((a, b) => {
    if (sort === 'name') return a.nombre.localeCompare(b.nombre, 'es-CL');
    return sort === 'score-asc'
      ? a.ultimoMatriculado - b.ultimoMatriculado
      : b.ultimoMatriculado - a.ultimoMatriculado;
  });

  return (
    <section aria-labelledby="filtrar-puntajes" className={panelClass}>
      <h2 className="mb-2 text-2xl font-bold" id="filtrar-puntajes">
        Compara tu puntaje ponderado
      </h2>
      <p className="mb-4 text-sm text-[var(--foreground-secondary)]">
        Datos referenciales del último proceso (Admisión 2026). Los puntajes de corte varían cada
        año según postulantes, vacantes y ponderaciones: superar el último matriculado no asegura
        cupo.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {showUniversity && (
          <label className="min-w-0 text-sm font-semibold">
            Universidad
            <select
              className={fieldClass}
              value={university}
              onChange={(event) => setUniversity(event.target.value)}
            >
              <option value="">Todas las universidades</option>
              {universidades.map(({ slug, nombre }) => (
                <option value={slug} key={slug}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-sm font-semibold">
          Carrera o sede
          <input
            className={fieldClass}
            type="search"
            value={career}
            onChange={(event) => setCareer(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Tu puntaje ponderado (100 a 1.000)
          <input
            className={fieldClass}
            inputMode="decimal"
            value={myScore}
            placeholder="Ej. 850,5"
            onChange={(event) => setMyScore(event.target.value)}
            aria-invalid={myScore !== '' && !validScore}
          />
        </label>
        <label className="text-sm font-semibold">
          Ordenar por
          <select
            className={fieldClass}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="score-desc">Puntaje de mayor a menor</option>
            <option value="score-asc">Puntaje de menor a mayor</option>
            <option value="name">Nombre de carrera</option>
          </select>
        </label>
      </div>
      <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="h-4 w-4"
          checked={onlyReached && validScore}
          disabled={!validScore}
          onChange={(event) => setOnlyReached(event.target.checked)}
        />
        Mostrar solo carreras cuyo puntaje 2026 alcanzo
      </label>
      <p className="my-3 text-sm text-[var(--foreground-secondary)]" role="status">
        {myScore && !validScore
          ? 'Ingresa un puntaje válido entre 100 y 1.000, sin separador de miles. '
          : ''}
        {rows.length
          ? rows.length + (rows.length === 1 ? ' programa.' : ' programas.')
          : 'No hay programas que coincidan con tu búsqueda.'}
      </p>
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Puntaje del último matriculado por vía regular en 2026
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-2" aria-sort={sort === 'name' ? 'ascending' : 'none'}>
                  Carrera y sede
                </th>
                {showUniversity && (
                  <th scope="col" className="p-2">
                    Universidad
                  </th>
                )}
                <th
                  scope="col"
                  className="p-2"
                  aria-sort={
                    sort === 'score-asc'
                      ? 'ascending'
                      : sort === 'score-desc'
                        ? 'descending'
                        : 'none'
                  }
                >
                  Último matriculado
                </th>
                {validScore && (
                  <th scope="col" className="p-2">
                    Tu diferencia
                  </th>
                )}
                {!showUniversity && (
                  <th scope="col" className="p-2">
                    Ponderaciones 2026
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map(
                ({ codigo, nombre, sede, ultimoMatriculado, ponderaciones, institution }) => {
                  const [nem, ranking, lectora, m1, historia, ciencias, m2] = ponderaciones;
                  const difference = Math.round((parsedScore - ultimoMatriculado) * 1000) / 1000;
                  return (
                    <tr key={codigo} className="border-t border-[var(--border)] align-top">
                      <th scope="row" className="p-2">
                        {nombre}
                        <span className="block font-normal text-[var(--foreground-secondary)]">
                          {sede} · {codigo}
                        </span>
                      </th>
                      {showUniversity && (
                        <td className="p-2">
                          <Link
                            href={'/puntajes-de-corte/' + institution.slug}
                            className={textLinkClass}
                          >
                            {institution.sigla}
                          </Link>
                        </td>
                      )}
                      <td className="p-2 font-mono tabular-nums">
                        {scoreFormat.format(ultimoMatriculado)}
                      </td>
                      {validScore && (
                        <td className="p-2 font-mono tabular-nums">
                          {difference > 0 ? '+' : ''}
                          {scoreFormat.format(difference)}
                        </td>
                      )}
                      {!showUniversity && (
                        <td className="min-w-40 p-2">
                          NEM {nem}% · Ranking {ranking}% · Lectora {lectora}% · M1 {m1}%
                          {historia > 0 && ciencias > 0 && historia === ciencias
                            ? ' · Historia o Ciencias ' + historia + '%'
                            : (historia > 0 ? ' · Historia ' + historia + '%' : '') +
                              (ciencias > 0 ? ' · Ciencias ' + ciencias + '%' : '')}
                          {m2 > 0 && ' · M2 ' + m2 + '%'}
                        </td>
                      )}
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

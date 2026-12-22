/**
 * Envuelve cada tabla del contenido editorial en un contenedor con
 * desplazamiento propio. Sin él, en teléfono `.prose` parte las palabras y
 * las cifras de las celdas («$42. 312») para que la tabla quepa.
 * Las tablas que ya vienen envueltas se dejan igual.
 */
export function envolverTablas(html: string): string {
  return html.replace(
    /(<div class="table-(?:scroll|responsive)">\s*)?(<table\b[\s\S]*?<\/table>)/g,
    (completo: string, envoltorio: string | undefined, tabla: string) =>
      envoltorio ? completo : `<div class="table-scroll">${tabla}</div>`,
  );
}

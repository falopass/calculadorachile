export function fechaUTC(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const fecha = new Date(`${iso}T00:00:00Z`);
  return Number.isFinite(fecha.getTime()) && isoUTC(fecha) === iso ? fecha : null;
}

export function isoUTC(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * 86400000);
}

export function mostrarFecha(iso: string): string {
  const fecha = fechaUTC(iso);
  return fecha
    ? new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' }).format(fecha)
    : 'Fecha no disponible';
}

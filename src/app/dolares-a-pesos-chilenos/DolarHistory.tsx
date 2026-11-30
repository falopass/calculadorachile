'use client';

import { useEffect, useState } from 'react';

type Serie = { fecha: string; valor: number };

export default function DolarHistory() {
  const [rows, setRows] = useState<Serie[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch('https://mindicador.cl/api/dolar')
      .then((r) => r.json())
      .then((data) => { setRows((data.serie ?? []).slice(0, 10)); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, []);
  if (error) return <p className="text-sm text-slate-600">El historial no está disponible temporalmente; el valor actual de arriba se actualiza desde la fuente configurada del sitio.</p>;
  if (loading) return <p className="text-sm text-slate-600">Cargando historial reciente…</p>;
  if (!rows.length) return <p className="text-sm text-slate-600">No hay historial disponible temporalmente.</p>;
  return (
    <div className="overflow-x-auto"><table className="min-w-full text-sm">
      <thead><tr className="border-b text-left"><th className="py-2">Fecha</th><th>Dólar observado</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.fecha} className="border-b"><td className="py-2">{new Date(r.fecha).toLocaleDateString('es-CL')}</td><td>${Math.round(r.valor).toLocaleString('es-CL')}</td></tr>)}</tbody>
    </table></div>
  );
}

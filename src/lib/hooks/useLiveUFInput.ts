'use client';

import { useEffect, useState } from 'react';
import { UF } from '@/lib/values/constants';
import { useLiveValues } from './useLiveValues';

export function useLiveUFInput() {
  const live = useLiveValues({
    initial: { uf: UF.valor, ufFecha: UF.fecha_actualizacion },
  });
  const [valorUF, setValorUF] = useState(String(UF.valor));
  const [editada, setEditada] = useState(false);

  useEffect(() => {
    if (!editada && Number.isFinite(live.uf) && live.uf > 0) setValorUF(String(live.uf));
  }, [editada, live.uf]);

  const origenUF = live.freshness?.uf ?? live.source;
  const fechaUF = live.ufFecha ?? UF.fecha_actualizacion;

  return {
    valorUF,
    alCambiarUF: (nuevo: string) => {
      setEditada(true);
      setValorUF(nuevo);
    },
    fechaUF,
    origenUF,
    etiquetaUF: `Valor UF usado (CLP · ${origenUF === 'fallback' ? 'respaldo' : 'vigente'} al ${fechaUF})`,
  };
}

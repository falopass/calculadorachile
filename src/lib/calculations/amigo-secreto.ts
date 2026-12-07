// ============================================
// Amigo secreto (sorteo con exclusiones)
// --------------------------------------------
// Genera una asignación «derangement»: nadie se regala a sí mismo
// y se respetan exclusiones (parejas, familia). Búsqueda con
// backtracking aleatorio: si existe una asignación válida, la
// encuentra. Los resultados se comparten como enlaces con el
// resultado ofuscado en base64url dentro del #fragmento: no hay
// backend, no se guarda nada y el fragmento no viaja al servidor.
// ============================================

export interface Exclusion {
  de: string;
  a: string;
}

export interface Asignacion {
  quienRegala: string;
  recibe: string;
}

export interface SorteoOpciones {
  participantes: string[];
  exclusiones?: Exclusion[];
  /** Si es true, A→B también impide B→A (evita intercambios cerrados de 2). */
  evitarParesReciprocos?: boolean;
  random?: () => number;
}

export const MAX_PARTICIPANTES = 60;

export function normalizarParticipantes(nombres: string[]): string[] {
  const vistos = new Set<string>();
  const salida: string[] = [];
  for (const nombre of nombres) {
    const limpio = nombre.trim().replace(/\s+/g, ' ').slice(0, 40);
    const clave = limpio.toLocaleLowerCase('es-CL');
    if (!limpio || vistos.has(clave)) continue;
    vistos.add(clave);
    salida.push(limpio);
  }
  return salida;
}

function barajar<T>(lista: T[], random: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Devuelve la asignación o null si las exclusiones la hacen imposible. */
export function sortearAmigoSecreto(opciones: SorteoOpciones): Asignacion[] | null {
  const participantes = normalizarParticipantes(opciones.participantes);
  if (participantes.length < 3) {
    throw new Error('Se necesitan al menos 3 participantes distintos.');
  }
  if (participantes.length > MAX_PARTICIPANTES) {
    throw new Error(`El máximo es ${MAX_PARTICIPANTES} participantes.`);
  }
  const random = opciones.random ?? Math.random;
  const clave = (s: string) => s.toLocaleLowerCase('es-CL');
  const prohibido = new Set<string>();
  for (const ex of opciones.exclusiones ?? []) {
    prohibido.add(`${clave(ex.de)}→${clave(ex.a)}`);
  }
  const puede = (de: string, a: string, asignados: Map<string, string>) => {
    if (clave(de) === clave(a)) return false;
    if (prohibido.has(`${clave(de)}→${clave(a)}`)) return false;
    if (opciones.evitarParesReciprocos && asignados.get(a) === de) return false;
    return true;
  };

  const orden = barajar(participantes, random);
  const asignados = new Map<string, string>();
  const usados = new Set<string>();
  let pasos = 0;
  const LIMITE_PASOS = 200_000;

  const resolver = (i: number): boolean => {
    if (i === orden.length) return true;
    if (++pasos > LIMITE_PASOS) return false;
    const de = orden[i];
    for (const a of barajar(participantes, random)) {
      if (usados.has(a) || !puede(de, a, asignados)) continue;
      asignados.set(de, a);
      usados.add(a);
      if (resolver(i + 1)) return true;
      asignados.delete(de);
      usados.delete(a);
    }
    return false;
  };

  if (!resolver(0)) return null;
  return participantes.map((p) => ({ quienRegala: p, recibe: asignados.get(p) as string }));
}

// ---------- Enlaces privados (base64url, sin backend) ----------

export interface MensajeAmigoSecreto {
  /** Quien abre el enlace. */
  de: string;
  /** A quién le regala. */
  para: string;
  evento?: string;
  presupuesto?: string;
}

function aBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function desdeBase64Url(token: string): string {
  const base = token.replace(/-/g, '+').replace(/_/g, '/');
  const relleno = base.length % 4 === 0 ? '' : '='.repeat(4 - (base.length % 4));
  const binario = atob(base + relleno);
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function codificarMensaje(mensaje: MensajeAmigoSecreto): string {
  const payload = {
    v: 1,
    d: mensaje.de.slice(0, 40),
    p: mensaje.para.slice(0, 40),
    ...(mensaje.evento ? { e: mensaje.evento.slice(0, 60) } : {}),
    ...(mensaje.presupuesto ? { m: mensaje.presupuesto.slice(0, 30) } : {}),
  };
  return aBase64Url(JSON.stringify(payload));
}

export function decodificarMensaje(token: string): MensajeAmigoSecreto | null {
  try {
    if (!/^[A-Za-z0-9_-]{8,600}$/.test(token)) return null;
    const data = JSON.parse(desdeBase64Url(token)) as Record<string, unknown>;
    if (data.v !== 1 || typeof data.d !== 'string' || typeof data.p !== 'string') return null;
    return {
      de: data.d,
      para: data.p,
      evento: typeof data.e === 'string' ? data.e : undefined,
      presupuesto: typeof data.m === 'string' ? data.m : undefined,
    };
  } catch {
    return null;
  }
}

'use client';

import { useState } from 'react';
import {
  Campo,
  Casilla,
  Fecha,
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  claseCampo,
  valor,
} from '@/app/tramites/_components/formulario';
import { formatCLP } from '@/lib/formatters';
import { mostrarFecha } from '@/lib/salud/fechas';
import {
  costoMetro,
  paseTardio,
  restriccionSantiago,
  type PerfilMetro,
  type VehiculoRestriccion,
  type ZonaRestriccion,
} from '@/lib/movilidad/movilidad';

export function SimuladorMetro() {
  const [perfil, setPerfil] = useState<PerfilMetro>('adulto');
  return (
    <Formulario
      resolver={(datos) => {
        const r = costoMetro(
          perfil,
          cifra(datos, 'punta'),
          cifra(datos, 'valle'),
          cifra(datos, 'bajo'),
          cifra(datos, 'bus'),
          datos.has('qr'),
        );
        return (
          <Resultado
            filas={[
              ['Gasto sin tope Dale QR', formatCLP(r.normal)],
              ['Gasto mensual estimado', formatCLP(r.total)],
              ['Ahorro Dale QR estimado', formatCLP(r.normal - r.total)],
            ]}
          />
        );
      }}
    >
      <Opcion
        nombre="perfil"
        label="Perfil de tarifa"
        opciones={[
          ['adulto', 'Adulto'],
          ['tne', 'TNE media o superior'],
          ['bipMayor', 'bip! Adulto Mayor integrada'],
          ['tamMetro', 'Tarjeta Metro Adulto Mayor'],
        ]}
        alCambiar={(v) => setPerfil(v as PerfilMetro)}
      />
      <Numero
        nombre="punta"
        label="Viajes al mes en Metro/Tren Nos en Punta"
        inicial={20}
        max={1000}
      />
      <Numero
        nombre="valle"
        label="Viajes al mes en Metro/Tren Nos en Valle"
        inicial={10}
        max={1000}
      />
      <Numero
        nombre="bajo"
        label="Viajes al mes en Metro/Tren Nos en Bajo, sin bus"
        inicial={0}
        max={1000}
      />
      {perfil !== 'tamMetro' && (
        <Numero
          nombre="bus"
          label="Viajes de solo bus o Metro horario Bajo + bus"
          inicial={0}
          max={1000}
        />
      )}
      {perfil === 'adulto' && (
        <Casilla nombre="qr" label="Viajes personales pagados con Dale QR en una cuenta" />
      )}
    </Formulario>
  );
}

export function CalculadoraPTT() {
  return (
    <Formulario
      resolver={(datos) => {
        const transito = valor(datos, 'transito');
        const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
        const consulta = valor(datos, 'consulta') || hoy;
        const sinTAG = cifra(datos, 'sin-tag');
        const r = paseTardio(transito, consulta, cifra(datos, 'con-tag'), sinTAG);
        const estado =
          r.estado === 'vencido'
            ? 'Plazo vencido'
            : consulta < r.disponible
              ? 'Pendiente de publicación en el portal'
              : 'Dentro del plazo';
        return (
          <Resultado
            filas={[
              ['Disponible desde', mostrarFecha(r.disponible)],
              ['Último día de pago', mostrarFecha(r.vence)],
              ['Estado del plazo', estado],
              ['Tarifa sin TAG ingresada', formatCLP(sinTAG)],
              ['Recargo frente a TAG habilitado', formatCLP(r.recargo)],
              [
                'Riesgo por Art. 114',
                r.estado === 'vencido'
                  ? 'Multa de 1 UTM, si se cursa la infracción'
                  : 'Regulariza el tránsito dentro del plazo',
              ],
            ]}
          />
        );
      }}
    >
      <Fecha nombre="transito" label="Fecha de tránsito sin TAG" />
      <Fecha nombre="consulta" label="Fecha de consulta (opcional, hoy por defecto)" opcional />
      <Numero
        nombre="con-tag"
        label="Tarifa de referencia con TAG (CLP)"
        inicial={0}
        max={10000000}
      />
      <Numero
        nombre="sin-tag"
        label="Tarifa de regularización informada (CLP)"
        min={1}
        max={10000000}
      />
    </Formulario>
  );
}

export function VerificadorRestriccion() {
  return (
    <Formulario
      boton="Verificar"
      resolver={(datos) => {
        const r = restriccionSantiago(
          valor(datos, 'dia'),
          valor(datos, 'hora'),
          cifra(datos, 'digito'),
          valor(datos, 'tipo') as VehiculoRestriccion,
          valor(datos, 'zona') as ZonaRestriccion,
        );
        const mensaje =
          r === 'sin-calendario'
            ? 'Esta herramienta solo dispone del calendario 2026'
            : r === 'restringido'
              ? 'Con restricción permanente'
              : 'Sin restricción permanente para los datos ingresados';
        return <Resultado filas={[['Resultado de la consulta', mensaje]]} />;
      }}
    >
      <Fecha nombre="dia" label="Día del viaje" />
      <Campo label="Hora del viaje">
        <input className={claseCampo} name="hora" type="time" defaultValue="12:00" required />
      </Campo>
      <Opcion
        nombre="digito"
        label="Último dígito de la patente"
        opciones={Array.from({ length: 10 }, (_, i) => [String(i), String(i)] as const)}
      />
      <Opcion
        nombre="tipo"
        label="Sello y fecha de inscripción del auto"
        opciones={[
          ['antiguo', 'Sello verde, inscrito antes del 1/9/2011'],
          ['nuevo', 'Sello verde, inscrito desde el 1/9/2011'],
          ['sin-sello', 'Sin sello verde'],
        ]}
      />
      <Opcion
        nombre="zona"
        label="Zona de circulación"
        opciones={[
          ['dentro', 'Dentro del anillo Américo Vespucio'],
          ['fuera-anillo', 'Fuera del anillo, dentro de la zona regulada'],
          ['fuera-zona', 'Fuera de la zona regulada'],
        ]}
      />
    </Formulario>
  );
}

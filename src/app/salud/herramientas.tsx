'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Campo,
  Fecha,
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  claseCampo,
  valor,
} from '@/app/tramites/_components/formulario';
import { mostrarFecha } from '@/lib/salud/fechas';
import {
  alcoholemia,
  edadMascota,
  embarazo,
  energia,
  fertilidad,
  gramosAlcohol,
  horasSueno,
  pesoReferencia,
  TRAGOS,
  bordeUmbralAlcohol,
  umbralAlcohol,
  type MetodoEmbarazo,
  type SexoFormula,
} from '@/lib/salud/salud';
import type { HerramientaSalud } from './fichas';

const decimal = (cantidad: number) =>
  cantidad.toLocaleString('es-CL', { maximumFractionDigits: 1 });
const sexos = [
  ['mujer', 'Mujer'],
  ['hombre', 'Hombre'],
] as const;

function Embarazo({ primeroParto }: { primeroParto: boolean }) {
  const [metodo, setMetodo] = useState('fum');
  return (
    <Formulario
      resolver={(datos) => {
        const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
        const calculo = embarazo(
          metodo as MetodoEmbarazo,
          valor(datos, 'fecha'),
          valor(datos, 'corte') || hoy,
          cifra(datos, 'semanas'),
          cifra(datos, 'dias'),
        );
        if (!calculo)
          throw new Error(
            'Revisa la fecha y la edad gestacional. La fecha de referencia debe ser igual o posterior a la del método.',
          );
        const semanas = [
          'Edad gestacional',
          `${calculo.semanas} semanas y ${calculo.dias} días`,
        ] as const;
        const parto = ['Fecha probable de parto', mostrarFecha(calculo.parto)] as const;
        return (
          <>
            <Resultado
              filas={[
                ...(primeroParto ? [parto, semanas] : [semanas, parto]),
                ['Trimestre', calculo.trimestre],
              ]}
            />
            {calculo.semanas >= 1 && calculo.semanas <= 40 && (
              <Link
                className="text-blue-800 underline"
                href={`/salud/semanas-de-embarazo/${calculo.semanas}`}
              >
                Ver desarrollo de la semana {calculo.semanas}
              </Link>
            )}
          </>
        );
      }}
    >
      <Opcion
        nombre="metodo"
        label="Método"
        opciones={[
          ['fum', 'Última menstruación (FUM)'],
          ['concepcion', 'Concepción conocida'],
          ['eco', 'Ecografía con edad gestacional'],
        ]}
        alCambiar={setMetodo}
      />
      <Fecha
        nombre="fecha"
        label={
          metodo === 'eco'
            ? 'Fecha de la ecografía'
            : metodo === 'fum'
              ? 'Primer día de la última menstruación'
              : 'Fecha de concepción'
        }
      />
      {metodo === 'eco' && (
        <>
          <Numero nombre="semanas" label="Semanas en la ecografía" inicial={12} max={42} />
          <Numero nombre="dias" label="Días adicionales en la ecografía" inicial={0} max={6} />
        </>
      )}
      <Fecha nombre="corte" label="Fecha de referencia (opcional, hoy por defecto)" opcional />
    </Formulario>
  );
}

function Calorias({ macros }: { macros: boolean }) {
  return (
    <Formulario
      resolver={(datos) => {
        const r = energia(
          cifra(datos, 'peso'),
          cifra(datos, 'altura'),
          cifra(datos, 'edad'),
          valor(datos, 'sexo') as SexoFormula,
          cifra(datos, 'actividad'),
          cifra(datos, 'deficit'),
        );
        if (r.objetivo < r.basal)
          throw new Error(
            'El objetivo queda bajo el gasto en reposo estimado. Prueba un déficit menor y consulta a un profesional si buscas un plan personal.',
          );
        return (
          <Resultado
            filas={[
              ['Gasto en reposo', `${decimal(r.basal)} kcal/día`],
              ['Mantenimiento', `${decimal(r.gasto)} kcal/día`],
              ['Escenario de ingesta', `${decimal(r.objetivo)} kcal/día`],
              ...(macros
                ? [
                    ['Proteínas (25%)', `${decimal(r.proteina)} g`] as const,
                    ['Carbohidratos (45%)', `${decimal(r.carbohidratos)} g`] as const,
                    ['Grasas (30%)', `${decimal(r.grasa)} g`] as const,
                  ]
                : []),
            ]}
          />
        );
      }}
    >
      <Numero nombre="peso" label="Peso (kg)" inicial={70} min={25} max={350} paso={0.1} />
      <Numero nombre="altura" label="Estatura (cm)" inicial={170} min={100} max={250} />
      <Numero nombre="edad" label="Edad (años)" inicial={30} min={20} max={100} />
      <Opcion nombre="sexo" label="Sexo de referencia de la fórmula" opciones={sexos} />
      <Opcion
        nombre="actividad"
        label="Nivel de actividad física habitual"
        opciones={[
          ['1.2', 'Sedentaria (oficina, poco ejercicio)'],
          ['1.375', 'Ligera (ejercicio 1 a 3 días por semana)'],
          ['1.55', 'Moderada (ejercicio 3 a 5 días por semana)'],
          ['1.725', 'Alta (entrenamiento 6 a 7 días por semana)'],
          ['1.9', 'Muy alta (entrenamiento intenso o trabajo físico)'],
        ]}
      />
      <Numero nombre="deficit" label="Déficit del escenario (kcal/día)" inicial={0} max={1000} />
    </Formulario>
  );
}

function Alcohol() {
  return (
    <Formulario
      resolver={(datos) => {
        const gramos = Object.entries(TRAGOS).reduce(
          (total, [nombre, trago]) =>
            total + gramosAlcohol(cifra(datos, nombre), trago.ml, trago.graduacion),
          0,
        );
        const estimacion = alcoholemia(
          gramos,
          cifra(datos, 'peso'),
          cifra(datos, 'factor'),
          cifra(datos, 'horas'),
        );
        const borde = bordeUmbralAlcohol(estimacion);
        return (
          <>
            <Resultado
              filas={[
                ['Alcohol ingerido', `${decimal(gramos)} g`],
                [
                  'Concentración teórica',
                  `${estimacion.toLocaleString('es-CL', { maximumFractionDigits: 3 })} g/L`,
                ],
                ...(borde ? [['Precisión frente al umbral', borde.texto] as const] : []),
                ['Lectura del umbral legal', umbralAlcohol(estimacion)],
              ]}
            />
            <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-950">
              La única cifra segura para manejar es 0,0 g/L. Esta estimación teórica no reemplaza un
              alcotest ni habilita a conducir: si bebiste, pasa las llaves o usa otro transporte.
            </p>
          </>
        );
      }}
    >
      <Numero nombre="cerveza" label="Cervezas de 330 mL al 5%" inicial={0} max={20} paso={0.5} />
      <Numero
        nombre="vino"
        label="Copas de vino de 150 mL al 12%"
        inicial={0}
        max={20}
        paso={0.5}
      />
      <Numero
        nombre="pisco"
        label="Porciones de pisco de 45 mL al 35%"
        inicial={0}
        max={20}
        paso={0.5}
      />
      <Numero nombre="peso" label="Peso (kg)" inicial={70} min={35} max={250} paso={0.1} />
      <Numero
        nombre="horas"
        label="Horas desde el inicio del consumo"
        inicial={0}
        max={24}
        paso={0.1}
      />
      <Opcion
        nombre="factor"
        label="Factor de distribución (Widmark)"
        opciones={[
          ['0.55', '0,55 (referencia mujer)'],
          ['0.68', '0,68 (referencia hombre)'],
        ]}
      />
    </Formulario>
  );
}

export function HerramientasSalud({ tipo }: { tipo: HerramientaSalud }) {
  const [especie, setEspecie] = useState('perro');
  if (tipo === 'embarazo' || tipo === 'parto') return <Embarazo primeroParto={tipo === 'parto'} />;
  if (tipo === 'deficit' || tipo === 'macros') return <Calorias macros={tipo === 'macros'} />;
  if (tipo === 'alcohol') return <Alcohol />;
  if (tipo === 'fertilidad')
    return (
      <Formulario
        resolver={(datos) => {
          const r = fertilidad(valor(datos, 'fum'), cifra(datos, 'ciclo'));
          if (!r) throw new Error('Ingresa una fecha válida y un ciclo de 21 a 35 días.');
          return (
            <Resultado
              filas={[
                ['Ovulación estimada', mostrarFecha(r.ovulacion)],
                ['Ventana fértil estimada', `${mostrarFecha(r.desde)} – ${mostrarFecha(r.hasta)}`],
              ]}
            />
          );
        }}
      >
        <Fecha nombre="fum" label="Primer día del último período" />
        <Numero
          nombre="ciclo"
          label="Duración habitual del ciclo (días)"
          inicial={28}
          min={21}
          max={35}
        />
      </Formulario>
    );
  if (tipo === 'peso')
    return (
      <Formulario
        resolver={(datos) => {
          const r = pesoReferencia(cifra(datos, 'altura'), valor(datos, 'sexo') as SexoFormula);
          return (
            <Resultado
              filas={[
                [
                  'Rango de IMC de referencia (18,5 a 24,9)',
                  `${decimal(r.imcMin)} a ${decimal(r.imcMax)} kg`,
                ],
                [
                  'Devine',
                  r.devine === null ? 'Fuera del rango de la fórmula' : `${decimal(r.devine)} kg`,
                ],
                [
                  'Robinson',
                  r.robinson === null
                    ? 'Fuera del rango de la fórmula'
                    : `${decimal(r.robinson)} kg`,
                ],
              ]}
            />
          );
        }}
      >
        <Numero nombre="altura" label="Estatura (cm)" inicial={170} min={100} max={250} />
        <Opcion nombre="sexo" label="Sexo de referencia de la fórmula" opciones={sexos} />
      </Formulario>
    );
  if (tipo === 'sueno')
    return (
      <Formulario
        resolver={(datos) => {
          const horario = horasSueno(
            valor(datos, 'hora'),
            valor(datos, 'objetivo') === 'dormir' ? 'dormir' : 'despertar',
          );
          return (
            <Resultado
              filas={horario.map(
                (hora, i) =>
                  [
                    `${i + 4} ciclos (${i === 0 ? '6 h' : i === 1 ? '7 h 30 min' : '9 h'})`,
                    hora,
                  ] as const,
              )}
            />
          );
        }}
      >
        <Opcion
          nombre="objetivo"
          label="Qué quieres calcular"
          opciones={[
            ['dormir', 'A qué hora acostarme'],
            ['despertar', 'A qué hora levantarme'],
          ]}
        />
        <Campo label="Hora objetivo de despertar o acostarte">
          <input className={claseCampo} name="hora" type="time" required />
        </Campo>
      </Formulario>
    );
  return (
    <Formulario
      resolver={(datos) => {
        const edad = cifra(datos, 'edad');
        const talla = valor(datos, 'talla') as Parameters<typeof edadMascota>[2];
        const r = edadMascota(edad, especie === 'gato' ? 'gato' : 'perro', talla);
        return (
          <Resultado
            filas={[
              [
                especie === 'gato' ? 'Equivalencia felina' : 'Modelo epigenético en labradores',
                r.principal === null ? 'Desde tres meses' : `${decimal(r.principal)} años humanos`,
              ],
              ...(r.comparacionTalla === null
                ? []
                : [
                    [
                      'Equivalencia orientativa según tamaño',
                      `${decimal(r.comparacionTalla)} años humanos`,
                    ] as const,
                  ]),
            ]}
          />
        );
      }}
    >
      <Opcion
        nombre="especie"
        label="Especie"
        opciones={[
          ['perro', 'Perro'],
          ['gato', 'Gato'],
        ]}
        alCambiar={setEspecie}
      />
      <Numero
        nombre="edad"
        label="Edad en años (admite decimales)"
        inicial={2}
        min={0}
        max={30}
        paso={0.01}
      />
      {especie === 'perro' && (
        <Opcion
          nombre="talla"
          label="Tamaño adulto"
          opciones={[
            ['pequeno', 'Pequeño'],
            ['mediano', 'Mediano'],
            ['grande', 'Grande'],
            ['gigante', 'Gigante'],
          ]}
        />
      )}
    </Formulario>
  );
}

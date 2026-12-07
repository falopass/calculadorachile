'use client';

import {
  Campo,
  Casilla,
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  claseCampo,
  valor,
} from './_components/formulario';
import { formatCLP, formatUF } from '@/lib/formatters';
import {
  bonoControlNino,
  bonoLogro,
  OPCIONES_VIVIENDA,
  subsidioVivienda,
} from '@/lib/tramites/beneficios';
import { BENEFICIOS_RSH, estimarTramo, TRAMOS_RSH } from '@/lib/tramites/rsh';

const tramos = TRAMOS_RSH.map((tramo) => [String(tramo), `${tramo}%`] as const);

function RSH() {
  return (
    <div className="space-y-5">
      <Formulario
        resolver={(datos) => {
          const integrantes = cifra(datos, 'integrantes');
          const indice = integrantes ** 0.7 + cifra(datos, 'ajuste');
          const ingreso = cifra(datos, 'ingreso');
          const limites = valor(datos, 'limites').trim();
          const escenario = limites
            ? estimarTramo(ingreso, integrantes, indice, limites.split(/\s+/).map(Number))
            : null;
          const tramoCartola = cifra(datos, 'cartola');
          const tramo = tramoCartola || escenario?.tramo;
          return (
            <>
              <Resultado
                filas={[
                  ['Ingreso mensual per cápita', formatCLP(ingreso / integrantes)],
                  [
                    'Índice simulado de necesidades',
                    indice.toLocaleString('es-CL', { maximumFractionDigits: 3 }),
                  ],
                  ['Ingreso equivalente de referencia', formatCLP(ingreso / indice)],
                  [
                    'Tramo según los umbrales ingresados',
                    escenario ? `${escenario.tramo}%` : 'Agrega umbrales para simular un tramo',
                  ],
                ]}
              />
              {tramo !== undefined && (
                <section aria-label="Beneficios que puedes revisar">
                  <p className="font-semibold">
                    Beneficios para revisar con un tramo {tramo}%{' '}
                    {tramoCartola ? 'de Cartola Hogar' : 'simulado'}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {BENEFICIOS_RSH.filter(({ tope }) => tramo <= tope).map(
                      ({ nombre, fuente }) => (
                        <li key={nombre}>
                          <a href={fuente} className="inline-block min-h-6 text-blue-800 underline">
                            {nombre}
                          </a>
                        </li>
                      ),
                    )}
                    {tramo > 90 && (
                      <li>
                        Consulta los programas sin umbral RSH y la opción DS1 tramo 3 con tope de
                        ingreso.
                      </li>
                    )}
                  </ul>
                </section>
              )}
            </>
          );
        }}
      >
        <Numero
          nombre="ingreso"
          label="Ingreso mensual promedio del hogar (CLP)"
          min={0}
          max={1000000000}
        />
        <Numero nombre="integrantes" label="Integrantes del hogar" inicial={1} min={1} max={40} />
        <Numero
          nombre="ajuste"
          label="Ajuste por factores individuales (edad, dependencia o discapacidad)"
          inicial={0}
          max={100}
          paso="any"
        />
        <Opcion
          nombre="cartola"
          label="Tramo actual de tu Cartola Hogar (opcional)"
          opciones={[['0', 'Sin dato'], ...tramos]}
        />
        <Campo label="Seis umbrales de referencia para 40% a 90% (opcional)">
          <input
            className={claseCampo}
            name="limites"
            type="text"
            inputMode="text"
            placeholder="Ej: 150000 220000 300000 420000 580000 850000"
            maxLength={72}
            pattern="[0-9 ]+"
            title="Seis montos en pesos separados por espacios, sin puntos"
          />
        </Campo>
      </Formulario>
      <p className="max-w-3xl text-sm leading-relaxed">
        El índice de necesidades parte de la cantidad de integrantes elevada a 0,7 y suma factores
        individuales por edad, dependencia o discapacidad. Si cuentas con seis cortes de escenario
        en pesos, escríbelos separados por espacios de menor a mayor; o selecciona directamente el
        tramo que figura en tu Cartola Hogar para revisar los beneficios compatibles.
      </p>
    </div>
  );
}

export function HerramientasTramites({ tipo }: { tipo: 'rsh' | 'logro' | 'control' | 'vivienda' }) {
  if (tipo === 'rsh') return <RSH />;
  if (tipo === 'logro')
    return (
      <Formulario
        resolver={(datos) => {
          const monto = bonoLogro(
            cifra(datos, 'edad'),
            cifra(datos, 'curso'),
            cifra(datos, 'ranking'),
            datos.has('vulnerabilidad'),
            datos.has('reconocido'),
          );
          return (
            <Resultado
              filas={[
                [
                  'Monto 2026 por estudiante',
                  monto ? formatCLP(monto) : 'Los datos ingresados no cumplen todos los requisitos',
                ],
              ]}
            />
          );
        }}
      >
        <Numero
          nombre="edad"
          label="Edad al evaluar el beneficio (años)"
          inicial={14}
          min={0}
          max={100}
        />
        <Opcion
          nombre="curso"
          label="Curso del año evaluado"
          opciones={[
            ['0', 'Selecciona un curso'],
            ['5', '5.º básico'],
            ['6', '6.º básico'],
            ['7', '7.º básico'],
            ['8', '8.º básico'],
            ['9', '1.º medio'],
            ['10', '2.º medio'],
            ['11', '3.º medio'],
            ['12', '4.º medio'],
          ]}
        />
        <Numero
          nombre="ranking"
          label="Posición porcentual de rendimiento en tu promoción (1 a 100)"
          min={0.01}
          max={100}
          paso={0.01}
        />
        <Casilla
          nombre="vulnerabilidad"
          label="El hogar pertenecía al 30% más vulnerable al 31 de marzo del año anterior"
        />
        <Casilla nombre="reconocido" label="Colegio o liceo reconocido por el Mineduc" />
      </Formulario>
    );
  if (tipo === 'control')
    return (
      <Formulario
        resolver={(datos) => {
          const monto = bonoControlNino(
            cifra(datos, 'edad'),
            datos.has('subsistema'),
            datos.has('acredita'),
            datos.has('bonos'),
          );
          return (
            <Resultado
              filas={[
                [
                  'Pago mensual por niño o niña',
                  monto ? formatCLP(monto) : 'Los datos ingresados no cumplen todos los requisitos',
                ],
              ]}
            />
          );
        }}
      >
        <Numero nombre="edad" label="Edad del niño o niña al 31 de marzo (años)" inicial={3} max={17} />
        <Casilla
          nombre="subsistema"
          label="Familia participante de Chile Seguridades y Oportunidades"
        />
        <Casilla nombre="acredita" label="Control de salud al día acreditado en la municipalidad" />
        <Casilla nombre="bonos" label="Recibe Bono de Protección y Bono Base Familiar" />
      </Formulario>
    );
  return (
    <Formulario
      resolver={(datos) => {
        const programa = valor(datos, 'programa') as keyof typeof OPCIONES_VIVIENDA;
        const r = subsidioVivienda(
          programa,
          cifra(datos, 'ahorro'),
          cifra(datos, 'rsh'),
          datos.has('mayor'),
        );
        return (
          <Resultado
            filas={[
              ['Ahorro mínimo de referencia', formatUF(r.ahorro, 0)],
              ['Ahorro que falta', formatUF(r.faltante)],
              [
                'Filtro RSH',
                programa === 'ds1-3'
                  ? r.requiereRevisionIngreso
                    ? 'Inscrito en RSH; revisa el tope de ingreso del llamado'
                    : 'Cumple el requisito de inscripción en RSH'
                  : r.rsh
                    ? `Dentro del ${r.tope}% de referencia`
                    : `Sobre el ${r.tope}% de referencia`,
              ],
              [
                'Precio máximo general',
                r.valor === null ? 'Consultar el proyecto DS19' : formatUF(r.valor, 0),
              ],
            ]}
          />
        );
      }}
    >
      <Opcion
        nombre="programa"
        label="Programa y tramo"
        opciones={Object.entries(OPCIONES_VIVIENDA).map(
          ([id, opcion]) => [id, opcion.nombre] as const,
        )}
      />
      <Opcion nombre="rsh" label="Tramo de tu Cartola Hogar" opciones={tramos} />
      <Numero nombre="ahorro" label="Ahorro disponible (UF)" inicial={30} max={100000} paso="any" />
      <Casilla nombre="mayor" label="Postulante de 60 años o más" />
    </Formulario>
  );
}

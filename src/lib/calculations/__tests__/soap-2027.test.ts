import { describe, expect, it } from 'vitest';
import {
  SOAP_CANTIDAD_MAX,
  SOAP_COBERTURAS_ANTERIOR_UF,
  SOAP_COBERTURAS_LEY_JACINTA_UF,
  SOAP_MULTA_SIN_SEGURO_UTM,
  SOAP_PRECIOS_REFERENCIALES_2027,
  calculateSoap2027,
  soap2027ToResults,
  type TipoVehiculoSOAP,
} from '../soap-2027';
import {
  OCEANO_AZUL_CALCULATORS,
  OCEANO_AZUL_CLUSTER_LINKS,
  OCEANO_AZUL_METHODOLOGIES,
  OCEANO_AZUL_QUICK_ANSWERS,
  OCEANO_AZUL_RELATED,
  OCEANO_AZUL_SEO_OVERRIDES,
  OCEANO_AZUL_YMYL_MATRIX,
  runSoap2027Adapter,
} from '@/data/oceano-azul-2027';
import { SITE_NAME } from '@/lib/site';

describe('calculateSoap2027 (Ley 18.490 + Ley 21.797 Ley Jacinta / CMF)', () => {
  const UF_TEST = 40_000;
  const UTM_TEST = 72_000;

  it('golden SOAP 2027 (Ley Jacinta, default): 600/600/400/600 UF convertidas con UF dinámica', () => {
    const r = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      valorUF: UF_TEST,
      valorUTM: UTM_TEST,
    });
    expect(r.regimenPoliza).toBe('ley_jacinta_2026');
    expect(r.codigoPolizaCMF).toBe('POL320260028');
    expect(r.coberturasUF).toEqual({
      fallecimiento: 600,
      incapacidadPermanenteTotal: 600,
      incapacidadPermanenteParcialMax: 400,
      gastosMedicosMax: 600,
    });
    expect(r.coberturasCLP).toEqual({
      fallecimiento: 24_000_000,
      incapacidadPermanenteTotal: 24_000_000,
      incapacidadPermanenteParcialMax: 16_000_000,
      gastosMedicosMax: 24_000_000,
    });
    expect(r.plazoPagoMuerteDias).toBe(7);
    expect(r.plazoPagoGeneralDias).toBe(10);
    expect(r.multaSinSoapMinUTM).toBe(SOAP_MULTA_SIN_SEGURO_UTM.minimo);
    expect(r.multaSinSoapMaxUTM).toBe(SOAP_MULTA_SIN_SEGURO_UTM.maximo);
    expect(r.multaSinSoapMinCLP).toBe(72_000);
    expect(r.multaSinSoapMaxCLP).toBe(108_000);
  });

  it('soporta régimen anterior al 9 feb 2026 (POL320130487): 300/300/200/300 UF y plazo muerte 10 días', () => {
    const r = calculateSoap2027({
      tipoVehiculo: 'camioneta_suv',
      regimenPoliza: 'anterior_2026',
      valorUF: UF_TEST,
      valorUTM: UTM_TEST,
    });
    expect(r.regimenPoliza).toBe('anterior_2026');
    expect(r.codigoPolizaCMF).toBe(SOAP_COBERTURAS_ANTERIOR_UF.codigoPolizaCMF);
    expect(r.coberturasUF).toEqual({
      fallecimiento: 300,
      incapacidadPermanenteTotal: 300,
      incapacidadPermanenteParcialMax: 200,
      gastosMedicosMax: 300,
    });
    expect(r.coberturasCLP).toEqual({
      fallecimiento: 12_000_000,
      incapacidadPermanenteTotal: 12_000_000,
      incapacidadPermanenteParcialMax: 8_000_000,
      gastosMedicosMax: 12_000_000,
    });
    expect(r.plazoPagoMuerteDias).toBe(10);
    expect(r.coberturasUF.fallecimiento * 2).toBe(SOAP_COBERTURAS_LEY_JACINTA_UF.fallecimiento);
  });

  it('cubre los 6 tipos de vehículo con rangos orientativos consistentes y calendarios 2027', () => {
    const tipos: TipoVehiculoSOAP[] = [
      'auto_station_wagon',
      'camioneta_suv',
      'motocicleta',
      'furgon_minibus',
      'carro_arrastre',
      'taxi_colectivo',
    ];

    for (const tipo of tipos) {
      const r = calculateSoap2027({ tipoVehiculo: tipo, valorUF: UF_TEST, valorUTM: UTM_TEST });
      const perfil = SOAP_PRECIOS_REFERENCIALES_2027[tipo];
      expect(r.precioReferencialMinUnit).toBe(perfil.precioReferencialMin);
      expect(r.precioReferencialMaxUnit).toBe(perfil.precioReferencialMax);
      expect(r.precioReferencialMinUnit).toBeLessThan(r.precioReferencialPromUnit);
      expect(r.precioReferencialPromUnit).toBeLessThan(r.precioReferencialMaxUnit);
      expect(r.calendarioRenovacion2027).toContain('2027');
      expect(r.vigenciaPoliza2027).toContain('2028');
    }

    // Motocicleta siempre más cara que auto en el mercado chileno
    const moto = calculateSoap2027({ tipoVehiculo: 'motocicleta', valorUF: UF_TEST });
    const auto = calculateSoap2027({ tipoVehiculo: 'auto_station_wagon', valorUF: UF_TEST });
    expect(moto.precioReferencialMinUnit).toBeGreaterThan(auto.precioReferencialMaxUnit);

    // Taxi colectivo renueva en mayo
    const taxi = calculateSoap2027({ tipoVehiculo: 'taxi_colectivo', valorUF: UF_TEST });
    expect(taxi.calendarioRenovacion2027.toLowerCase()).toContain('mayo');
  });

  it('multiplica presupuestos por cantidadVehiculos y clasifica cotización del usuario contra el rango', () => {
    const bajo = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      cantidadVehiculos: 2,
      precioCotizado: 6_500,
      valorUF: UF_TEST,
    });
    expect(bajo.precioCotizadoTotal).toBe(13_000);
    expect(bajo.precioReferencialMinTotal).toBe(
      SOAP_PRECIOS_REFERENCIALES_2027.auto_station_wagon.precioReferencialMin * 2,
    );
    expect(bajo.comparacionMercado).toBe('bajo_rango');

    const dentro = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      precioCotizado: 9_990,
      valorUF: UF_TEST,
    });
    expect(dentro.comparacionMercado).toBe('dentro_rango');

    const sobre = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      precioCotizado: 18_500,
      valorUF: UF_TEST,
    });
    expect(sobre.comparacionMercado).toBe('sobre_rango');
  });

  it('acota cantidadVehiculos (1..20) y resiste entradas inválidas/negativas sin NaN', () => {
    const r = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      cantidadVehiculos: 99,
      precioCotizado: -1_000,
      valorUF: -5,
      valorUTM: Number.NaN,
    });
    expect(r.cantidadVehiculos).toBe(SOAP_CANTIDAD_MAX);
    expect(r.precioCotizadoUnit).toBe(0);
    expect(r.comparacionMercado).toBe('sin_cotizacion');
    expect(r.valorUF).toBeGreaterThan(0);
    expect(r.valorUTM).toBeGreaterThan(0);
    expect(r.coberturasCLP.fallecimiento).toBeGreaterThan(0);
    expect(r.multaSinSoapMinCLP).toBeGreaterThan(0);
  });

  it('soap2027ToResults etiqueta explícitamente precios como estimación referencial e incluye alerta de multa', () => {
    const r = calculateSoap2027({
      tipoVehiculo: 'auto_station_wagon',
      valorUF: UF_TEST,
      valorUTM: UTM_TEST,
    });
    const rows = soap2027ToResults(r);

    const filaPrecio = rows.find((row) => row.label.includes('referencial'));
    expect(filaPrecio).toBeDefined();
    expect(filaPrecio?.textValue).toContain('estimación referencial');
    expect(filaPrecio?.note?.text).toContain('No es una tarifa oficial fija');

    const filaFallecimiento = rows.find((row) => row.label.includes('fallecimiento'));
    expect(filaFallecimiento?.value).toBe(24_000_000);

    const filaMulta = rows.find((row) => row.advisory && row.label.includes('multa'));
    expect(filaMulta).toBeDefined();
    expect(filaMulta?.note?.href).toBe('/calculadoras/calculadora-multas-transito');
  });
});

describe('oceano-azul-2027 — metadata, adapter y SEO/YMYL para soap-2027', () => {
  it('adapter inyecta UF y UTM dinámicas desde LiveCalculationValues y parsea inputs string', () => {
    const rows = runSoap2027Adapter(
      {
        tipoVehiculo: 'auto_station_wagon',
        regimenPoliza: 'ley_jacinta_2026',
        cantidadVehiculos: '2',
        precioCotizado: '8990',
      },
      { valorUF: 40_000, valorUTM: 72_000 },
    );
    expect(rows.some((row) => row.value === 17_980)).toBe(true);
    expect(rows.some((row) => row.value === 24_000_000)).toBe(true);
  });

  it('cumple límites SEO de ctr-seo.test.ts (title + marca <= 60, description 80..155) y 0 fantasmas YMYL', () => {
    const calc = OCEANO_AZUL_CALCULATORS.find((c) => c.id === 'soap-2027')!;
    const override = OCEANO_AZUL_SEO_OVERRIDES[calc.slug];
    expect(override).toBeDefined();
    expect(`${override.seoTitle} | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
    expect(override.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(override.seoDescription.length).toBeLessThanOrEqual(155);
    expect(calc.sources?.length).toBe(4);

    const qa = OCEANO_AZUL_QUICK_ANSWERS['soap-2027']({ uf: 40_000, utm: 72_000 });
    expect(qa.lead).toContain('600 UF');
    expect(qa.lead).toContain('$24.000.000');
    expect(qa.example?.rows.length).toBe(6);

    const meth = OCEANO_AZUL_METHODOLOGIES['soap-2027'];
    expect(meth.workedExample?.development.length).toBeGreaterThanOrEqual(4);
    expect(OCEANO_AZUL_RELATED[calc.slug]).toContain('calculadora-permiso-circulacion');
    expect(OCEANO_AZUL_CLUSTER_LINKS['soap-2027'].length).toBeGreaterThanOrEqual(5);

    const matrix = OCEANO_AZUL_YMYL_MATRIX.find((m) => m.id === 'soap-2027')!;
    expect(matrix.phantoms).toEqual([]);
    expect(matrix.catalogInputs).toEqual(calc.inputs.map((i) => i.id));
  });
});

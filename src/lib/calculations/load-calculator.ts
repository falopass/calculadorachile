// ============================================
// Registry de carga perezosa de calculadoras
// --------------------------------------------
// Cada id del catálogo importa SOLO su módulo de cálculo.
// Los adapters (catálogo UI → motor) viven aquí para no inflar
// el client con 53 imports estáticos.
// ============================================

import { anioEnCalendario, contextoHonorarios } from '@/lib/values/honorarios-anio';
import type { CalculatorResult } from '@/types/calculator';
import { coerceBool, coerceNumber } from './input-coerce';
import type { CausalIndemnizacion } from './indemnizacion';

export type CalculateFn = (inputs: Record<string, unknown>) => CalculatorResult[];

/** Valores económicos opcionales inyectados desde la UI (UF/UTM en vivo). */
export type LiveCalculationValues = {
  valorUF?: number;
  valorUTM?: number;
  /** Fecha (AAAA-MM-DD) de `valorUF`, para mostrarla donde se usa la UF. */
  ufFecha?: string;
  /** Dólar observado en vivo (misma fuente que el bloque visible del conversor). */
  valorDolar?: number;
  /** Euro observado en vivo. */
  valorEuro?: number;
  /**
   * Divisas adicionales (CLP por unidad) desde el pipeline oficial, si la UI
   * las inyecta. Claves: JPY, GBP, CAD, AUD, UYU, BTC, USDT.
   */
  divisasExtra?: Partial<Record<'JPY' | 'GBP' | 'CAD' | 'AUD' | 'UYU' | 'BTC' | 'USDT', number>>;
  /** Fecha (AAAA-MM-DD) de `divisasExtra`. */
  divisasExtraFecha?: string;
};

/**
 * Carga el adaptador de cálculo para un `calculator.id` del catálogo.
 * Devuelve null si el id no está cableado (no debería ocurrir en prod).
 */
export async function loadCalculationFn(
  id: string,
  live?: LiveCalculationValues,
): Promise<CalculateFn | null> {
  switch (id) {
    case 'sueldo-liquido': {
      const { calculateSueldoLiquido, sueldoLiquidoToResults } = await import('./sueldo-liquido');
      return (inputs) => {
        const result = calculateSueldoLiquido({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          afp: inputs.afp as
            | 'capital'
            | 'cuprum'
            | 'habitat'
            | 'modelo'
            | 'planvital'
            | 'provida'
            | 'uno',
          saludTipo: inputs.saludTipo as 'fonasa' | 'isapre',
          isapreMonto: coerceNumber(inputs.isapreMonto, 0),
          contratoIndefinido:
            inputs.contratoIndefinido !== false && inputs.contratoIndefinido !== 'false',
          bonoMovilizacion: coerceNumber(inputs.bonoMovilizacion, 0),
          bonoColacion: coerceNumber(inputs.bonoColacion, 0),
          bonoPerdidaCaja: coerceNumber(inputs.bonoPerdidaCaja, 0),
          comisiones: coerceNumber(inputs.comisiones, 0),
          asignacionFamiliar: coerceNumber(inputs.asignacionFamiliar, 0),
          prestamoEmpleador: coerceNumber(inputs.prestamoEmpleador, 0),
          descuentoSindical: coerceNumber(inputs.descuentoSindical, 0),
          descuentoCajaCompensacion: coerceNumber(inputs.descuentoCajaCompensacion, 0),
          calculoInverso: coerceBool(inputs.calculoInverso),
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return sueldoLiquidoToResults(result, coerceBool(inputs.calculoInverso));
      };
    }

    case 'renta-liquida': {
      const { calculateRentaLiquida, rentaLiquidaToResults } = await import('./renta-liquida');
      return (inputs) => {
        const result = calculateRentaLiquida({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          comisiones: coerceNumber(inputs.comisiones, 0),
          afp: inputs.afp as
            | 'capital'
            | 'cuprum'
            | 'habitat'
            | 'modelo'
            | 'planvital'
            | 'provida'
            | 'uno',
          saludTipo: inputs.saludTipo as 'fonasa' | 'isapre',
          isapreMonto: coerceNumber(inputs.isapreMonto, 0),
          contratoIndefinido:
            inputs.contratoIndefinido !== false && inputs.contratoIndefinido !== 'false',
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return rentaLiquidaToResults(result);
      };
    }

    case 'finiquito': {
      const { calculateFiniquito, finiquitoToResults } = await import('./finiquito');
      return (inputs) => {
        let recargo = coerceNumber(inputs.recargoArt168Pct, 0) as 0 | 30 | 50 | 80 | 100;
        if (
          !inputs.recargoArt168Pct &&
          (inputs.tieneMulta168 === true || inputs.tieneMulta168 === 'true')
        ) {
          recargo = 50;
        }
        if (![0, 30, 50, 80, 100].includes(recargo)) recargo = 0;

        const result = calculateFiniquito({
          ultimoSueldo: coerceNumber(inputs.ultimoSueldo),
          añosTrabajados: coerceNumber(inputs.añosTrabajados, 0),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados, 0),
          diasVacacionesPendientes: coerceNumber(inputs.diasVacacionesPendientes, 0),
          causaTermino: inputs.causaTermino as
            | 'renuncia'
            | 'despido'
            | 'mutuo_acuerdo'
            | 'necesidades_empresa'
            | 'incumplimiento'
            | 'vencimiento_plazo'
            | 'obra_faena'
            | 'caso_fortuito'
            | 'muerte_trabajador'
            | 'jubilacion',
          tieneGratificacion: coerceBool(inputs.tieneGratificacion),
          horasExtraPromedio: coerceNumber(inputs.horasExtraPromedio, 0),
          bonosHabituales: coerceNumber(inputs.bonosHabituales, 0),
          diasTrabajadosUltimoMes: coerceNumber(inputs.diasTrabajadosUltimoMes, 0),
          sueldoBase: coerceNumber(inputs.sueldoBase, 0) || undefined,
          incluyeAvisoPrevio: coerceBool(inputs.incluyeAvisoPrevio),
          recargoArt168Pct: recargo,
          vacacionesAniosAnteriores: coerceNumber(inputs.vacacionesAniosAnteriores, 0),
          sueldoPromedio: coerceNumber(inputs.sueldoPromedio, 0),
          diasAdicionalesConvenio: coerceNumber(inputs.diasAdicionalesConvenio, 0),
          fechaIngreso:
            typeof inputs.fechaIngreso === 'string' ? inputs.fechaIngreso.trim() : undefined,
          fechaTermino:
            typeof inputs.fechaTermino === 'string' ? inputs.fechaTermino.trim() : undefined,
          zonaExtrema: coerceBool(inputs.zonaExtrema, false),
          remuneracionMes1: coerceNumber(inputs.remuneracionMes1, 0) || undefined,
          remuneracionMes2: coerceNumber(inputs.remuneracionMes2, 0) || undefined,
          remuneracionMes3: coerceNumber(inputs.remuneracionMes3, 0) || undefined,
          aporteEmpleadorAfc: coerceNumber(inputs.aporteEmpleadorAfc, 0),
          valorUF: live?.valorUF,
        });
        return finiquitoToResults(result);
      };
    }

    case 'uf-clp': {
      const { calculateUFCLP, ufclpToResults } = await import('./uf-clp');
      return (inputs) => {
        const result = calculateUFCLP({
          monto: coerceNumber(inputs.monto),
          direccion: inputs.direccion as 'uf-a-clp' | 'clp-a-uf',
          valorUF: live?.valorUF,
        });
        return ufclpToResults(result);
      };
    }

    case 'iva': {
      const { calculateIVA, ivaToResults } = await import('./iva');
      return (inputs) => {
        const result = calculateIVA({
          monto: coerceNumber(inputs.monto),
          tipo: inputs.tipo as 'agregar-iva' | 'quitar-iva' | 'solo-iva',
        });
        return ivaToResults(result);
      };
    }

    case 'utm-clp': {
      const { calculateUTMCLP, utmClpToResults } = await import('./utm-clp');
      return (inputs) => {
        const result = calculateUTMCLP({
          monto: coerceNumber(inputs.monto),
          direccion: inputs.direccion as 'utm-a-clp' | 'clp-a-utm',
          valorUTM: live?.valorUTM,
        });
        return utmClpToResults(result);
      };
    }

    case 'gratificacion-legal': {
      const { calculateGratificacion, gratificacionToResults } = await import('./gratificacion');
      return (inputs) => {
        const result = calculateGratificacion({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados),
          tipoGratificacion: inputs.tipoGratificacion as 'mensual' | 'anual',
        });
        return gratificacionToResults(result);
      };
    }

    case 'indemnizacion-anos-servicio': {
      const { calculateIndemnizacion, indemnizacionToResults, CAUSALES_INDEMNIZACION } =
        await import('./indemnizacion');
      return (inputs) => {
        const result = calculateIndemnizacion({
          ultimoSueldo: coerceNumber(inputs.ultimoSueldo),
          añosTrabajados: coerceNumber(inputs.añosTrabajados),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados, 0),
          incluyeGratificacion: coerceBool(inputs.incluyeGratificacion, true),
          gratificacionMensual: coerceNumber(inputs.gratificacionMensual, 0) || undefined,
          otrasRemuneracionesMensuales: coerceNumber(inputs.otrasRemuneracionesMensuales, 0),
          causal: CAUSALES_INDEMNIZACION.includes(inputs.causal as CausalIndemnizacion)
            ? (inputs.causal as CausalIndemnizacion)
            : 'art161',
          avisoPrevio30Dias:
            inputs.avisoPrevio30Dias === undefined ? true : coerceBool(inputs.avisoPrevio30Dias),
          simularSentencia: coerceBool(inputs.simularSentencia),
          recargoPct: coerceNumber(inputs.recargoPct, 0) as 0 | 30 | 50 | 80 | 100,
          valorUF: live?.valorUF,
          ufFecha: live?.ufFecha,
        });
        return indemnizacionToResults(result);
      };
    }

    case 'pension-alimenticia': {
      const { calculatePensionAlimenticia, pensionAlimenticiaToResults } =
        await import('./pension-alimenticia');
      return (inputs) => {
        const result = calculatePensionAlimenticia({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          numeroHijos: coerceNumber(inputs.numeroHijos),
          tieneOtroIngreso: coerceBool(inputs.tieneOtroIngreso),
          otroIngreso: coerceNumber(inputs.otroIngreso, 0) || undefined,
        });
        return pensionAlimenticiaToResults(result);
      };
    }

    case 'reajuste-arriendo': {
      const { calculateReajusteArriendo, reajusteArriendoToResults } =
        await import('./reajuste-arriendo');
      return (inputs) => {
        const mesInicial =
          typeof inputs.mesInicial === 'string' && inputs.mesInicial.trim()
            ? inputs.mesInicial.trim()
            : undefined;
        const mesFinal =
          typeof inputs.mesFinal === 'string' && inputs.mesFinal.trim()
            ? inputs.mesFinal.trim()
            : undefined;
        const result = calculateReajusteArriendo({
          arriendoActual: coerceNumber(inputs.arriendoActual),
          arriendoEnUF: coerceBool(inputs.arriendoEnUF),
          valorUF: live?.valorUF,
          variacionIPC: coerceNumber(inputs.variacionIPC, 0),
          mesesDesdeUltimoReajuste: coerceNumber(inputs.mesesDesdeUltimoReajuste, 12),
          mesInicial,
          mesFinal,
        });
        return reajusteArriendoToResults(result);
      };
    }

    case 'permiso-circulacion': {
      const { calculatePermisoCirculacion, permisoCirculacionToResults } =
        await import('./permiso-circulacion');
      return (inputs) => {
        const result = calculatePermisoCirculacion({
          valorVehiculo: coerceNumber(inputs.valorVehiculo),
          electricoHibridoElegible: coerceBool(inputs.electricoHibridoElegible),
        });
        return permisoCirculacionToResults(result);
      };
    }

    case 'costo-empleado-pyme': {
      const { calculateCostoEmpleado, costoEmpleadoToResults } = await import('./costo-empleado');
      return (inputs) => {
        const result = calculateCostoEmpleado({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          afp: inputs.afp as keyof typeof import('@/lib/values/constants').AFP,
          saludTipo: inputs.saludTipo as 'fonasa' | 'isapre',
          contratoIndefinido: coerceBool(inputs.contratoIndefinido, true),
          agregarGratificacion: coerceBool(inputs.agregarGratificacion),
          periodoCotizacion: inputs.periodoCotizacion as
            | 'hasta_julio_2026'
            | 'julio_2026'
            | 'desde_agosto_2026'
            | 'desde_agosto_2027',
          valorUF: live?.valorUF,
        });
        return costoEmpleadoToResults(result);
      };
    }

    case 'horas-extra': {
      const { calculateHorasExtra, horasExtraToResults } = await import('./horas-extra');
      return (inputs) => {
        const j = coerceNumber(inputs.jornadaSemanal, 42);
        const jornadaSemanal = ([40, 42, 44, 45].includes(j) ? j : 42) as 40 | 42 | 44 | 45;
        const recargoRaw = inputs.recargoPersonalizado;
        const recargoPersonalizado =
          recargoRaw === undefined || recargoRaw === '' || recargoRaw === null
            ? undefined
            : coerceNumber(recargoRaw);
        const result = calculateHorasExtra({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          horasExtra: coerceNumber(inputs.horasExtra),
          jornadaSemanal,
          recargoPersonalizado,
          sueldoVariable: coerceBool(inputs.sueldoVariable),
          sueldoPromedio3Meses: coerceNumber(inputs.sueldoPromedio3Meses, 0),
          calcularImpactoCotizaciones: coerceBool(inputs.calcularImpactoCotizaciones),
          valorUF: live?.valorUF,
          mostrarTopeLegal: coerceBool(inputs.mostrarTopeLegal),
        });
        return horasExtraToResults(result);
      };
    }

    case 'trabajo-en-feriado': {
      const { calculateTrabajoEnFeriado, trabajoEnFeriadoToResults } =
        await import('./trabajo-en-feriado');
      return (inputs) => {
        const result = calculateTrabajoEnFeriado({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          jornadaSemanal: coerceNumber(inputs.jornadaSemanal, 42),
          horasTrabajadas: coerceNumber(inputs.horasTrabajadas),
          recargo: coerceNumber(inputs.recargo, 50),
          compensaConDescanso: coerceBool(inputs.compensaConDescanso, true),
        });
        return trabajoEnFeriadoToResults(result);
      };
    }

    case 'valor-hora-trabajo': {
      const { calculateValorHoraTrabajo, valorHoraTrabajoToResults } =
        await import('./valor-hora-trabajo');
      return (inputs) =>
        valorHoraTrabajoToResults(
          calculateValorHoraTrabajo({
            sueldoBruto: coerceNumber(inputs.sueldoBruto),
            jornadaSemanal: coerceNumber(inputs.jornadaSemanal, 42),
          }),
        );
    }

    case 'vacaciones-proporcionales': {
      const { calculateVacaciones, vacacionesToResults } = await import('./vacaciones');
      return (inputs) => {
        const result = calculateVacaciones({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados),
          diasTrabajadosUltimoMes: coerceNumber(inputs.diasTrabajadosUltimoMes, 0),
          diasVacacionesPendientes: coerceNumber(inputs.diasNoTomados),
          fechaTermino: typeof inputs.fechaTermino === 'string' ? inputs.fechaTermino : undefined,
        });
        return vacacionesToResults(result);
      };
    }

    case 'feriado-progresivo': {
      const { calculateFeriadoProgresivo, feriadoProgresivoToResults } =
        await import('./feriado-progresivo');
      return (inputs) => {
        const result = calculateFeriadoProgresivo({
          aniosEmpleadorActual: coerceNumber(inputs.aniosEmpleadorActual),
          aniosEmpleadoresAnteriores: coerceNumber(inputs.aniosEmpleadoresAnteriores, 0),
          sueldoBruto: coerceNumber(inputs.sueldoBruto) || undefined,
          regionAustral: coerceBool(inputs.regionAustral),
        });
        return feriadoProgresivoToResults(result);
      };
    }

    case 'boleta-honorarios': {
      const { calculateBoletaHonorarios, boletaHonorariosToResults } =
        await import('./boleta-honorarios');
      return (inputs) => {
        const anoNum = coerceNumber(inputs.ano, contextoHonorarios().anioSelector);
        const modo = inputs.modo === 'liquido-a-bruto' ? 'liquido-a-bruto' : 'bruto-a-liquido';
        const result = calculateBoletaHonorarios({
          modo,
          montoBruto: coerceNumber(inputs.montoBruto),
          ano: anioEnCalendario(anoNum),
          // E-028: desglose y PPM ocultos en la UI (reparto SIN VERIFICAR); se fuerzan a false.
          desgloseCotizaciones: false,
          moneda: inputs.moneda === 'UF' ? 'UF' : 'CLP',
          calcularPPM: false,
          calcularCostoEmpleador: coerceBool(inputs.calcularCostoEmpleador),
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return boletaHonorariosToResults(result);
      };
    }

    case 'capacidad-credito-hipotecario': {
      const { calculateCapacidadCreditoHipotecario, capacidadCreditoHipotecarioToResults } =
        await import('./capacidad-credito-hipotecario');
      return (inputs) =>
        capacidadCreditoHipotecarioToResults(
          calculateCapacidadCreditoHipotecario({
            ingresoMensual: coerceNumber(inputs.ingresoMensual),
            otrasDeudasMensuales: coerceNumber(inputs.otrasDeudasMensuales, 0),
            porcentajeDividendo: coerceNumber(inputs.porcentajeDividendo, 25),
            tasaAnual: coerceNumber(inputs.tasaAnual),
            plazoAnos: coerceNumber(inputs.plazoAnos, 25),
            porcentajeFinanciamiento: coerceNumber(inputs.porcentajeFinanciamiento, 80),
            valorUF: live?.valorUF,
          }),
        );
    }

    case 'credito-hipotecario': {
      const { calculateCreditoHipotecario, creditoHipotecarioToResults } =
        await import('./credito-hipotecario');
      return (inputs) => {
        const result = calculateCreditoHipotecario({
          montoUF: coerceNumber(inputs.montoUF),
          plazoAnos: coerceNumber(inputs.plazoAnos),
          tasaAnual: coerceNumber(inputs.tasaAnual),
          pieUF: coerceNumber(inputs.pieUF, 0),
          calcularTablaAmortizacion: coerceBool(inputs.calcularTablaAmortizacion),
          valorUF: live?.valorUF,
        });
        return creditoHipotecarioToResults(result);
      };
    }

    case 'operacion-renta': {
      const { calculateOperacionRenta, operacionRentaToResults } =
        await import('./operacion-renta');
      return (inputs) => {
        const result = calculateOperacionRenta({
          ingresosAnuales: coerceNumber(inputs.ingresosAnuales),
          gastosAnuales: coerceNumber(inputs.gastosAnuales),
          cotizacionesObligatorias: coerceNumber(inputs.cotizacionesObligatorias),
          ahorroPrevisional: coerceNumber(inputs.ahorroPrevisional, 0) || undefined,
          anioComercial: 2026,
        });
        return operacionRentaToResults(result);
      };
    }

    case 'contribuciones': {
      const { calculateContribuciones, contribucionesToResults } = await import('./contribuciones');
      return (inputs) => {
        const result = calculateContribuciones({
          avaluoFiscal: coerceNumber(inputs.avaluoFiscal),
          destino: inputs.destino as 'habitacional' | 'comercial' | 'industrial' | 'sitio_eriado',
        });
        return contribucionesToResults(result);
      };
    }

    case 'costo-notaria': {
      const {
        calculateCostoNotaria,
        costoNotariaToResults,
        TIPOS_CON_MONTO_OPCIONAL,
      } = await import('./costo-notaria');
      const opcionalSet = new Set<string>(TIPOS_CON_MONTO_OPCIONAL);
      return (inputs) => {
        const tipo = (inputs.tipo || 'compraventa') as import('./costo-notaria').TipoTramiteNotaria;
        const monto = opcionalSet.has(tipo)
          ? coerceNumber(inputs.montoDocumento, 0)
          : coerceNumber(inputs.valorPropiedad, 0);
        const zona = (inputs.zona === 'regiones' ? 'regiones' : 'santiago') as import('./costo-notaria').ZonaNotaria;
        const zonaConservador = (
          inputs.zonaConservador === 'otras_regiones'
            ? 'otras_regiones'
            : inputs.zonaConservador === 'stgo_valpo_vina_sanmiguel'
              ? 'stgo_valpo_vina_sanmiguel'
              : undefined
        ) as import('./costo-notaria').ZonaConservador | undefined;
        const modalidadTestamento = (
          inputs.modalidadTestamento === 'cerrado' ? 'cerrado' : 'abierto'
        ) as import('./costo-notaria').ModalidadTestamento;
        const result = calculateCostoNotaria({
          valorPropiedad: monto,
          tipo,
          zona,
          zonaConservador,
          tasacionFiscal: coerceNumber(inputs.tasacionFiscal, 0) || undefined,
          cantidadCopias: coerceNumber(inputs.cantidadCopias, 1) || 1,
          modalidadTestamento,
          notariaAdicional: coerceBool(inputs.notariaAdicional) || undefined,
          ufValor: live?.valorUF,
        });
        return costoNotariaToResults(result);
      };
    }

    case 'plusvalia': {
      const { calculatePlusvalia, plusvaliaToResults } = await import('./plusvalia');
      return (inputs) => {
        const result = calculatePlusvalia({
          precioCompra: coerceNumber(inputs.precioCompra),
          precioVenta: coerceNumber(inputs.precioVenta),
          anosTenencia: coerceNumber(inputs.anosTenencia),
          mejoras: coerceNumber(inputs.mejoras, 0) || undefined,
          aplicaBeneficio:
            inputs.aplicaBeneficio === undefined || inputs.aplicaBeneficio === ''
              ? undefined
              : coerceBool(inputs.aplicaBeneficio),
          // En UF el punto es separador de miles en formato chileno
          // ('6.500' = 6500); sin coma presente se elimina antes de parsear.
          cupoExentoUsadoUF:
            coerceNumber(
              typeof inputs.cupoExentoUsadoUF === 'string' &&
                inputs.cupoExentoUsadoUF.includes('.') &&
                !inputs.cupoExentoUsadoUF.includes(',')
                ? inputs.cupoExentoUsadoUF.replace(/\./g, '')
                : inputs.cupoExentoUsadoUF,
              0,
            ) || undefined,
        });
        return plusvaliaToResults(result);
      };
    }

    case 'subsidio-habitacional': {
      const { calculateSubsidioHabitacional, subsidioHabitacionalToResults } =
        await import('./subsidio-habitacional');
      return (inputs) => {
        const result = calculateSubsidioHabitacional({
          valorPropiedadUF: coerceNumber(inputs.valorPropiedad),
          valorUF: live?.valorUF,
          ahorroUF: coerceNumber(inputs.ahorro),
          tipoSubsidio: inputs.tipoSubsidio as 'ds49' | 'ds01' | 'ds19' | undefined,
          tramo: (inputs.tramo as 'tramo1' | 'tramo2' | 'tramo3') || 'tramo1',
          esZonaExtrema: coerceBool(inputs.esZonaExtrema),
        });
        return subsidioHabitacionalToResults(result);
      };
    }

    case 'patente-comercial': {
      const { calculatePatenteComercial, patenteComercialToResults } =
        await import('./patente-comercial');
      return (inputs) => {
        const result = calculatePatenteComercial({
          capitalInvertido: coerceNumber(inputs.capitalInvertido),
          actividad: inputs.actividad as 'comercio' | 'industria' | 'servicios' | 'transporte',
          comuna: inputs.comuna as 'santiago' | 'providencia' | 'las_condes' | 'otra',
        });
        return patenteComercialToResults(result);
      };
    }

    case 'comparador-afp': {
      const { calculateComparadorAFP, comparadorAFPToResults } = await import('./comparador-afp');
      return (inputs) => {
        const result = calculateComparadorAFP({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          afpActual: inputs.afpActual as keyof typeof import('@/lib/values/constants').AFP,
          anosPension: coerceNumber(inputs.anosPension),
          valorUF: live?.valorUF,
        });
        return comparadorAFPToResults(result);
      };
    }

    case 'simulador-apv': {
      const { calculateSimuladorAPV, simuladorAPVToResults } = await import('./simulador-apv');
      return (inputs) => {
        const result = calculateSimuladorAPV({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          montoMensualAPV: coerceNumber(inputs.montoMensualAPV),
          rentabilidadAnual: coerceNumber(inputs.rentabilidadAnual),
          anosAhorro: coerceNumber(inputs.anosAhorro),
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return simuladorAPVToResults(result);
      };
    }

    case 'intereses-mora': {
      const { calculateInteresesMora, interesesMoraToResults } = await import('./intereses-mora');
      return (inputs) => {
        const result = calculateInteresesMora({
          montoDeuda: coerceNumber(inputs.montoDeuda),
          diasMora: coerceNumber(inputs.diasMora),
          fechaInicio: typeof inputs.fechaInicio === 'string' ? inputs.fechaInicio : undefined,
        });
        return interesesMoraToResults(result);
      };
    }

    case 'asignacion-familiar': {
      const { calculateAsignacionFamiliar, asignacionFamiliarToResults } =
        await import('./asignacion-familiar');
      return (inputs) => {
        const result = calculateAsignacionFamiliar({
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          numeroHijos: coerceNumber(inputs.numeroHijos),
          tramo: inputs.tramo as 'a' | 'b' | 'c' | undefined,
        });
        return asignacionFamiliarToResults(result);
      };
    }

    case 'credito-cae': {
      const { calculateCreditoCAE, creditoCAEToResults } = await import('./credito-cae');
      return (inputs) => {
        const modoRaw = inputs.modo;
        const modo =
          modoRaw === 'deuda_vigente' || modoRaw === 'rebaja_tgr_prepago'
            ? modoRaw
            : 'futuro_estudiante';
        const result = calculateCreditoCAE({
          modo,
          arancelAnual: coerceNumber(inputs.arancelAnual, 0),
          aniosCarrera: coerceNumber(inputs.aniosCarrera, 0),
          montoCredito: coerceNumber(inputs.montoCredito, 0),
          saldoVigenteUF: coerceNumber(inputs.saldoVigenteUF, 0) || undefined,
          cuotasRestantes: coerceNumber(inputs.cuotasRestantes, 120),
          tasaAnual: coerceNumber(inputs.tasaAnual, 2),
          plazoMeses: coerceNumber(inputs.plazoMeses, 180),
          tieneGarantiaEstatal: coerceBool(inputs.tieneGarantiaEstatal, true),
          mesesGracia: coerceNumber(inputs.mesesGracia, 18),
          ingresoMensualBruto: coerceNumber(inputs.ingresoMensualBruto, 0),
          rentaBrutaPromedio12m: coerceNumber(inputs.rentaBrutaPromedio12m, 0) || undefined,
          montoPrepago: coerceNumber(inputs.montoPrepago, 0),
          valorUF: live?.valorUF,
        });
        return creditoCAEToResults(result);
      };
    }

    case 'credito-automotriz': {
      const { calculateCreditoAutomotriz, creditoAutomotrizToResults } =
        await import('./credito-automotriz');
      return (inputs) => {
        const result = calculateCreditoAutomotriz({
          valorVehiculo: coerceNumber(inputs.valorVehiculo),
          pie: coerceNumber(inputs.pie),
          tasaAnual: coerceNumber(inputs.tasaAnual),
          plazoMeses: coerceNumber(inputs.plazoMeses),
          incluyeSeguro: coerceBool(inputs.incluyeSeguro) || undefined,
          gastosAsociadosPct: coerceNumber(inputs.gastosAsociadosPct, 2),
        });
        return creditoAutomotrizToResults(result);
      };
    }

    case 'multas-transito': {
      const { calculateMultasTransito, multasTransitoToResults } =
        await import('./multas-transito');
      return (inputs) => {
        const prontoPago5Dias = coerceBool(inputs.prontoPago5Dias);
        const result = calculateMultasTransito({
          tipoMulta: inputs.tipoMulta as import('./multas-transito').TipoMulta,
          montoUTM: coerceNumber(inputs.montoUTM, 0) || undefined,
          cantidadMultas: coerceNumber(inputs.cantidadMultas, 0) || undefined,
          reincidenciasPrevias: coerceNumber(inputs.reincidenciasPrevias, 0),
          prontoPago5Dias,
          valorUTM: live?.valorUTM,
        });
        return multasTransitoToResults(result);
      };
    }

    case 'auto-electrico-vs-bencina': {
      const { calculateAutoElectricoVsBencina, autoElectricoVsBencinaToResults } =
        await import('./auto-electrico-vs-bencina');
      return (inputs) =>
        autoElectricoVsBencinaToResults(
          calculateAutoElectricoVsBencina({
            kmMensuales: coerceNumber(inputs.kmMensuales),
            rendimientoKmL: coerceNumber(inputs.rendimientoKmL),
            precioBencina: coerceNumber(inputs.precioBencina),
            consumoKwh100km: coerceNumber(inputs.consumoKwh100km),
            precioKwh: coerceNumber(inputs.precioKwh),
          }),
        );
    }

    case 'costo-viaje': {
      const { calculateCostoViaje, costoViajeToResults } = await import('./costo-viaje');
      return (inputs) => {
        const rutaPreset =
          typeof inputs.rutaPreset === 'string' && inputs.rutaPreset
            ? (inputs.rutaPreset as import('./costo-viaje').RutaPresetId)
            : 'personalizada';
        const horarioPeaje = inputs.horarioPeaje === 'punta' ? 'punta' : 'normal';
        const distanciaKm =
          inputs.distanciaKm === '' ||
          inputs.distanciaKm === undefined ||
          inputs.distanciaKm === null
            ? undefined
            : coerceNumber(inputs.distanciaKm);
        const peajes =
          inputs.peajes === '' || inputs.peajes === undefined || inputs.peajes === null
            ? undefined
            : coerceNumber(inputs.peajes);
        if (rutaPreset === 'personalizada' && (!distanciaKm || distanciaKm <= 0)) return [];
        return costoViajeToResults(
          calculateCostoViaje({
            rutaPreset,
            horarioPeaje,
            distanciaKm,
            rendimientoKmL: coerceNumber(inputs.rendimientoKmL),
            precioCombustible: coerceNumber(inputs.precioCombustible),
            peajes,
            pasajeros: coerceNumber(inputs.pasajeros, 1),
            idaYVuelta: coerceBool(inputs.idaYVuelta),
          }),
        );
      };
    }

    case 'costo-tag': {
      const { calculateCostoTag, costoTagToResults } = await import('./costo-tag');
      return (inputs) => {
        const modalidad =
          inputs.modalidad === 'sin_tag_ptt' || inputs.modalidad === 'sin_tag_sin_regularizar'
            ? inputs.modalidad
            : 'con_tag';
        const bandaHoraria =
          inputs.bandaHoraria === 'punta' || inputs.bandaHoraria === 'saturacion'
            ? inputs.bandaHoraria
            : 'normal';
        const factorSinTag =
          inputs.factorSinTag === '' ||
          inputs.factorSinTag === undefined ||
          inputs.factorSinTag === null
            ? undefined
            : coerceNumber(inputs.factorSinTag, 2);
        const diasSinRegularizar =
          inputs.diasSinRegularizar === '' ||
          inputs.diasSinRegularizar === undefined ||
          inputs.diasSinRegularizar === null
            ? undefined
            : coerceNumber(inputs.diasSinRegularizar, 1);
        const result = calculateCostoTag({
          modalidad,
          bandaHoraria,
          tarifaPorPaso: coerceNumber(inputs.tarifaPorPaso),
          pasadasMes: coerceNumber(inputs.pasadasMes),
          factorSinTag,
          diasSinRegularizar,
          cargoFijoMensual: coerceNumber(inputs.cargoFijoMensual, 0),
          otrosCargosMensuales: coerceNumber(inputs.otrosCargosMensuales, 0),
          valorUTM: live?.valorUTM,
        });
        return costoTagToResults(result);
      };
    }

    case 'cuenta-luz': {
      const { calculateCuentaLuz, cuentaLuzToResults } = await import('./cuenta-luz');
      return (inputs) => {
        const result = calculateCuentaLuz({
          consumoKWH: coerceNumber(inputs.consumoKWH),
          region: inputs.region as string | undefined,
          periodo: inputs.periodo as string | undefined,
        });
        return cuentaLuzToResults(result);
      };
    }

    case 'impuesto-herencia': {
      const { calculateImpuestoHerencia, impuestoHerenciaToResults } =
        await import('./impuesto-herencia');
      return (inputs) =>
        impuestoHerenciaToResults(
          calculateImpuestoHerencia({
            asignacionLiquida: coerceNumber(inputs.asignacionLiquida),
            parentesco: inputs.parentesco as import('./impuesto-herencia').ParentescoHerencia,
            discapacidad: coerceBool(inputs.discapacidad),
            valorUTM: coerceNumber(inputs.valorUTM, 0) || live?.valorUTM,
            valorUF: live?.valorUF,
          }),
        );
    }

    case 'impuesto-segunda-categoria': {
      const { calculateImpuestoSegundaCategoria, impuestoSegundaCategoriaToResults } =
        await import('./impuesto-segunda-categoria');
      return (inputs) => {
        const result = calculateImpuestoSegundaCategoria({
          sueldoBrutoMensual: coerceNumber(inputs.sueldoBrutoMensual),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados, 0) || undefined,
          valorUTM: live?.valorUTM,
          // Igual que sueldo-liquido: descuenta AFP, salud y cesantía antes de la tabla.
          descontarCotizaciones: true,
          valorUF: live?.valorUF,
        });
        return impuestoSegundaCategoriaToResults(result);
      };
    }

    case 'ppm': {
      const { calculatePPM, ppmToResults } = await import('./ppm');
      return (inputs) => {
        const regimen =
          inputs.regimen === '14a_ene_mar_2027' || inputs.regimen === '14a_desde_abril_2027'
            ? inputs.regimen
            : 'referencia';
        const result = calculatePPM({
          ingresosBrutosAnuales: coerceNumber(inputs.ingresosBrutosAnuales),
          actividad: inputs.actividad as 'profesional' | 'comercio' | 'transporte' | 'construccion',
          regimen,
          tasaDiciembre2026: coerceNumber(inputs.tasaDiciembre2026, 0),
          tasaRecalculadaF29: coerceNumber(inputs.tasaRecalculadaF29, 0),
        });
        return ppmToResults(result);
      };
    }

    case 'impuesto-primera-categoria': {
      const { calculateImpuestoPrimeraCategoria, impuestoPrimeraCategoriaToResults } =
        await import('./impuesto-primera-categoria');
      return (inputs) => {
        const result = calculateImpuestoPrimeraCategoria({
          rli: coerceNumber(inputs.rli),
          regimen: inputs.regimen === '14d3' ? '14d3' : '14a',
          anioComercial: coerceNumber(inputs.anioComercial, 2027),
          ppmDiciembreAnterior: coerceNumber(inputs.ppmDiciembreAnterior, 0),
        });
        return impuestoPrimeraCategoriaToResults(result);
      };
    }

    case 'densidad-oguc': {
      const { calculateDensidadOguc, densidadOgucToResults } = await import('./densidad-oguc');
      return (inputs) => {
        const proximidad =
          inputs.proximidad === 'transporte_600m' ||
          inputs.proximidad === 'via_expresa' ||
          inputs.proximidad === 'via_troncal'
            ? inputs.proximidad
            : 'ninguna';
        const result = calculateDensidadOguc({
          superficieM2: coerceNumber(inputs.superficieM2),
          densidadNorma: coerceNumber(inputs.densidadNorma),
          unidadDensidad: inputs.unidadDensidad === 'hab_ha' ? 'hab_ha' : 'viv_ha',
          proximidad,
          estacionamientosPRC: coerceNumber(inputs.estacionamientosPRC, 0),
        });
        return densidadOgucToResults(result);
      };
    }

    case 'subsidio-agua': {
      const { calculateSubsidioAgua, subsidioAguaToResults } = await import('./subsidio-agua');
      return (inputs) => {
        const result = calculateSubsidioAgua({
          consumoM3: coerceNumber(inputs.consumoM3),
          numeroPersonas: coerceNumber(inputs.numeroPersonas),
          montoCuenta: coerceNumber(inputs.montoCuenta),
          porcentajeAsignado: coerceNumber(inputs.porcentajeAsignado, 25),
          seguridadesYOportunidades: coerceBool(inputs.seguridadesYOportunidades),
        });
        return subsidioAguaToResults(result);
      };
    }

    case 'cotizacion-independientes': {
      const { calculateCotizacionIndependientes, cotizacionIndependientesToResults } =
        await import('./cotizacion-independientes');
      return (inputs) => {
        const result = calculateCotizacionIndependientes({
          rentaBrutaMensual: coerceNumber(inputs.rentaBrutaMensual),
          afp: inputs.afp as keyof typeof import('@/lib/values/constants').AFP,
          salud: inputs.salud as 'fonasa' | 'isapre',
          valorUF: live?.valorUF,
        });
        return cotizacionIndependientesToResults(result);
      };
    }

    case 'propina-legal': {
      const { calculatePropinaLegal, propinaLegalToResults } = await import('./propina-legal');
      return (inputs) => {
        const result = calculatePropinaLegal({
          montoConsumo: coerceNumber(inputs.montoConsumo),
          incluyePropina: coerceBool(inputs.incluyePropina),
          porcentajePropina: coerceNumber(inputs.porcentajePropina, 10),
        });
        return propinaLegalToResults(result);
      };
    }

    case 'gastos-comunes': {
      const { FONDO_RESERVA_MINIMO, calculateGastosComunes, gastosComunesToResults } =
        await import('./gastos-comunes');
      return (inputs) => {
        const result = calculateGastosComunes({
          gastoComunTotal: coerceNumber(inputs.gastoComunTotal),
          prorrateo: coerceNumber(inputs.prorrateo),
          fondoReserva: coerceNumber(inputs.fondoReserva, FONDO_RESERVA_MINIMO),
          consumosPropios: coerceNumber(inputs.consumosPropios, 0),
        });
        return gastosComunesToResults(result);
      };
    }

    case 'conversor-divisas': {
      const { calculateConversorDivisas, conversorDivisasToResults } =
        await import('./conversor-divisas');
      return (inputs) => {
        const result = calculateConversorDivisas({
          monto: coerceNumber(inputs.monto),
          moneda: inputs.moneda as 'usd' | 'eur',
          direccion: inputs.direccion as 'a_clp' | 'desde_clp',
          valorDolar: live?.valorDolar,
          valorEuro: live?.valorEuro,
        });
        return conversorDivisasToResults(result);
      };
    }

    case 'compras-internacionales': {
      const { calculateComprasInternacionales, comprasInternacionalesToResults } =
        await import('./compras-internacionales');
      return (inputs) => {
        const escenarioTienda =
          typeof inputs.escenarioTienda === 'string' && inputs.escenarioTienda
            ? (inputs.escenarioTienda as import('./compras-internacionales').EscenarioTienda)
            : 'personalizado';
        const plataformaInscrita =
          escenarioTienda === 'personalizado' || escenarioTienda === 'compra-mayor-500'
            ? inputs.plataformaInscrita !== 'no'
            : undefined;
        const result = calculateComprasInternacionales({
          escenarioTienda,
          precioUSD: coerceNumber(inputs.precioUSD),
          envioUSD: coerceNumber(inputs.envioUSD, 0),
          seguroUSD: coerceNumber(inputs.seguroUSD, 0),
          plataformaInscrita,
          tratamientoArancel:
            inputs.tratamientoArancel === 'preferencial' ? 'preferencial' : 'general',
          valorDolar: live?.valorDolar,
        });
        return comprasInternacionalesToResults(result);
      };
    }
    case 'real-brasileno-clp': {
      const { calculateDivisaViajeClp, divisaViajeClpToResults } =
        await import('./divisa-viaje-clp');
      return (inputs) => {
        const result = calculateDivisaViajeClp({
          codigo: 'BRL',
          monto: coerceNumber(inputs.monto),
          aClp: inputs.direccion !== 'clp_a_brl',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return divisaViajeClpToResults(result);
      };
    }
    case 'sol-peruano-clp': {
      const { calculateDivisaViajeClp, divisaViajeClpToResults } =
        await import('./divisa-viaje-clp');
      return (inputs) => {
        const result = calculateDivisaViajeClp({
          codigo: 'PEN',
          monto: coerceNumber(inputs.monto),
          aClp: inputs.direccion !== 'clp_a_pen',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return divisaViajeClpToResults(result);
      };
    }
    case 'peso-colombiano-clp': {
      const { calculateDivisaViajeClp, divisaViajeClpToResults } =
        await import('./divisa-viaje-clp');
      return (inputs) => {
        const result = calculateDivisaViajeClp({
          codigo: 'COP',
          monto: coerceNumber(inputs.monto),
          aClp: inputs.direccion !== 'clp_a_cop',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return divisaViajeClpToResults(result);
      };
    }
    case 'peso-mexicano-clp': {
      const { calculateDivisaViajeClp, divisaViajeClpToResults } =
        await import('./divisa-viaje-clp');
      return (inputs) => {
        const result = calculateDivisaViajeClp({
          codigo: 'MXN',
          monto: coerceNumber(inputs.monto),
          aClp: inputs.direccion !== 'clp_a_mxn',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return divisaViajeClpToResults(result);
      };
    }
    case 'boliviano-clp': {
      const { calculateDivisaViajeClp, divisaViajeClpToResults } =
        await import('./divisa-viaje-clp');
      return (inputs) => {
        const result = calculateDivisaViajeClp({
          codigo: 'BOB',
          monto: coerceNumber(inputs.monto),
          aClp: inputs.direccion !== 'clp_a_bob',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return divisaViajeClpToResults(result);
      };
    }
    case 'peso-argentino-clp': {
      const { calculatePesoArgentinoClp, pesoArgentinoClpToResults } =
        await import('./peso-argentino-clp');
      return (inputs) => {
        const result = calculatePesoArgentinoClp({
          monto: coerceNumber(inputs.monto),
          direccion: (inputs.direccion as 'ars_a_clp' | 'clp_a_ars') || 'ars_a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
        });
        return pesoArgentinoClpToResults(result);
      };
    }

    case 'aguinaldo': {
      const { calculateAguinaldo, aguinaldoToResults } = await import('./aguinaldo');
      return (inputs) => {
        const result = calculateAguinaldo({
          tipo: inputs.tipo as 'fiestas_patrias' | 'navidad' | 'escolar',
          sueldoBruto: coerceNumber(inputs.sueldoBruto),
          mesesTrabajados: coerceNumber(inputs.mesesTrabajados),
          esSectorPublico: coerceBool(inputs.esSectorPublico) || undefined,
        });
        return aguinaldoToResults(result);
      };
    }

    case 'pgu': {
      const { calculatePGU, pguToResults } = await import('./pgu');
      return (inputs) => {
        const result = calculatePGU({
          pensionActual: coerceNumber(inputs.pensionActual),
          anosCotizados: coerceNumber(inputs.anosCotizados),
          esHombre: coerceBool(inputs.esHombre, true),
          edad: coerceNumber(inputs.edad, 0),
        });
        return pguToResults(result);
      };
    }

    case 'bono-bodas-oro': {
      const { calculateBonoBodasOro, bonoBodasOroToResults } = await import('./bono-bodas-oro');
      return (inputs) => {
        const situacion = inputs.situacionConyuges;
        const result = calculateBonoBodasOro({
          anosMatrimonio: coerceNumber(inputs.anosMatrimonio),
          situacionConyuges:
            situacion === 'viudez-en-plazo' || situacion === 'viudez-fuera-plazo'
              ? situacion
              : 'ambos-vivos',
          perteneceAl80Vulnerable: coerceBool(inputs.perteneceAl80Vulnerable),
          convivenSinSeparacion: coerceBool(inputs.convivenSinSeparacion),
          residencia4de5: coerceBool(inputs.residencia4de5),
        });
        return bonoBodasOroToResults(result);
      };
    }

    case 'aporte-familiar-permanente': {
      const { calculateAporteFamiliarPermanente, aporteFamiliarPermanenteToResults } =
        await import('./aporte-familiar-permanente');
      return (inputs) => {
        const result = calculateAporteFamiliarPermanente({
          cargas: coerceNumber(inputs.cargas),
          grupoSSyOO: coerceBool(inputs.grupoSSyOO),
          madreSUF: coerceBool(inputs.madreSUF),
        });
        return aporteFamiliarPermanenteToResults(result);
      };
    }

    case 'beneficio-anos-cotizados': {
      const { calculateBeneficioAnosCotizados, beneficioAnosCotizadosToResults } =
        await import('./beneficio-anos-cotizados');
      return (inputs) => {
        const result = calculateBeneficioAnosCotizados({
          sexo: inputs.sexo === 'hombre' ? 'hombre' : 'mujer',
          edad: coerceNumber(inputs.edad),
          mesesCotizados: coerceNumber(inputs.mesesCotizados),
          pensionadoAfp: coerceBool(inputs.pensionadoAfp, true),
          pensionRetiroCapredenaDipreca: coerceBool(inputs.pensionRetiroCapredenaDipreca),
          valorUF: live?.valorUF,
        });
        return beneficioAnosCotizadosToResults(result);
      };
    }

    case 'simulador-pension-afp': {
      const { calculateSimuladorPensionAfp, simuladorPensionAfpToResults } =
        await import('./simulador-pension-afp');
      return (inputs) => {
        const result = calculateSimuladorPensionAfp({
          sexo: inputs.sexo === 'hombre' ? 'hombre' : 'mujer',
          edadActual: coerceNumber(inputs.edadActual),
          edadPension: coerceNumber(inputs.edadPension, 65),
          saldoAfp: coerceNumber(inputs.saldoAfp),
          sueldoImponible: coerceNumber(inputs.sueldoImponible, 0),
          mesesCotizados: coerceNumber(inputs.mesesCotizados, 0),
          valorUF: live?.valorUF,
        });
        return simuladorPensionAfpToResults(result);
      };
    }

    case 'seguro-cesantia': {
      const { calculateSeguroCesantia, seguroCesantiaToResults } =
        await import('./seguro-cesantia');
      return (inputs) => {
        const result = calculateSeguroCesantia({
          tipoContrato: inputs.tipoContrato === 'plazo-fijo' ? 'plazo-fijo' : 'indefinido',
          remuneracionPromedio: coerceNumber(inputs.remuneracionPromedio),
          remuneracionPromedioFCS: coerceNumber(inputs.remuneracionPromedioFCS),
          cotizaciones: coerceNumber(inputs.cotizaciones),
          ultimas3Continuas: coerceBool(inputs.ultimas3Continuas),
          causalFCS: coerceBool(inputs.causalFCS),
          saldoCIC: coerceNumber(inputs.saldoCIC),
        });
        return seguroCesantiaToResults(result);
      };
    }

    case 'prenatal-postnatal': {
      const { calculatePrenatalPostnatal, prenatalPostnatalToResults } =
        await import('./prenatal-postnatal');
      const pesos = (valor: string) => {
        if (/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(valor)) {
          return Number(valor.replace(/\./g, '').replace(',', '.'));
        }
        // Evita interpretar un separador de miles a medio escribir como decimal.
        return /^(?:0|[1-9]\d{3,})\.\d+$/.test(valor) ? Number(valor) : NaN;
      };
      return (inputs) => {
        const reciente = String(inputs.promedioReciente ?? '').trim();
        const historico = String(inputs.promedioHistorico ?? '').trim();
        const ipc = String(inputs.ipcAcumulado ?? '').trim();
        const promedioHistorico = pesos(historico);
        return prenatalPostnatalToResults(
          calculatePrenatalPostnatal({
            fechaProbableParto: String(inputs.fechaProbableParto ?? ''),
            fechaParto: String(inputs.fechaParto ?? ''),
            prematuroOBajoPeso: coerceBool(inputs.prematuroOBajoPeso),
            numeroHijos: coerceNumber(inputs.numeroHijos, 1),
            mediaJornada: coerceBool(inputs.mediaJornada),
            subsidio:
              reciente || historico || ipc
                ? {
                    promedioReciente: pesos(reciente),
                    promedioHistorico,
                    ipcAcumulado: !ipc && promedioHistorico === 0 ? 0 : coerceNumber(ipc, NaN),
                  }
                : undefined,
          }),
        );
      };
    }

    case 'licencia-medica': {
      const { calculateLicenciaMedica, licenciaMedicaToResults } =
        await import('./licencia-medica');
      return (inputs) => {
        const result = calculateLicenciaMedica({
          remuneracionNetaPromedio: coerceNumber(inputs.remuneracionNetaPromedio),
          diasLicencia: coerceNumber(inputs.diasLicencia),
        });
        return licenciaMedicaToResults(result);
      };
    }

    case 'sueldo-part-time': {
      const { calculateSueldoPartTime, sueldoPartTimeToResults } =
        await import('./sueldo-part-time');
      return (inputs) => {
        const result = calculateSueldoPartTime({
          horasSemanales: coerceNumber(inputs.horasSemanales),
          sueldoPactado: coerceNumber(inputs.sueldoPactado),
        });
        return sueldoPartTimeToResults(result);
      };
    }

    case 'sueldo-casa-particular': {
      const { calculateSueldoCasaParticular, sueldoCasaParticularToResults } =
        await import('./sueldo-casa-particular');
      return (inputs) => {
        const result = calculateSueldoCasaParticular({
          modalidad: inputs.modalidad === 'puertas-adentro' ? 'puertas-adentro' : 'puertas-afuera',
          horasSemanales: coerceNumber(inputs.horasSemanales, 42),
          sueldoBruto: coerceNumber(inputs.sueldoBruto, 0),
          afp: inputs.afp as
            | 'capital'
            | 'cuprum'
            | 'habitat'
            | 'modelo'
            | 'planvital'
            | 'provida'
            | 'uno',
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return sueldoCasaParticularToResults(result);
      };
    }

    case 'subsidio-unificado-empleo': {
      const { calculateSubsidioUnificadoEmpleo, subsidioUnificadoEmpleoToResults } =
        await import('./subsidio-unificado-empleo');
      return (inputs) => {
        const grupo = inputs.grupoPrioritario;
        const vinculo = inputs.tipoVinculo;
        const result = calculateSubsidioUnificadoEmpleo({
          rentaBruta: coerceNumber(inputs.rentaBruta),
          tipoVinculo:
            vinculo === 'independiente' || vinculo === 'sector-publico' || vinculo === 'pensionado'
              ? vinculo
              : 'dependiente',
          grupoPrioritario:
            grupo === 'joven-18-24' ||
            grupo === 'mujer-25-54' ||
            grupo === 'mayor-55' ||
            grupo === 'discapacidad'
              ? grupo
              : 'ninguno',
          desempleoPrevio: coerceBool(inputs.desempleoPrevio),
          rsh40: coerceBool(inputs.rsh40),
        });
        return subsidioUnificadoEmpleoToResults(result);
      };
    }

    case 'factor-hora-extra': {
      const { calculateFactorHoraExtra, factorHoraExtraToResults } =
        await import('./factor-hora-extra');
      return (inputs) => {
        const result = calculateFactorHoraExtra({
          sueldoBase: coerceNumber(inputs.sueldoBase),
          jornadaSemanal: coerceNumber(inputs.jornadaSemanal) || undefined,
          horasExtra: coerceNumber(inputs.horasExtra),
        });
        return factorHoraExtraToResults(result);
      };
    }

    case 'subsidio-familiar-suf': {
      const { calculateSubsidioFamiliarSuf, subsidioFamiliarSufToResults } =
        await import('./subsidio-familiar-suf');
      return (inputs) => {
        const result = calculateSubsidioFamiliarSuf({
          causantes: coerceNumber(inputs.causantes),
          causantesDiscapacidad: coerceNumber(inputs.causantesDiscapacidad),
          rsh60: coerceBool(inputs.rsh60),
        });
        return subsidioFamiliarSufToResults(result);
      };
    }

    case 'subsidio-electrico': {
      const { calculateSubsidioElectrico, subsidioElectricoToResults } =
        await import('./subsidio-electrico');
      return (inputs) => {
        const result = calculateSubsidioElectrico({
          integrantes: coerceNumber(inputs.integrantes, 1),
          rsh40: coerceBool(inputs.rsh40),
          electrodependiente: coerceBool(inputs.electrodependiente),
          alDiaPago: coerceBool(inputs.alDiaPago),
        });
        return subsidioElectricoToResults(result);
      };
    }

    case 'bono-30-mil-por-hijo': {
      const { calculateBono30MilPorHijo, bono30MilPorHijoToResults } =
        await import('./bono-30-mil-por-hijo');
      return (inputs) => {
        const result = calculateBono30MilPorHijo({
          ninos: coerceNumber(inputs.ninos),
          rsh80: coerceBool(inputs.rsh80),
          nacidosEnPeriodo: coerceNumber(inputs.nacidosEnPeriodo),
          cuidadoAlternativo: coerceNumber(inputs.cuidadoAlternativo),
        });
        return bono30MilPorHijoToResults(result);
      };
    }

    case 'becas-gratuidad': {
      const { calculateBecasGratuidad, becasGratuidadToResults } =
        await import('./becas-gratuidad');
      return (inputs) => {
        const nivel = inputs.nivelSocioeconomico;
        const result = calculateBecasGratuidad({
          nivelSocioeconomico:
            nivel === '50' || nivel === '60' || nivel === '70' || nivel === '80' ? nivel : '90',
          tipoCarrera: inputs.tipoCarrera === 'tecnica' ? 'tecnica' : 'universitaria',
          institucionGratuidad: coerceBool(inputs.institucionGratuidad),
          puntajePaes: coerceNumber(inputs.puntajePaes),
          nem: coerceNumber(inputs.nem),
          top10: coerceBool(inputs.top10),
          pace: coerceBool(inputs.pace),
          primerAno: coerceBool(inputs.primerAno),
        });
        return becasGratuidadToResults(result);
      };
    }

    case 'puntaje-ponderado-paes': {
      const { calculatePonderadoPaes, ponderadoPaesToResults } = await import('./ponderado-paes');
      return (inputs) => {
        const anuales = [inputs.prom1, inputs.prom2, inputs.prom3, inputs.prom4].map((v) =>
          coerceNumber(v),
        );
        const promedioNem = coerceNumber(inputs.promedioNem);
        const puntajes = [
          inputs.lectora,
          inputs.m1,
          inputs.m2,
          inputs.historia,
          inputs.ciencias,
        ].map((v) => coerceNumber(v));
        // Sin NEM o sin ningún puntaje todavía: no mostrar error al cargar.
        if (
          (promedioNem === 0 && anuales.every((n) => n === 0)) ||
          puntajes.every((n) => n === 0)
        ) {
          return [];
        }
        const grupo = inputs.grupoNem === 'b' || inputs.grupoNem === 'c' ? inputs.grupoNem : 'a';
        const result = calculatePonderadoPaes({
          grupoNem: grupo,
          promedioNem,
          anuales,
          ranking: coerceNumber(inputs.ranking),
          lectora: puntajes[0],
          m1: puntajes[1],
          m2: puntajes[2],
          historia: puntajes[3],
          ciencias: puntajes[4],
          pesos: {
            nem: coerceNumber(inputs.pesoNem),
            ranking: coerceNumber(inputs.pesoRanking),
            lectora: coerceNumber(inputs.pesoLectora),
            m1: coerceNumber(inputs.pesoM1),
            m2: coerceNumber(inputs.pesoM2),
            electiva: coerceNumber(inputs.pesoElectiva),
          },
        });
        return ponderadoPaesToResults(result);
      };
    }

    case 'promedio-notas': {
      const { calculatePromedioNotas, promedioNotasToResults } = await import('./promedio-notas');
      return (inputs) => {
        // Acceso explícito por id: lo exige scripts/audit-ymyl-matrix.mjs.
        const notas = [
          inputs.nota1,
          inputs.nota2,
          inputs.nota3,
          inputs.nota4,
          inputs.nota5,
          inputs.nota6,
          inputs.nota7,
          inputs.nota8,
        ];
        const pesos = [
          inputs.peso1,
          inputs.peso2,
          inputs.peso3,
          inputs.peso4,
          inputs.peso5,
          inputs.peso6,
          inputs.peso7,
          inputs.peso8,
        ];
        const result = calculatePromedioNotas({
          notas: notas.map((v) => coerceNumber(v)),
          pesos: pesos.map((v) => coerceNumber(v)),
          redondeo: inputs.redondeo === 'centesima' ? 'centesima' : 'decima',
          notaObjetivo: coerceNumber(inputs.notaObjetivo),
        });
        return promedioNotasToResults(result);
      };
    }

    case 'escala-notas': {
      const { calculateNotaEscala, notaEscalaToResults } = await import('./nota-minima-escala');
      return (inputs) => {
        const result = calculateNotaEscala({
          puntajeMaximo: coerceNumber(inputs.puntajeMaximo),
          puntajeObtenido: coerceNumber(inputs.puntajeObtenido),
          exigencia: coerceNumber(inputs.exigencia),
          notaMinima: coerceNumber(inputs.notaMinima),
          notaMaxima: coerceNumber(inputs.notaMaxima),
          notaAprobacion: coerceNumber(inputs.notaAprobacion),
        });
        return notaEscalaToResults(result);
      };
    }

    case 'puntaje-nem-ranking': {
      const { calculatePuntajeNemRanking, puntajeNemRankingToResults } =
        await import('./puntaje-nem-ranking');
      return (inputs) => {
        // Un promedio final ya calculado reemplaza a los cuatro anuales.
        const promedioFinal = coerceNumber(inputs.promedioNem);
        const p1 = promedioFinal || coerceNumber(inputs.prom1);
        const p2 = promedioFinal ? 0 : coerceNumber(inputs.prom2);
        const p3 = promedioFinal ? 0 : coerceNumber(inputs.prom3);
        const p4 = promedioFinal ? 0 : coerceNumber(inputs.prom4);
        if (p1 === 0 && p2 === 0 && p3 === 0 && p4 === 0) return [];
        const grupo = inputs.grupoNem === 'b' || inputs.grupoNem === 'c' ? inputs.grupoNem : 'a';
        const result = calculatePuntajeNemRanking({
          grupoNem: grupo,
          prom1: p1,
          prom2: p2,
          prom3: p3,
          prom4: p4,
          promColegio: coerceNumber(inputs.promColegio) || undefined,
          maxColegio: coerceNumber(inputs.maxColegio) || undefined,
        });
        return puntajeNemRankingToResults(result);
      };
    }

    case 'semana-corrida': {
      const { calculateSemanaCorrida, semanaCorridaToResults } = await import('./semana-corrida');
      return (inputs) => {
        const result = calculateSemanaCorrida({
          remuneracionVariableSemanal: coerceNumber(inputs.remuneracionVariableSemanal),
          diasDebioTrabajar: coerceNumber(inputs.diasDebioTrabajar, 5),
          domingosYFestivos: coerceNumber(inputs.domingosYFestivos, 1),
          semanasMes: coerceNumber(inputs.semanasMes, 1),
          sueldoBaseSemanalOpcional: coerceNumber(inputs.sueldoBaseSemanalOpcional, 0),
        });
        return semanaCorridaToResults(result);
      };
    }

    case 'ipc': {
      const { calculateIPC, ipcToResults } = await import('./ipc');
      return (inputs) => {
        const mesInicial =
          typeof inputs.mesInicial === 'string' && inputs.mesInicial
            ? inputs.mesInicial
            : '2025-09';
        const mesFinal =
          typeof inputs.mesFinal === 'string' && inputs.mesFinal ? inputs.mesFinal : '2026-09';
        const result = calculateIPC({
          monto: coerceNumber(inputs.monto, 0),
          mesInicial,
          mesFinal,
        });
        return ipcToResults(result);
      };
    }

    case 'dias-administrativos': {
      const { calculateDiasAdministrativos, diasAdministrativosToResults } =
        await import('./dias-administrativos');
      return (inputs) => {
        const result = calculateDiasAdministrativos({
          diasCompletosUsados: coerceNumber(inputs.diasCompletosUsados, NaN),
          mediosDiasUsados: coerceNumber(inputs.mediosDiasUsados, NaN),
          diasSolicitados:
            inputs.diasSolicitados === 'saldo' ||
            inputs.diasSolicitados === '' ||
            inputs.diasSolicitados === undefined
              ? undefined
              : coerceNumber(inputs.diasSolicitados, NaN),
        });
        return diasAdministrativosToResults(result);
      };
    }

    case 'dias-habiles': {
      const { calculateDiasHabiles, diasHabilesToResults } = await import('./dias-habiles');
      return (inputs) => {
        const modo = inputs.modo === 'sumar-dias' ? 'sumar-dias' : 'entre-fechas';
        const fechaInicio = typeof inputs.fechaInicio === 'string' ? inputs.fechaInicio.trim() : '';
        const fechaFin = typeof inputs.fechaFin === 'string' ? inputs.fechaFin.trim() : '';
        const diasASumar = coerceNumber(inputs.diasASumar, 0);
        if (!fechaInicio) return [];
        if (modo === 'entre-fechas' && !fechaFin) return [];
        if (modo === 'sumar-dias' && diasASumar < 1) return [];
        const result = calculateDiasHabiles({
          modo,
          fechaInicio,
          fechaFin: fechaFin || undefined,
          diasASumar: diasASumar || undefined,
          incluirSabados: coerceBool(inputs.incluirSabados),
        });
        return diasHabilesToResults(result);
      };
    }

    case 'credito-consumo': {
      const { calculateCreditoConsumo, creditoConsumoToResults } =
        await import('./credito-consumo');
      return (inputs) => {
        const result = calculateCreditoConsumo({
          montoCredito: coerceNumber(inputs.montoCredito),
          tasaMensual: coerceNumber(inputs.tasaMensual),
          plazoMeses: coerceNumber(inputs.plazoMeses),
          gastosOperacionales: coerceNumber(inputs.gastosOperacionales, 0),
          valorUF: live?.valorUF,
        });
        return creditoConsumoToResults(result);
      };
    }

    case 'interes-compuesto': {
      const { calculateInteresCompuesto, interesCompuestoToResults } =
        await import('./interes-compuesto');
      return (inputs) => {
        const frec = inputs.frecuencia;
        const frecuencia =
          frec === 'trimestral' || frec === 'semestral' || frec === 'anual' ? frec : 'mensual';
        const result = calculateInteresCompuesto({
          capitalInicial: coerceNumber(inputs.capitalInicial),
          tasaAnual: coerceNumber(inputs.tasaAnual),
          anos: coerceNumber(inputs.anos),
          frecuencia,
          aporteMensual: coerceNumber(inputs.aporteMensual, 0),
        });
        return interesCompuestoToResults(result);
      };
    }

    case 'deposito-a-plazo': {
      const { calculateDepositoAPlazo, depositoAPlazoToResults } =
        await import('./deposito-a-plazo');
      return (inputs) => {
        const result = calculateDepositoAPlazo({
          monto: coerceNumber(inputs.monto),
          moneda: inputs.moneda === 'UF' ? 'UF' : 'CLP',
          tasaPeriodo: coerceNumber(inputs.tasaPeriodo),
          tipoTasa: inputs.tipoTasa === 'anual' ? 'anual' : 'mensual',
          plazoDias: coerceNumber(inputs.plazoDias, 30),
          renovaciones: coerceNumber(inputs.renovaciones, 0),
          valorUF: live?.valorUF,
        });
        return depositoAPlazoToResults(result);
      };
    }

    case 'subsidio-arriendo': {
      const { calculateSubsidioArriendo, subsidioArriendoToResults } =
        await import('./subsidio-arriendo');
      return (inputs) => {
        const result = calculateSubsidioArriendo({
          modalidad: inputs.modalidad === 'especial-pm-pcd' ? 'especial-pm-pcd' : 'regular',
          arriendoMensual: coerceNumber(inputs.arriendoMensual),
          zonaNorteSurRM: coerceBool(inputs.zonaNorteSurRM),
          ingresoFamiliar: coerceNumber(inputs.ingresoFamiliar),
          integrantes: coerceNumber(inputs.integrantes, 1),
          rsh70: coerceBool(inputs.rsh70),
          valorUF: live?.valorUF,
        });
        return subsidioArriendoToResults(result);
      };
    }

    case 'asignacion-por-muerte': {
      const { calculateAsignacionPorMuerte, asignacionPorMuerteToResults } =
        await import('./asignacion-por-muerte');
      return (inputs) => {
        const regimen = inputs.regimen;
        const result = calculateAsignacionPorMuerte({
          regimen: regimen === 'afp' || regimen === 'pgu' ? regimen : 'ips-antiguo',
          gastosFunerarios: coerceNumber(inputs.gastosFunerarios),
          valorUF: live?.valorUF,
        });
        return asignacionPorMuerteToResults(result);
      };
    }

    case 'tope-imponible-90-uf': {
      const { calculateTopeImponible, topeImponibleToResults } =
        await import('./tope-imponible-90-uf');
      return (inputs) => {
        const result = calculateTopeImponible({
          sueldoImponible: coerceNumber(inputs.sueldoImponible),
          valorUF: live?.valorUF,
        });
        return topeImponibleToResults(result);
      };
    }

    case 'porcentaje': {
      const { calculatePorcentaje, porcentajeToResults } = await import('./porcentaje');
      return (inputs) => {
        const tipo = inputs.tipo;
        const modo =
          tipo === 'porcentaje-de' ||
          tipo === 'que-porcentaje' ||
          tipo === 'variacion' ||
          tipo === 'aumento'
            ? tipo
            : 'descuento';
        const valorB =
          inputs.valorB === undefined || inputs.valorB === ''
            ? undefined
            : coerceNumber(inputs.valorB);
        const porcentaje =
          inputs.porcentaje === undefined || inputs.porcentaje === ''
            ? undefined
            : coerceNumber(inputs.porcentaje);
        // Operandos requeridos por modo: sin ellos aún no se calcula.
        if ((modo === 'que-porcentaje' || modo === 'variacion') && valorB === undefined) return [];
        if (
          (modo === 'porcentaje-de' || modo === 'descuento' || modo === 'aumento') &&
          porcentaje === undefined
        )
          return [];
        const result = calculatePorcentaje({
          tipo: modo,
          valorA: coerceNumber(inputs.valorA),
          porcentaje,
          valorB,
          descuentoAdicional:
            inputs.descuentoAdicional === undefined || inputs.descuentoAdicional === ''
              ? undefined
              : coerceNumber(inputs.descuentoAdicional),
        });
        return porcentajeToResults(result);
      };
    }

    case 'validador-rut': {
      const { calculateValidadorRut, validadorRutToResults } = await import('./validador-rut');
      return (inputs) => {
        const result = calculateValidadorRut({
          rut: typeof inputs.rut === 'string' ? inputs.rut : String(inputs.rut ?? ''),
        });
        return validadorRutToResults(result);
      };
    }

    case 'sueldo-docente': {
      const { calculateSueldoDocente, sueldoDocenteToResults } = await import('./sueldo-docente');
      return (inputs) => {
        const result = calculateSueldoDocente({
          tipoEmpleador: (inputs.tipoEmpleador as 'municipal' | 'particular') ?? 'municipal',
          horasBasica: coerceNumber(inputs.horasBasica, 0),
          horasMedia: coerceNumber(inputs.horasMedia, 0),
          tramo: (inputs.tramo ?? 'inicial') as
            | 'sin-tramo'
            | 'acceso'
            | 'inicial'
            | 'temprano'
            | 'avanzado'
            | 'experto1'
            | 'experto2',
          bienios: coerceNumber(inputs.bienios, 0),
          brpTitulo: inputs.brpTitulo !== false && inputs.brpTitulo !== 'false',
          brpMencion: coerceBool(inputs.brpMencion),
          concentracionPrioritarios: inputs.concentracionPrioritarios as
            | 'ninguno'
            | 'rural45'
            | 'urbana60'
            | 'avanzada80',
          afp: inputs.afp as
            | 'capital'
            | 'cuprum'
            | 'habitat'
            | 'modelo'
            | 'planvital'
            | 'provida'
            | 'uno',
          saludTipo: inputs.saludTipo as 'fonasa' | 'isapre',
          isapreMonto: coerceNumber(inputs.isapreMonto, 0),
          contratoIndefinido:
            inputs.contratoIndefinido !== false && inputs.contratoIndefinido !== 'false',
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return sueldoDocenteToResults(result);
      };
    }

    case 'calculadora-fechas': {
      const { calculateCalculadoraFechas, calculadoraFechasToResults } =
        await import('./calculadora-fechas');
      return (inputs) => {
        const modo =
          inputs.modo === 'sumar' || inputs.modo === 'restar' ? inputs.modo : 'diferencia';
        if (modo === 'diferencia' && !inputs.fechaFin) return [];
        if (modo !== 'diferencia' && inputs.dias === undefined) return [];
        const result = calculateCalculadoraFechas({
          modo,
          fechaInicio: String(inputs.fechaInicio ?? ''),
          fechaFin: typeof inputs.fechaFin === 'string' ? inputs.fechaFin : undefined,
          dias: inputs.dias === undefined ? undefined : coerceNumber(inputs.dias),
        });
        return calculadoraFechasToResults(result);
      };
    }
    case 'calculadora-horas': {
      const { calculateCalculadoraHoras, calculadoraHorasToResults } =
        await import('./calculadora-horas');
      return (inputs) => {
        const modo = inputs.modo === 'sumar' ? 'sumar' : 'trabajadas';
        if (modo === 'trabajadas' && (!inputs.horaInicio || !inputs.horaFin)) return [];
        const result = calculateCalculadoraHoras({
          modo,
          horas1: coerceNumber(inputs.horas1, 0),
          minutos1: coerceNumber(inputs.minutos1, 0),
          horas2: coerceNumber(inputs.horas2, 0),
          minutos2: coerceNumber(inputs.minutos2, 0),
          horaInicio: typeof inputs.horaInicio === 'string' ? inputs.horaInicio : undefined,
          horaFin: typeof inputs.horaFin === 'string' ? inputs.horaFin : undefined,
          descansoMinutos: coerceNumber(inputs.descansoMinutos, 0),
        });
        return calculadoraHorasToResults(result);
      };
    }
    case 'imc': {
      const { calculateIMC, imcToResults } = await import('./imc');
      return (inputs) =>
        imcToResults(
          calculateIMC({
            pesoKg: coerceNumber(inputs.pesoKg),
            estaturaCm: coerceNumber(inputs.estaturaCm),
          }),
        );
    }
    case 'descuentos': {
      const { calculatePorcentaje, porcentajeToResults } = await import('./porcentaje');
      return (inputs) => {
        const rawModo = inputs.modoOferta;
        const modoOferta =
          rawModo === '2x1' ||
          rawModo === '3x2' ||
          rawModo === 'segunda_unidad_50' ||
          rawModo === 'precio_por_unidad'
            ? rawModo
            : 'porcentaje';
        const rawUnidad = inputs.unidadMedida;
        const unidadMedida =
          rawUnidad === 'kg' || rawUnidad === 'ml' || rawUnidad === 'l' || rawUnidad === 'unidad'
            ? rawUnidad
            : 'g';
        const descuentoAdicional =
          inputs.descuentoAdicional === undefined ||
          inputs.descuentoAdicional === '' ||
          inputs.descuentoAdicional === null
            ? undefined
            : coerceNumber(inputs.descuentoAdicional);
        const descuentoSegundaUnidad =
          inputs.descuentoSegundaUnidad === undefined ||
          inputs.descuentoSegundaUnidad === '' ||
          inputs.descuentoSegundaUnidad === null
            ? 50
            : coerceNumber(inputs.descuentoSegundaUnidad);
        const cantidadA =
          inputs.cantidadA === undefined || inputs.cantidadA === '' || inputs.cantidadA === null
            ? undefined
            : coerceNumber(inputs.cantidadA);
        const precioB =
          inputs.precioB === undefined || inputs.precioB === '' || inputs.precioB === null
            ? undefined
            : coerceNumber(inputs.precioB);
        const cantidadB =
          inputs.cantidadB === undefined || inputs.cantidadB === '' || inputs.cantidadB === null
            ? undefined
            : coerceNumber(inputs.cantidadB);
        if (modoOferta === 'precio_por_unidad' && (!cantidadA || cantidadA <= 0)) return [];
        return porcentajeToResults(
          calculatePorcentaje({
            tipo: 'descuento',
            modoOferta,
            valorA: coerceNumber(inputs.precio),
            porcentaje:
              inputs.descuento === undefined || inputs.descuento === '' || inputs.descuento === null
                ? 0
                : coerceNumber(inputs.descuento),
            descuentoAdicional,
            descuentoSegundaUnidad,
            unidadMedida,
            cantidadA,
            precioB,
            cantidadB,
          }),
        );
      };
    }

    case 'notas-porcentajes': {
      const { calculatePromedioNotas, promedioNotasToResults } = await import('./promedio-notas');
      return (inputs) =>
        promedioNotasToResults(
          calculatePromedioNotas({
            notas: [inputs.nota1, inputs.nota2, inputs.nota3, inputs.nota4].map((v) =>
              coerceNumber(v),
            ),
            pesos: [inputs.peso1, inputs.peso2, inputs.peso3, inputs.peso4].map((v) =>
              coerceNumber(v),
            ),
            redondeo: inputs.redondeo === 'centesima' ? 'centesima' : 'decima',
            notaObjetivo: coerceNumber(inputs.notaObjetivo),
          }),
        );
    }

    case 'calculadora-cuotas-tarjeta-credito': {
      const { calculateCuotasTarjetaCredito, cuotasTarjetaCreditoToResults } =
        await import('./cuotas-tarjeta-credito');
      return (inputs) => {
        const tasaMensual =
          inputs.tasaMensual === '' ||
          inputs.tasaMensual === undefined ||
          inputs.tasaMensual === null
            ? 0
            : coerceNumber(inputs.tasaMensual, 0);
        const result = calculateCuotasTarjetaCredito({
          montoCompra: coerceNumber(inputs.montoCompra),
          cuotas: coerceNumber(inputs.cuotas, 12),
          tasaMensual,
          cuotasSinInteres: coerceBool(inputs.cuotasSinInteres, false),
          comisionMensual: coerceNumber(inputs.comisionMensual, 0),
          incluirImpuestoTimbres: coerceBool(inputs.incluirImpuestoTimbres, true),
        });
        return cuotasTarjetaCreditoToResults(result);
      };
    }

    case 'calculadora-transferencia-auto-usado': {
      const { calculateTransferenciaAutoUsado, transferenciaAutoUsadoToResults } =
        await import('./transferencia-auto-usado');
      return (inputs) => {
        const modalidad =
          inputs.modalidad === 'notaria' || inputs.modalidad === 'digital'
            ? inputs.modalidad
            : 'registro_civil';
        const arancelInscripcion =
          inputs.arancelInscripcion === '' ||
          inputs.arancelInscripcion === undefined ||
          inputs.arancelInscripcion === null
            ? undefined
            : coerceNumber(inputs.arancelInscripcion);
        const costoContrato =
          inputs.costoContrato === '' ||
          inputs.costoContrato === undefined ||
          inputs.costoContrato === null
            ? undefined
            : coerceNumber(inputs.costoContrato);
        const result = calculateTransferenciaAutoUsado({
          precioCompraventa: coerceNumber(inputs.precioCompraventa, 0),
          tasacionFiscal: coerceNumber(inputs.tasacionFiscal, 0),
          modalidad,
          arancelInscripcion,
          costoContrato,
        });
        return transferenciaAutoUsadoToResults(result);
      };
    }

    case 'calculadora-costo-mensual-auto': {
      const { calculateCostoMensualAuto, costoMensualAutoToResults } =
        await import('./costo-mensual-auto');
      return (inputs) => {
        const result = calculateCostoMensualAuto({
          kmMensuales: coerceNumber(inputs.kmMensuales, 0),
          rendimientoKmL: coerceNumber(inputs.rendimientoKmL, 12),
          precioCombustible: coerceNumber(inputs.precioCombustible, 0),
          tagPeajesMensual: coerceNumber(inputs.tagPeajesMensual, 0),
          seguroAutomotrizMensual: coerceNumber(inputs.seguroAutomotrizMensual, 0),
          permisoCirculacionAnual: coerceNumber(inputs.permisoCirculacionAnual, 0),
          soapAnual: coerceNumber(inputs.soapAnual, 0),
          revisionTecnicaAnual: coerceNumber(inputs.revisionTecnicaAnual, 0),
          mantencionesAnual: coerceNumber(inputs.mantencionesAnual, 0),
        });
        return costoMensualAutoToResults(result);
      };
    }

    case 'calculadora-arrendar-vs-comprar': {
      const { calculateArrendarVsComprar, arrendarVsComprarToResults } =
        await import('./arrendar-vs-comprar');
      return (inputs) => {
        const gastosOperacionalesPct =
          inputs.gastosOperacionalesPct === '' ||
          inputs.gastosOperacionalesPct === undefined ||
          inputs.gastosOperacionalesPct === null
            ? undefined
            : coerceNumber(inputs.gastosOperacionalesPct);
        const contribucionesMantencionAnualPct =
          inputs.contribucionesMantencionAnualPct === '' ||
          inputs.contribucionesMantencionAnualPct === undefined ||
          inputs.contribucionesMantencionAnualPct === null
            ? undefined
            : coerceNumber(inputs.contribucionesMantencionAnualPct);
        const result = calculateArrendarVsComprar({
          valorPropiedadUF: coerceNumber(inputs.valorPropiedadUF),
          piePct: coerceNumber(inputs.piePct, 20),
          tasaAnualHipotecario: coerceNumber(inputs.tasaAnualHipotecario, 4.5),
          plazoHipotecarioAnos: coerceNumber(inputs.plazoHipotecarioAnos, 25),
          arriendoMensualCLP: coerceNumber(inputs.arriendoMensualCLP),
          horizonteAnos: coerceNumber(inputs.horizonteAnos, 10),
          gastosOperacionalesPct,
          contribucionesMantencionAnualPct,
          valorUF: live?.valorUF,
        });
        return arrendarVsComprarToResults(result);
      };
    }

    case 'calculadora-nota-para-aprobar': {
      const { calculateNotaParaAprobar, notaParaAprobarToResults } =
        await import('./nota-para-aprobar');
      return (inputs) => {
        const notaAprobacion =
          inputs.notaAprobacion === '' ||
          inputs.notaAprobacion === undefined ||
          inputs.notaAprobacion === null
            ? 4.0
            : coerceNumber(inputs.notaAprobacion, 4.0);
        const result = calculateNotaParaAprobar({
          promedioPresentacion: coerceNumber(inputs.promedioPresentacion),
          ponderacionExamen: coerceNumber(inputs.ponderacionExamen, 30),
          notaAprobacion,
          redondeo: inputs.redondeo === 'exacto' ? 'exacto' : 'decima',
        });
        return notaParaAprobarToResults(result);
      };
    }

    case 'calculadora-asado-chileno': {
      const { calculateAsadoChileno, asadoChilenoToResults } = await import('./asado-chileno');
      return (inputs) => {
        const apetito =
          inputs.apetito === 'moderado' || inputs.apetito === 'comelon' ? inputs.apetito : 'normal';
        const precioKgCarne =
          inputs.precioKgCarne === '' ||
          inputs.precioKgCarne === undefined ||
          inputs.precioKgCarne === null
            ? 0
            : coerceNumber(inputs.precioKgCarne, 0);
        const result = calculateAsadoChileno({
          adultos: coerceNumber(inputs.adultos, 0),
          ninos: coerceNumber(inputs.ninos, 0),
          apetito,
          incluirEmbutidos: coerceBool(inputs.incluirEmbutidos, true),
          precioKgCarne,
          presupuestoExtras: coerceNumber(inputs.presupuestoExtras, 0),
        });
        return asadoChilenoToResults(result);
      };
    }

    case 'calculadora-dividir-cuenta': {
      const { calculateDividirCuenta, dividirCuentaToResults } = await import('./dividir-cuenta');
      return (inputs) => {
        const porcentajePropina =
          inputs.porcentajePropina === '' ||
          inputs.porcentajePropina === undefined ||
          inputs.porcentajePropina === null
            ? 10
            : coerceNumber(inputs.porcentajePropina, 10);
        const redondeo =
          inputs.redondeo === 'sin-redondeo' || inputs.redondeo === '500' ? inputs.redondeo : '100';
        const result = calculateDividirCuenta({
          montoSubtotal: coerceNumber(inputs.montoSubtotal, 0),
          porcentajePropina,
          personas: coerceNumber(inputs.personas, 1),
          gastosExtra: coerceNumber(inputs.gastosExtra, 0),
          descuento: coerceNumber(inputs.descuento, 0),
          redondeo,
        });
        return dividirCuentaToResults(result);
      };
    }

    case 'bono-mujer-trabajadora': {
      const { calculateBonoMujerTrabajadora, bonoMujerTrabajadoraToResults } =
        await import('./bono-mujer-trabajadora');
      return (inputs) => {
        const result = calculateBonoMujerTrabajadora({
          modalidadPago: inputs.modalidadPago === 'anual' ? 'anual' : 'mensual',
          rentaBruta: coerceNumber(inputs.rentaBruta, 0),
          tipoTrabajadora:
            inputs.tipoTrabajadora === 'independiente' ? 'independiente' : 'dependiente',
          edad:
            inputs.edad === '' || inputs.edad === undefined || inputs.edad === null
              ? undefined
              : coerceNumber(inputs.edad),
        });
        return bonoMujerTrabajadoraToResults(result);
      };
    }

    case 'soap-2027': {
      const { calculateSoap2027, soap2027ToResults, SOAP_PRECIOS_REFERENCIALES_2027 } =
        await import('./soap-2027');
      return (inputs) => {
        const tipoRaw = typeof inputs.tipoVehiculo === 'string' ? inputs.tipoVehiculo : '';
        const tipoVehiculo =
          tipoRaw in SOAP_PRECIOS_REFERENCIALES_2027
            ? (tipoRaw as keyof typeof SOAP_PRECIOS_REFERENCIALES_2027)
            : 'auto_station_wagon';
        const result = calculateSoap2027({
          tipoVehiculo,
          regimenPoliza:
            inputs.regimenPoliza === 'anterior_2026' ? 'anterior_2026' : 'ley_jacinta_2026',
          cantidadVehiculos: coerceNumber(inputs.cantidadVehiculos, 1),
          precioCotizado: coerceNumber(inputs.precioCotizado, 0),
          valorUF: live?.valorUF,
          valorUTM: live?.valorUTM,
        });
        return soap2027ToResults(result);
      };
    }

    case 'calculadora-fracciones': {
      const { calculateCalculadoraFracciones, calculadoraFraccionesToResults } = await import('./calculadora-fracciones');
      return (inputs) => {
        const op = inputs.operacion;
        const result = calculateCalculadoraFracciones({
          numerador1: coerceNumber(inputs.numerador1, 0),
          denominador1: coerceNumber(inputs.denominador1, 1),
          operacion: op === 'resta' || op === 'multiplicacion' || op === 'division' ? op : 'suma',
          numerador2: coerceNumber(inputs.numerador2, 0),
          denominador2: coerceNumber(inputs.denominador2, 1),
        });
        return calculadoraFraccionesToResults(result);
      };
    }

    case 'calculadora-regla-de-tres': {
      const { calculateCalculadoraReglaDeTres, calculadoraReglaDeTresToResults } = await import('./calculadora-regla-de-tres');
      return (inputs) => {
        const result = calculateCalculadoraReglaDeTres({
          tipo: inputs.tipo === 'inversa' ? 'inversa' : 'directa',
          valorA: coerceNumber(inputs.valorA, Number.NaN),
          valorB: coerceNumber(inputs.valorB, Number.NaN),
          valorC: coerceNumber(inputs.valorC, Number.NaN),
        });
        return calculadoraReglaDeTresToResults(result);
      };
    }

    case 'conversor-numeros-romanos': {
      const { calculateConversorNumerosRomanos, conversorNumerosRomanosToResults } = await import('./conversor-numeros-romanos');
      return (inputs) => {
        const result = calculateConversorNumerosRomanos({
          direccion: inputs.direccion === 'romano-a-arabigo' ? 'romano-a-arabigo' : 'arabigo-a-romano',
          valor: typeof inputs.valor === 'string' || typeof inputs.valor === 'number' ? String(inputs.valor) : '',
        });
        return conversorNumerosRomanosToResults(result);
      };
    }

    case 'calculadora-btu-aire-acondicionado': {
      const { calculateCalculadoraBtuAireAcondicionado, calculadoraBtuAireAcondicionadoToResults } = await import(
        './calculadora-btu-aire-acondicionado'
      );
      return (inputs) => {
        const sol = inputs.exposicionSol;
        const result = calculateCalculadoraBtuAireAcondicionado({
          superficie: coerceNumber(inputs.superficie, 0),
          alturaTecho: coerceNumber(inputs.alturaTecho, 2.4),
          personas: coerceNumber(inputs.personas, 2),
          exposicionSol: sol === 'sombra' || sol === 'soleada' ? sol : 'normal',
          esCocina: coerceBool(inputs.esCocina),
        });
        return calculadoraBtuAireAcondicionadoToResults(result);
      };
    }

    case 'calculadora-cemento-mortero': {
      const { calculateCalculadoraCementoMortero, calculadoraCementoMorteroToResults, DOSIFICACIONES } = await import(
        './calculadora-cemento-mortero'
      );
      return (inputs) => {
        const elementoRaw = typeof inputs.elemento === 'string' ? inputs.elemento : '';
        const result = calculateCalculadoraCementoMortero({
          elemento:
            elementoRaw in DOSIFICACIONES ? (elementoRaw as keyof typeof DOSIFICACIONES) : 'radier',
          largo: coerceNumber(inputs.largo, 0),
          ancho: coerceNumber(inputs.ancho, 0),
          espesorCm: coerceNumber(inputs.espesorCm, 10),
          merma: coerceNumber(inputs.merma, 5),
        });
        return calculadoraCementoMorteroToResults(result);
      };
    }

    case 'calculadora-ladrillos-m2': {
      const { calculateCalculadoraLadrillosM2, calculadoraLadrillosM2ToResults } = await import('./calculadora-ladrillos-m2');
      return (inputs) => {
        const result = calculateCalculadoraLadrillosM2({
          superficie: coerceNumber(inputs.superficie, 0),
          largoCm: coerceNumber(inputs.largoCm, 29),
          altoCm: coerceNumber(inputs.altoCm, 7.1),
          anchoCm: coerceNumber(inputs.anchoCm, 14),
          canteriaCm: coerceNumber(inputs.canteriaCm, 1.5),
          merma: coerceNumber(inputs.merma, 5),
        });
        return calculadoraLadrillosM2ToResults(result);
      };
    }

    case 'calculadora-pintura-m2': {
      const { calculateCalculadoraPinturaM2, calculadoraPinturaM2ToResults } = await import('./calculadora-pintura-m2');
      return (inputs) => {
        const result = calculateCalculadoraPinturaM2({
          superficie: coerceNumber(inputs.superficie, 0),
          vanos: coerceNumber(inputs.vanos, 0),
          manos: coerceNumber(inputs.manos, 2),
          rendimiento: coerceNumber(inputs.rendimiento, 35),
          precioGalon: coerceNumber(inputs.precioGalon, 0),
        });
        return calculadoraPinturaM2ToResults(result);
      };
    }

    case 'calculadora-ceramica-m2': {
      const { calculateCalculadoraCeramicaM2, calculadoraCeramicaM2ToResults } = await import('./calculadora-ceramica-m2');
      return (inputs) => {
        const result = calculateCalculadoraCeramicaM2({
          largo: coerceNumber(inputs.largo, 0),
          ancho: coerceNumber(inputs.ancho, 0),
          largoPalmetaCm: coerceNumber(inputs.largoPalmetaCm, 45),
          anchoPalmetaCm: coerceNumber(inputs.anchoPalmetaCm, 45),
          m2PorCaja: coerceNumber(inputs.m2PorCaja, 0),
          merma: coerceNumber(inputs.merma, 10),
          espesorAdhesivoMm: coerceNumber(inputs.espesorAdhesivoMm, 5),
        });
        return calculadoraCeramicaM2ToResults(result);
      };
    }

    case 'calculadora-paneles-solares-chile': {
      const { calculateCalculadoraPanelesSolaresChile, calculadoraPanelesSolaresChileToResults } = await import(
        './calculadora-paneles-solares-chile'
      );
      return (inputs) => {
        const result = calculateCalculadoraPanelesSolaresChile({
          consumoMensualKwh: coerceNumber(inputs.consumoMensualKwh, 0),
          ciudad: typeof inputs.ciudad === 'string' ? inputs.ciudad : 'santiago',
          potenciaPanelW: coerceNumber(inputs.potenciaPanelW, 550),
          rendimientoSistema: coerceNumber(inputs.rendimientoSistema, 80),
          precioKwh: coerceNumber(inputs.precioKwh, 0),
        });
        return calculadoraPanelesSolaresChileToResults(result);
      };
    }

    case 'calculadora-consumo-gas-licuado': {
      const { calculateCalculadoraConsumoGasLicuado, calculadoraConsumoGasLicuadoToResults } = await import(
        './calculadora-consumo-gas-licuado'
      );
      return (inputs) => {
        const result = calculateCalculadoraConsumoGasLicuado({
          cilindroKg: coerceNumber(inputs.cilindroKg, 15),
          precioCilindro: coerceNumber(inputs.precioCilindro, 0),
          horasCocinaDia: coerceNumber(inputs.horasCocinaDia, 0),
          minutosCalefontDia: coerceNumber(inputs.minutosCalefontDia, 0),
          horasEstufaDia: coerceNumber(inputs.horasEstufaDia, 0),
        });
        return calculadoraConsumoGasLicuadoToResults(result);
      };
    }

    case 'calculadora-litros-piscina': {
      const { calculateCalculadoraLitrosPiscina, calculadoraLitrosPiscinaToResults } = await import('./calculadora-litros-piscina');
      return (inputs) => {
        const forma = inputs.forma;
        const result = calculateCalculadoraLitrosPiscina({
          forma: forma === 'circular' || forma === 'ovalada' ? forma : 'rectangular',
          largo: coerceNumber(inputs.largo, 0),
          ancho: coerceNumber(inputs.ancho, 0),
          profundidadMinima: coerceNumber(inputs.profundidadMinima, 0),
          profundidadMaxima: coerceNumber(inputs.profundidadMaxima, 0),
          precioM3: coerceNumber(inputs.precioM3, 0),
        });
        return calculadoraLitrosPiscinaToResults(result);
      };
    }

    case 'calculadora-impuesto-verde-autos': {
      const { calculateCalculadoraImpuestoVerdeAutos, calculadoraImpuestoVerdeAutosToResults } = await import(
        './calculadora-impuesto-verde-autos'
      );
      return (inputs) => {
        const condicion = inputs.condicion;
        const result = calculateCalculadoraImpuestoVerdeAutos({
          precioVenta: coerceNumber(inputs.precioVenta, 0),
          rendimientoUrbano: coerceNumber(inputs.rendimientoUrbano, 0),
          emisionNox: coerceNumber(inputs.emisionNox, 0),
          condicion:
            condicion === 'electrico' ||
            condicion === 'exento' ||
            condicion === 'taxi-devolucion'
              ? condicion
              : 'afecto',
          valorUTM: live?.valorUTM,
        });
        return calculadoraImpuestoVerdeAutosToResults(result);
      };
    }

    case 'calculadora-estacionamiento-aeropuerto-santiago': {
      const {
        calculateCalculadoraEstacionamientoAeropuertoSantiago,
        calculadoraEstacionamientoAeropuertoSantiagoToResults,
      } = await import('./calculadora-estacionamiento-aeropuerto-santiago');
      return (inputs) => {
        const result = calculateCalculadoraEstacionamientoAeropuertoSantiago({
          zona: inputs.zona === 'pehuen-patagua' ? 'pehuen-patagua' : 'expreso',
          dias: coerceNumber(inputs.dias, 0),
          horas: coerceNumber(inputs.horas, 0),
          minutos: coerceNumber(inputs.minutos, 0),
          tarifaMinuto: coerceNumber(inputs.tarifaMinuto, 0),
        });
        return calculadoraEstacionamientoAeropuertoSantiagoToResults(result);
      };
    }

    case 'yen-japones-a-peso-chileno': {
      const { calculateYenJaponesAPesoChileno, yenJaponesAPesoChilenoToResults, obtenerTasaYenJaponesAPesoChileno } = await import('./yen-japones-a-peso-chileno');
      const oficial = live?.divisasExtra?.JPY;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaYenJaponesAPesoChileno();
      return (inputs) => {
        const result = calculateYenJaponesAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return yenJaponesAPesoChilenoToResults(result);
      };
    }

    case 'libra-esterlina-a-peso-chileno': {
      const { calculateLibraEsterlinaAPesoChileno, libraEsterlinaAPesoChilenoToResults, obtenerTasaLibraEsterlinaAPesoChileno } = await import('./libra-esterlina-a-peso-chileno');
      const oficial = live?.divisasExtra?.GBP;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaLibraEsterlinaAPesoChileno();
      return (inputs) => {
        const result = calculateLibraEsterlinaAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return libraEsterlinaAPesoChilenoToResults(result);
      };
    }

    case 'dolar-canadiense-a-peso-chileno': {
      const { calculateDolarCanadienseAPesoChileno, dolarCanadienseAPesoChilenoToResults, obtenerTasaDolarCanadienseAPesoChileno } = await import('./dolar-canadiense-a-peso-chileno');
      const oficial = live?.divisasExtra?.CAD;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaDolarCanadienseAPesoChileno();
      return (inputs) => {
        const result = calculateDolarCanadienseAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return dolarCanadienseAPesoChilenoToResults(result);
      };
    }

    case 'dolar-australiano-a-peso-chileno': {
      const { calculateDolarAustralianoAPesoChileno, dolarAustralianoAPesoChilenoToResults, obtenerTasaDolarAustralianoAPesoChileno } = await import('./dolar-australiano-a-peso-chileno');
      const oficial = live?.divisasExtra?.AUD;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaDolarAustralianoAPesoChileno();
      return (inputs) => {
        const result = calculateDolarAustralianoAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return dolarAustralianoAPesoChilenoToResults(result);
      };
    }

    case 'peso-uruguayo-a-peso-chileno': {
      const { calculatePesoUruguayoAPesoChileno, pesoUruguayoAPesoChilenoToResults, obtenerTasaPesoUruguayoAPesoChileno } = await import('./peso-uruguayo-a-peso-chileno');
      const oficial = live?.divisasExtra?.UYU;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaPesoUruguayoAPesoChileno();
      return (inputs) => {
        const result = calculatePesoUruguayoAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return pesoUruguayoAPesoChilenoToResults(result);
      };
    }

    case 'bitcoin-a-peso-chileno': {
      const { calculateBitcoinAPesoChileno, bitcoinAPesoChilenoToResults, obtenerTasaBitcoinAPesoChileno } = await import('./bitcoin-a-peso-chileno');
      const oficial = live?.divisasExtra?.BTC;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaBitcoinAPesoChileno();
      return (inputs) => {
        const result = calculateBitcoinAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return bitcoinAPesoChilenoToResults(result);
      };
    }

    case 'usdt-a-peso-chileno': {
      const { calculateUsdtAPesoChileno, usdtAPesoChilenoToResults, obtenerTasaUsdtAPesoChileno } = await import('./usdt-a-peso-chileno');
      const oficial = live?.divisasExtra?.USDT;
      const tasaDisponible =
        typeof oficial === 'number' && oficial > 0
          ? { valor: oficial, origen: 'oficial' as const, fecha: live?.divisasExtraFecha }
          : await obtenerTasaUsdtAPesoChileno();
      return (inputs) => {
        const result = calculateUsdtAPesoChileno({
          monto: coerceNumber(inputs.monto, 0),
          direccion: inputs.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp',
          tasaPersonalizada:
            inputs.tasaPersonalizada != null && String(inputs.tasaPersonalizada) !== ''
              ? coerceNumber(inputs.tasaPersonalizada)
              : undefined,
          tasaDisponible,
        });
        return usdtAPesoChilenoToResults(result);
      };
    }

    default:
      return null;
  }
}

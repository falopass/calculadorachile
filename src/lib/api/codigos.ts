// Códigos de series estadísticas del BCentral
// Fuente: https://si3.bcentral.cl/Siete/es/Siete/API
// Documentación: https://si3.bcentral.cl/siete/ES/Siete/API
// Códigos verificados desde catálogo de series del BCentral

export const BCENTRAL_CODES = {
  // UF - Unidad de Fomento (diario)
  UF_DIARIO: 'F073.UFF.PRE.Z.D',
  
  // UTM - Unidad Tributaria Mensual (mensual)
  UTM_MENSUAL: 'F073.UTR.PRE.Z.M',
  
  // Dólar observado (diario)
  DOLAR_OBSERVADO: 'F073.TCO.PRE.Z.D',
  
  // Dólar venta (diario)
  DOLAR_VENTA: 'F073.TCO.VTA.Z.D',

  // Euro observado (diario) - paridad EUR/CLP
  EURO_OBSERVADO: 'F072.CLP.EUR.N.O.D',

  // IPC - Índice de Precios al Consumidor base 2018=100 (mensual)
  IPC: 'F074.IPC.VAR.Z.EP23.C.M',
  
  // TPM - Tasa de Política Monetaria (diario)
  TPM: 'F022.TPM.TIN.D001.NO.Z.D',

  // Tipos de cambio nominal diarios (pesos por unidad de moneda extranjera)
  PESO_ARGENTINO: 'F072.CLP.ARS.N.O.D',
  REAL_BRASILENO: 'F072.CLP.BRL.N.O.D',
  SOL_PERUANO: 'F072.CLP.PEN.N.O.D',
  YUAN: 'F072.CLP.CNY.N.O.D',
  YEN_JAPONES: 'F072.CLP.JPY.N.O.D',
  LIBRA_ESTERLINA: 'F072.CLP.GBP.N.O.D',
  DOLAR_CANADIENSE: 'F072.CLP.CAD.N.O.D',
  DOLAR_AUSTRALIANO: 'F072.CLP.AUD.N.O.D',
  PESO_URUGUAYO: 'F072.CLP.UYU.N.O.D',

  // Cobre refinado BML diario (dólares/libra)
  COBRE_DIARIO: 'F019.PPB.PRE.100.D',

  // Imacec empalmado, serie original (índice 2018=100, mensual)
  IMACEC: 'F032.IMC.IND.Z.Z.EP18.Z.Z.0.M',

  // IPC empalmado base 2023, variación mensual (INE redistribuido por BCCh)
  IPC_VARIACION_MENSUAL: 'F074.IPC.VAR.Z.EP23.C.M',
} as const;

export type BCentralCode = typeof BCENTRAL_CODES[keyof typeof BCENTRAL_CODES];

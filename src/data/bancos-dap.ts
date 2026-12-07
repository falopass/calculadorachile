export const REVISION_DAP = 'Fuentes revisadas el 7 de diciembre de 2026';
export const CMF_DAP = {
  label: 'CMF Educa · Depósitos a plazo',
  href: 'https://www.cmfchile.cl/educa/621/w3-article-27170.html',
};

export const BANCOS_DAP = [
  {
    slug: 'banco-estado',
    nombre: 'BancoEstado',
    href: 'https://investor.bancoestado.cl/content/bancoestado-public/cl/es/home/home/productos-/ahorro-e-inversiones-/deposito-a-plazo--bancoestado-persona.html',
    detalle:
      'Permite tomar depósitos a plazo desde $5.000 en pesos o 0,25 UF directamente en la app BancoEstado o banca en línea, incluso usando tu CuentaRUT.',
  },
  {
    slug: 'banco-de-chile',
    nombre: 'Banco de Chile',
    href: 'https://sitiospublicos.bancochile.cl/personas/productos-y-cuentas',
    detalle:
      'Ofrece depósitos fijos y renovables en pesos y UF desde su sitio privado y app Mi Banco. Revisa en el comprobante la fecha de vencimiento y la modalidad elegida.',
  },
  {
    slug: 'santander',
    nombre: 'Santander',
    href: 'https://banco.santander.cl/personas/inversiones/detalles/depositos-a-plazo',
    detalle:
      'Disponible desde $5.000 en pesos y en modalidad fija o renovable automática (también en UF a plazos desde 90 días). Cotiza tu tasa del día en Santander.cl o la app.',
  },
  {
    slug: 'bci',
    nombre: 'Bci',
    href: 'https://www.bci.cl/inversiones/soluciones-de-inversion/depositos-a-plazo',
    detalle:
      'Publica tasas preferenciales web que suelen aplicar solo al primer período contratado. Si eliges renovación automática, confirma la tasa vigente al vencimiento.',
  },
  {
    slug: 'scotiabank',
    nombre: 'Scotiabank',
    href: 'https://www.scotiabankchile.cl/scotia-impulsa/tips-y-coaching-financiero/impulsando-tus-inversiones/deposito-a-plazo',
    detalle:
      'Cuenta con depósitos a plazo fijos y renovables en pesos, UF y monedas extranjeras según tu plan. Verifica en tu banca en línea la tasa del día antes de confirmar.',
  },
  {
    slug: 'itau',
    nombre: 'Itaú',
    href: 'https://banco.itau.cl/wps/wcm/connect/es_contentsbic/bic_public/home/para_empresa/04_mesa_dinero/deposito_plazo/01_deposito%2Ba%2Bplazo',
    detalle:
      'Ofrece depósitos fijos y renovables con contratación digital para clientes. Revisa si la tasa cotizada está expresada en base 30 días o anual (360 días).',
  },
  {
    slug: 'banco-falabella',
    nombre: 'Banco Falabella',
    href: 'https://www.bancofalabella.cl/inversiones/deposito-a-plazo',
    detalle:
      'Se contrata 100% en línea desde la app o sitio web, con opciones en pesos y en UF (mínimo 90 días para depósitos reajustables en UF).',
  },
  {
    slug: 'banco-ripley',
    nombre: 'Banco Ripley',
    href: 'https://www.bancoripley.cl/deposito-a-plazo',
    detalle:
      'Permite simular y tomar el DAP desde su aplicación móvil. Si activas renovación automática, el nuevo período toma la tasa vigente el día del vencimiento.',
  },
  {
    slug: 'banco-consorcio',
    nombre: 'Banco Consorcio',
    href: 'https://www.ccbolsa.cl/apps/script/modulos/preguntas/preguntas-frecuentes.asp',
    detalle:
      'Además de su banca directa, Consorcio Corredores de Bolsa intermedia depósitos a plazo fijo de Banco Consorcio. Confirma condiciones y plazos en el canal donde cotices.',
  },
  {
    slug: 'banco-bice',
    nombre: 'Banco BICE',
    href: 'https://banco.bice.cl/inversiones/ahorro/deposito-a-plazo/simulador',
    detalle:
      'Dispone de simulador público referencial y contratación directa con tasa personalizada dentro del sitio privado para clientes del banco.',
  },
  {
    slug: 'tenpo',
    nombre: 'Tenpo',
    href: 'https://soporte.tenpo.cl/hc/es-419/articles/57867724417307--Qu%C3%A9-productos-bancarios-encontrar%C3%A9-en-Tenpo',
    detalle:
      'El depósito a plazo se habilita al migrar tu cuenta a Tenpo Bank. Revisa dentro de tu aplicación si ya tienes activo el producto y la tasa ofrecida ese día.',
  },
  {
    slug: 'mercado-pago',
    nombre: 'Mercado Pago',
    href: 'https://www.bicecorp.com/noticias/cuenta-digital-de-mercado-pago-en-alianza-con-bice-supera-proyecciones',
    detalle:
      'No es un depósito a plazo tradicional: el saldo remunerado invierte en un fondo mutuo money market administrado por BICE, con rentabilidad diaria variable y liquidez inmediata. Usa el simulador para compararlo con un DAP fijo.',
    comparacion: true,
  },
] as const;

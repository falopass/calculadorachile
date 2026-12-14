import type { CurrentValues, ValuesSource } from '@/lib/api/current-values';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { formatDDMMYYYY } from '@/lib/seo/live-value-title';
import {
  INGRESO_MINIMO,
  IVA,
  RETENCION_HONORARIOS_CALENDARIO,
  SALUD,
  SEGURO_CESANTIA,
  TARIFA_BT1,
  TARIFA_BT1_CARGO_FIJO,
  TARIFA_BT1_ZONA,
} from '@/lib/values/constants';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { escapeHtml, renderEmbedShell, safeInlineJson } from './embed-runtime';
import { getFeriadosSnapshot } from './parametros';

const SOURCE_LABELS: Record<ValuesSource, string> = {
  cmf: 'CMF',
  bcentral: 'Banco Central de Chile',
  mindicador: 'Mindicador (BCCh)',
  fallback: 'respaldo diario CalculaChile',
};

function parseIsoDate(value: string | undefined): Date | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00.000Z` : value;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Widget #2: Próximo feriado oficial de Chile. */
export function renderProximoFeriadoEmbed(now: Date = new Date()): string {
  const { proximo_feriado } = getFeriadosSnapshot(now);

  if (!proximo_feriado) {
    const body = `<main aria-labelledby="w-title"><div class="card"><div class="header"><h1 id="w-title">Próximo feriado en Chile</h1></div><p class="note">Calendario oficial en actualización. Revisa las fechas vigentes en CalculaChile.</p><div class="footer"><span>Calendario oficial Chile</span><a href="https://calculadorachile.cl/proximo-feriado" target="_blank" rel="noopener">Ver feriados en CalculaChile</a></div></div></main>`;
    return renderEmbedShell({ title: 'Próximo feriado en Chile — CalculaChile', body });
  }

  const dias = proximo_feriado.dias_restantes;
  const cuentaTexto =
    dias === 0 ? 'Es hoy' : dias === 1 ? 'Falta 1 día' : `Faltan ${dias} días`;
  const anio = proximo_feriado.fecha.slice(0, 4);
  const badgeHtml = proximo_feriado.irrenunciable
    ? '<span class="badge badge-warn">Irrenunciable · Ley 19.973</span>'
    : '<span class="badge badge-accent">Feriado legal</span>';

  const body = `<main aria-labelledby="w-title"><div class="card">
    <div class="header">
      <h1 id="w-title">Próximo feriado en Chile</h1>
      ${badgeHtml}
    </div>
    <div class="grid-2">
      <div class="metric">
        <p class="metric-label">Festivo</p>
        <p class="metric-value" style="font-size:17px">${escapeHtml(proximo_feriado.nombre)}</p>
        <p class="metric-sub">${escapeHtml(`${proximo_feriado.dia_semana} ${proximo_feriado.fecha_larga} de ${anio}`)}</p>
      </div>
      <div class="metric">
        <p class="metric-label">Cuenta regresiva</p>
        <p class="metric-value"><data value="${dias}">${escapeHtml(cuentaTexto)}</data></p>
        <p class="metric-sub">Norma: ${escapeHtml(proximo_feriado.norma)}</p>
      </div>
    </div>
    <div class="footer">
      <span>${proximo_feriado.irrenunciable ? 'Comercio cerrado (excepciones legales).' : 'Feriado nacional oficial.'}</span>
      <a href="https://calculadorachile.cl/proximo-feriado" target="_blank" rel="noopener">Calendario completo en CalculaChile</a>
    </div>
  </div></main>`;

  return renderEmbedShell({
    title: `Próximo feriado en Chile: ${proximo_feriado.nombre} — CalculaChile`,
    body,
  });
}

/** Widget #3: Mini calculadora Boleta de Honorarios 2026 (15,25%) / 2027 (16%). */
export function renderHonorariosEmbed(): string {
  const tasa2026 = RETENCION_HONORARIOS_CALENDARIO[2026];
  const tasa2027 = RETENCION_HONORARIOS_CALENDARIO[2027];
  const defaultAmount = 1_000_000;
  const initial = calculateBoletaHonorarios({
    modo: 'bruto-a-liquido',
    montoBruto: defaultAmount,
    ano: 2026,
  });

  const config = {
    rates: {
      '2026': tasa2026,
      '2027': tasa2027,
    },
  };

  const inlineScript = `(function(){
    var cfg=${safeInlineJson(config)};
    var modo='bruto-a-liquido';
    var amountEl=document.getElementById('h-monto');
    var yearEl=document.getElementById('h-anio');
    var btnBruto=document.getElementById('m-bruto');
    var btnLiq=document.getElementById('m-liq');
    var lblMonto=document.getElementById('h-monto-label');
    var outPrimaryLabel=document.getElementById('o-prim-label');
    var outPrimary=document.getElementById('o-prim');
    var outSecondaryLabel=document.getElementById('o-sec-label');
    var outSecondary=document.getElementById('o-sec');
    var outRet=document.getElementById('o-ret');
    var fmt=function(n){return '$'+Math.round(n).toLocaleString('es-CL');};
    function recalc(){
      var raw=parseFloat(String(amountEl.value||'').replace(/[^0-9.]/g,''));
      var monto=isFinite(raw)&&raw>0?raw:0;
      var anio=yearEl.value;
      var rate=cfg.rates[anio]||cfg.rates['2026'];
      var bp=Math.round(rate*100);
      var retDe=function(b){return Math.round(b*bp/10000);};
      var m=Math.round(monto);
      var bruto=m;
      if(modo==='liquido-a-bruto'){bruto=Math.round(m*10000/(10000-bp));for(var i=0;i<8&&bruto-retDe(bruto)<m;i++)bruto++;for(var j=0;j<8&&bruto>0&&bruto-retDe(bruto)>m;j++)bruto--;}
      var ret=retDe(bruto);
      var liq=bruto-ret;
      if(modo==='liquido-a-bruto'){
        lblMonto.textContent='Monto líquido deseado (CLP)';
        outPrimaryLabel.textContent='Bruto a emitir en la boleta';
        outPrimary.textContent=fmt(bruto);
        outSecondaryLabel.textContent='Líquido a recibir';
        outSecondary.textContent=fmt(liq);
      }else{
        lblMonto.textContent='Monto bruto de la boleta (CLP)';
        outPrimaryLabel.textContent='Líquido a recibir';
        outPrimary.textContent=fmt(liq);
        outSecondaryLabel.textContent='Bruto de la boleta';
        outSecondary.textContent=fmt(bruto);
      }
      outRet.textContent='Retención '+anio+' ('+String(rate).replace('.',',')+'%): '+fmt(ret);
    }
    btnBruto.addEventListener('click',function(){modo='bruto-a-liquido';btnBruto.setAttribute('aria-pressed','true');btnLiq.setAttribute('aria-pressed','false');recalc();});
    btnLiq.addEventListener('click',function(){modo='liquido-a-bruto';btnLiq.setAttribute('aria-pressed','true');btnBruto.setAttribute('aria-pressed','false');recalc();});
    amountEl.addEventListener('input',recalc);
    yearEl.addEventListener('change',recalc);
  })();`;

  const body = `<main aria-labelledby="w-title"><div class="card">
    <div class="header">
      <h1 id="w-title">Boleta de Honorarios Chile</h1>
      <span class="badge badge-accent">Ley 21.133 · SII</span>
    </div>
    <div class="controls">
      <div class="seg" role="group" aria-label="Modo de cálculo">
        <button id="m-bruto" type="button" aria-pressed="true">Bruto → Líquido</button>
        <button id="m-liq" type="button" aria-pressed="false">Líquido → Bruto</button>
      </div>
      <div class="controls controls-2" style="margin-bottom:0">
        <div>
          <label id="h-monto-label" for="h-monto">Monto bruto de la boleta (CLP)</label>
          <input id="h-monto" type="number" min="0" step="10000" inputmode="numeric" value="${defaultAmount}"/>
        </div>
        <div>
          <label for="h-anio">Año de emisión</label>
          <select id="h-anio">
            <option value="2026" selected>2026 (${escapeHtml(String(tasa2026).replace('.', ','))}%)</option>
            <option value="2027">2027 (${escapeHtml(String(tasa2027).replace('.', ','))}%)</option>
          </select>
        </div>
      </div>
    </div>
    <div class="grid-2" aria-live="polite">
      <div class="metric">
        <p id="o-prim-label" class="metric-label">Líquido a recibir</p>
        <p id="o-prim" class="metric-value">${escapeHtml(formatCLP(initial.montoLiquido))}</p>
        <p id="o-ret" class="metric-sub">${escapeHtml(`Retención 2026 (${String(tasa2026).replace('.', ',')}%): ${formatCLP(initial.retencion)}`)}</p>
      </div>
      <div class="metric">
        <p id="o-sec-label" class="metric-label">Bruto de la boleta</p>
        <p id="o-sec" class="metric-value">${escapeHtml(formatCLP(initial.montoBruto))}</p>
        <p class="metric-sub">Retención SII sin descuentos dobles</p>
      </div>
    </div>
    <div class="footer">
      <span>Cálculo referencial según calendario SII.</span>
      <a href="https://calculadorachile.cl/calculadoras/calculadora-boleta-honorarios" target="_blank" rel="noopener">Calculadora completa en CalculaChile</a>
    </div>
  </div></main>`;

  return renderEmbedShell({
    title: 'Calculadora Boleta de Honorarios 2026–2027 — CalculaChile',
    body,
    inlineScript,
  });
}

/** Widget #4: Tarjeta Sueldo Mínimo Chile 2026–2027 (bruto y estimado líquido Fonasa). */
export function renderSueldoMinimoEmbed(): string {
  const bruto = INGRESO_MINIMO.mensual;
  const menorMayor = INGRESO_MINIMO.menor_18_mayor_65;
  const fechaVigente = parseIsoDate(INGRESO_MINIMO.vigente_desde);
  const fechaTexto = fechaVigente ? formatDDMMYYYY(fechaVigente) : INGRESO_MINIMO.vigente_desde;

  // Estimación líquida Fonasa 7% + contrato indefinido (AFP Uno menor comisión / AFP ProVida mayor comisión)
  const liqMax = calculateSueldoLiquido({
    sueldoBruto: bruto,
    afp: 'uno',
    saludTipo: 'fonasa',
    contratoIndefinido: true,
  });
  const liqMin = calculateSueldoLiquido({
    sueldoBruto: bruto,
    afp: 'provida',
    saludTipo: 'fonasa',
    contratoIndefinido: true,
  });

  const body = `<main aria-labelledby="w-title"><div class="card">
    <div class="header">
      <h1 id="w-title">Sueldo Mínimo Chile 2026–2027</h1>
      <span class="badge badge-accent">Ley ${escapeHtml(INGRESO_MINIMO.ley)} · DT</span>
    </div>
    <div class="grid-2">
      <div class="metric">
        <p class="metric-label">Ingreso mínimo bruto (18 a 65 años)</p>
        <p class="metric-value"><data value="${bruto}">${escapeHtml(formatCLP(bruto))}</data></p>
        <p class="metric-sub">Vigente desde el ${escapeHtml(fechaTexto)}</p>
      </div>
      <div class="metric">
        <p class="metric-label">Estimado líquido (Fonasa ${SALUD.fonasa.tasa}%)</p>
        <p class="metric-value"><data value="${liqMax.liquido}">${escapeHtml(`${formatCLP(liqMin.liquido)} – ${formatCLP(liqMax.liquido)}`)}</data></p>
        <p class="metric-sub">Según AFP · incluye AFC ${String(SEGURO_CESANTIA.contrato_indefinido.trabajador).replace('.', ',')}% (indefinido)</p>
      </div>
    </div>
    <p class="note">Menores de 18 y mayores de 65 años: <strong>${escapeHtml(formatCLP(menorMayor))}</strong>. Tramo 2027 sujeto al decreto de reajuste del Ministerio de Hacienda.</p>
    <div class="footer">
      <span>Fuente: Dirección del Trabajo.</span>
      <a href="https://calculadorachile.cl/calculadoras/calculadora-sueldo-liquido" target="_blank" rel="noopener">Calcular sueldo líquido en CalculaChile</a>
    </div>
  </div></main>`;

  return renderEmbedShell({
    title: 'Sueldo Mínimo Chile 2026–2027 — CalculaChile',
    body,
  });
}

/** Widget #5: UF del día + simulador rápido de arriendo en UF a CLP. */
export function renderReajusteArriendoEmbed(current: CurrentValues | null): {
  html: string;
  degraded: boolean;
} {
  const uf = current?.values.uf ?? FALLBACK_VALUES.uf;
  const source: ValuesSource =
    current?.indicatorSources.uf ?? current?.values.freshness.uf ?? 'fallback';
  const degraded = source === 'fallback';
  const dateObj = parseIsoDate(
    current?.dates.uf ?? current?.values.ufFecha ?? FALLBACK_VALUES.observedAsOf.uf ?? FALLBACK_VALUES.asOf,
  );
  const fechaTexto = dateObj ? formatDDMMYYYY(dateObj) : 'fecha no disponible';

  const defaultUf = 15;
  const defaultClp = Math.round(defaultUf * uf);

  const inlineScript = `(function(){
    var ufVal=${safeInlineJson(uf)};
    var inp=document.getElementById('a-uf');
    var outClp=document.getElementById('a-clp');
    var outDetail=document.getElementById('a-detail');
    var fmt=function(n){return '$'+Math.round(n).toLocaleString('es-CL');};
    function recalc(){
      var raw=parseFloat(String(inp.value||'').replace(',','.'));
      var ufs=isFinite(raw)&&raw>=0?raw:0;
      var clp=Math.round(ufs*ufVal);
      outClp.textContent=fmt(clp);
      outDetail.textContent=ufs.toLocaleString('es-CL',{maximumFractionDigits:2})+' UF × $'+ufVal.toLocaleString('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2});
    }
    inp.addEventListener('input',recalc);
  })();`;

  const body = `<main aria-labelledby="w-title"><div class="card">
    <div class="header">
      <h1 id="w-title">Arriendo en UF a pesos hoy</h1>
      <span class="badge ${degraded ? 'badge-warn' : 'badge-accent'}">UF ${escapeHtml(formatCLP2(uf))}</span>
    </div>
    <div class="controls controls-2">
      <div>
        <label for="a-uf">Arriendo mensual en UF</label>
        <input id="a-uf" type="number" min="0" step="0.5" inputmode="decimal" value="${defaultUf}"/>
      </div>
      <div class="metric" aria-live="polite">
        <p class="metric-label">Equivalente en pesos (CLP)</p>
        <p id="a-clp" class="metric-value">${escapeHtml(formatCLP(defaultClp))}</p>
        <p id="a-detail" class="metric-sub">${escapeHtml(`${defaultUf} UF × ${formatCLP2(uf)}`)}</p>
      </div>
    </div>
    <p class="note">UF observada el ${escapeHtml(fechaTexto)} · Fuente: ${escapeHtml(SOURCE_LABELS[source])}${degraded ? ' (valor de respaldo)' : ''}.</p>
    <div class="footer">
      <span>¿Reajuste por IPC o UF?</span>
      <a href="https://calculadorachile.cl/calculadoras/calculadora-reajuste-arriendo" target="_blank" rel="noopener">Calculadora de reajuste de arriendo en CalculaChile</a>
    </div>
  </div></main>`;

  return {
    html: renderEmbedShell({
      title: 'Simulador de arriendo en UF a CLP — CalculaChile',
      body,
      inlineScript,
    }),
    degraded,
  };
}

/** Widget #6: Estimador rápido de cuenta de luz mensual (kWh a CLP referencial). */
export function renderCuentaLuzEmbed(): string {
  const defaultKwh = 200;
  const initial = calculateCuentaLuz({
    consumoKWH: defaultKwh,
    tipoTarifa: 'bt1_residencial',
    zona: 'central',
  });

  const config = {
    cargoFijo: TARIFA_BT1_CARGO_FIJO.bt1_residencial,
    ivaTasa: IVA.tasa,
    zonas: TARIFA_BT1_ZONA,
    tramos: TARIFA_BT1.tramosConsumo.map((t) => ({
      max: Number.isFinite(t.maximoKWh) ? t.maximoKWh : null,
      precio: t.precioCLPKWh,
    })),
  };

  const inlineScript = `(function(){
    var cfg=${safeInlineJson(config)};
    var kwhEl=document.getElementById('l-kwh');
    var zonaEl=document.getElementById('l-zona');
    var outTotal=document.getElementById('l-total');
    var outProm=document.getElementById('l-prom');
    var outDesg=document.getElementById('l-desg');
    var fmt=function(n){return '$'+Math.round(n).toLocaleString('es-CL');};
    function recalc(){
      var raw=parseFloat(String(kwhEl.value||'').replace(/[^0-9.]/g,''));
      var consumo=isFinite(raw)&&raw>0?raw:0;
      var factor=cfg.zonas[zonaEl.value]||1;
      var restante=consumo, prev=0, energia=0;
      for(var i=0;i<cfg.tramos.length;i++){
        if(restante<=0)break;
        var t=cfg.tramos[i];
        var ancho=t.max===null?restante:(t.max-prev);
        var enTramo=Math.min(restante,ancho);
        energia+=enTramo*(t.precio*factor);
        restante-=enTramo;
        if(t.max!==null)prev=t.max;
      }
      var sub=cfg.cargoFijo+energia;
      var iva=sub*(cfg.ivaTasa/100);
      var total=sub+iva;
      var prom=consumo>0?energia/consumo:0;
      outTotal.textContent=fmt(total);
      outProm.textContent='Energía prom.: '+fmt(prom)+'/kWh · IVA '+cfg.ivaTasa+'% incluido';
      outDesg.textContent='Cargo fijo '+fmt(cfg.cargoFijo)+' + energía '+fmt(energia)+' + IVA '+fmt(iva);
    }
    kwhEl.addEventListener('input',recalc);
    zonaEl.addEventListener('change',recalc);
  })();`;

  const body = `<main aria-labelledby="w-title"><div class="card">
    <div class="header">
      <h1 id="w-title">Estimador Cuenta de Luz Chile (BT1)</h1>
      <span class="badge badge-accent">Residencial · IVA ${IVA.tasa}%</span>
    </div>
    <div class="controls controls-2">
      <div>
        <label for="l-kwh">Consumo mensual (kWh)</label>
        <input id="l-kwh" type="number" min="0" step="10" inputmode="numeric" value="${defaultKwh}"/>
      </div>
      <div>
        <label for="l-zona">Zona referencial</label>
        <select id="l-zona">
          <option value="central" selected>Zona Central</option>
          <option value="norte">Zona Norte</option>
          <option value="sur">Zona Sur</option>
        </select>
      </div>
    </div>
    <div class="metric" aria-live="polite">
      <p class="metric-label">Total mensual estimado (referencial)</p>
      <p id="l-total" class="metric-value">${escapeHtml(formatCLP(initial.total))}</p>
      <p id="l-prom" class="metric-sub">${escapeHtml(`Energía prom.: ${formatCLP(initial.tarifaPromedioKWH)}/kWh · IVA ${IVA.tasa}% incluido`)}</p>
      <p id="l-desg" class="metric-sub">${escapeHtml(`Cargo fijo ${formatCLP(initial.cargoFijo)} + energía ${formatCLP(initial.cargoEnergia)} + IVA ${formatCLP(initial.iva)}`)}</p>
    </div>
    <div class="footer">
      <span>Estimación BT1 según tramos CNE (varía por distribuidora).</span>
      <a href="https://calculadorachile.cl/calculadoras/calculadora-cuenta-luz" target="_blank" rel="noopener">Calculadora completa en CalculaChile</a>
    </div>
  </div></main>`;

  return renderEmbedShell({
    title: 'Estimador Cuenta de Luz Chile (kWh a CLP) — CalculaChile',
    body,
    inlineScript,
  });
}

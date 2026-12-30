# AGENTS.md — CalculaChile

> Referencia obligatoria. Contrato normativo; detalle en `docs/`. **AGENTS.md manda** sobre skills y docs auxiliares.

## Antes de cambiar nada

No edites ni crees ramas hasta completar esto:

1. Lee este archivo entero, `docs/contexto.md` y `docs/estructura.md`; según el cambio, también `docs/valores-y-datos.md`, `docs/seo-y-adsense.md`, `docs/estilo-y-ui.md` y `docs/limites.md`.
2. En el equipo del dueño, lee además su contexto privado: `orquesta/contexto/` en el disco D (`GUIA-COMUN.md` y la ficha `sitios/calculadorachile.cl.md`). Ahí están las cifras, los pendientes, las fechas y la lista de sus otros proyectos. **Este repositorio es público: no copies nada de eso aquí**, ni en código, commits o PR.
3. Mira el estado real: `git status`, `git log --oneline -10` y `gh pr list`. Un PR cuyo título dice «NO FUSIONAR antes de» se respeta.
4. Abre los archivos que vas a tocar y quién los usa. Si este texto y el código difieren, manda el código, y se corrige este texto.
5. Comprueba que puedes responder: qué cálculo o página cambia, de qué fuente oficial sale el dato, en qué archivo vive, qué otras páginas lo muestran y cómo se comprueba publicado.

Si no puedes responder algo, sigue leyendo. Luego cuenta en pocas líneas qué entendiste y qué harás.

**Qué manda:** lo que el dueño diga en el chat; después este archivo; después `docs/` y las skills.

## Cómo se trabaja y se publica

- Respuestas al dueño en español, claras y cortas. Lo técnico, el SEO y el contenido los decide quien trabaja y lo cuenta; se pregunta solo por lo irreversible, lo pagado y el titular de la portada.
- **Nada corre en el equipo del dueño:** ni npm, ni compilaciones, ni pruebas, ni servidores, ni `wrangler`. Los comandos de este archivo corren en GitHub Actions (`ci.yml`) y en Cloudflare, que compila cada rama y deja una versión de prueba.
- Rama `tipo/nombre-corto` desde `main` al día, un PR por tema, en español: qué cambia y qué no. Un solo escritor a la vez; para trabajo en paralelo, `git worktree`, nunca otro clon.
- Con los controles en verde y el diff releído, se fusiona (`squash`) y se borra la rama. **Fusionar publica.** Después se comprueba el dato en el sitio real.
- Los robots `update-values.yml` y `update-sii.yml` escriben valores directo en `main`: hacer `git pull` antes de empezar y no editar a mano lo que ellos mantienen.
- Los sitemaps están repartidos en rutas `src/app/sitemap-*.xml`: una página nueva tiene que quedar en el suyo.
- Nunca se lanza por API el disparador de `main` para compilar otra rama: la publica.

## Cómo se investiga y se escribe

- Cada cifra sale del organismo o de la ley, con enlace y fecha de lectura. No valen agregadores, noticias ni la memoria del modelo. Un proyecto de ley no se presenta como ley. Si no se encuentra, no se afirma ni se estima.
- Antes de tocar una página: qué búsquedas la muestran, si esas palabras están en ella, en qué puesto está y qué les falta a los tres primeros. No se cambian títulos que ya reciben clics sin un motivo medido.
- Lo que gana aquí es la fecha: páginas del mes, plazos y montos nuevos el día que el organismo los publica. No crear más páginas automáticas (códigos postales, conversores, horarios): casi no traen clics.
- Nunca sacar de Google una página con clics o apariciones. Texto natural de Chile, sin relleno y con la respuesta en la primera pantalla.

## Lo que el dueño ya pidió y corrigió

La memoria completa está en su contexto privado (`orquesta/contexto/` en el disco D; el índice la enlaza). Lo que toca a este sitio:

- **La variedad lo hizo crecer.** Estaba cargado a lo laboral; sumar consumo, autos, vivienda y utilidades de fin de semana subió los clics. Seguir por ahí, con dato oficial.
- Si reporta algo roto, se arregla en el momento. Un cambio fácil se hace rápido y en un solo envío. Un plan aprobado se hace entero, sin volver a preguntar.
- Antes de proponer algo, mirar en vivo si ya está hecho. Ningún robot cambia títulos ni fusiona por su cuenta: ya pasó y se deshizo.
- Notaría y similares: distinguir el máximo legal del precio que se cobra, y cubrir los trámites que la gente busca (vehículo, finiquito, compraventa).
- **Diseño que rechazó:** tarjetas redondeadas en serie, emojis en tarjetas, chips de «100 % gratis» o «sin registro», fotos de archivo que no parecen chilenas, espacio muerto y un pie interminable en el celular (hoy es corto y desplegable: conservarlo).
- Celular primero: sin desborde horizontal de 320 px a escritorio. Lo principal de la portada, en una vista.
- Logos nítidos en 1x, 2x y 3x; icono con esquinas transparentes. **Logos e imágenes se crean con un generador** (subagente en ChatGPT o Antigravity), nunca a mano en SVG: tres ideas, quien reparte elige, se afina y se prueba sobre la cabecera real. El encargo está en `orquesta/contexto/ENCARGO-IMAGENES.md`.
- Sin insignias ni enlaces recíprocos de directorios en el pie. Sin categorías vacías.
- La protección contra robots de Cloudflare se mantiene encendida en este sitio.

## Qué es

**CalculaChile** (`calculadorachile.cl`) es un sitio chileno de calculadoras laborales, tributarias, previsionales y financieras. Es un producto **YMYL**: un error en una fórmula, monto o fuente afecta decisiones económicas reales y daña confianza/SEO. Prioridad: **ship rápido, bajo costo y alta confiabilidad en cálculos chilenos**. AdSense y tráfico orgánico son críticos.

Catálogo: **91 calculadoras** (85 indexables, 6 `noIndex`) y **91 módulos** con test en `src/lib/calculations/`. Estado: [`docs/catalogo.md`](docs/catalogo.md). Árbol y patrón: [`docs/estructura.md`](docs/estructura.md).

## Stack y comandos

Verifica `package.json` antes de asumir versiones. Next.js 15 (App Router), React 19, TypeScript 5, Tailwind 3, Vitest 3 + jsdom; Geist Sans/Mono; AdSense + GA4; datos de BCentral/Mindicador con fallback local; Cloudflare Workers vía OpenNext (Workers Builds desde `main`). Dependencias nuevas: necesidad demostrada; Three.js/GSAP/Lenis: decisión explícita. Stack y comandos: [`docs/entorno.md`](docs/entorno.md).

Comandos: `npm run dev`, `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run test:run`, `npm run test:calculos` (la única que corre en CI: cálculos y valores vigentes), `npm run test:coverage`.

## Regla de oro YMYL

**Sin fuente oficial verificada, no se cambia una fórmula.** Fuentes típicas: Banco Central, SII, Dirección del Trabajo, Superintendencia de Pensiones, CMF, IPS/ChileAtiende, MINVU, BCN/Ley Chile. No hardcodees UF, UTM, IPC, dólar, euro, topes, tasas ni valores legales en componentes: usa `/api/values` y `src/lib/values/` (BCentral → Mindicador → fallback). Detalle: [`docs/valores-y-datos.md`](docs/valores-y-datos.md) y [`docs/seo-y-adsense.md`](docs/seo-y-adsense.md).

- No propongas ni agregues `LocalBusiness`. No elimines disclaimers YMYL, fuentes, autoría, breadcrumbs ni structured data sin reemplazo equivalente.
- No muevas, elimines ni escondas placements de AdSense sin decisión explícita; en desarrollo el placeholder `ca-pub-XXXXXXX` desactiva el script real y no se "arregla".
- El `slug` define la URL pública: no lo cambies sin plan SEO. Toda fórmula nueva o alterada requiere test relevante.

## Estilo y accesibilidad

Light-only: `darkMode: 'class'` en `tailwind.config.ts` evita que clases `dark:` residuales se activen; no reintroduzcas dark mode ni Inter/Syne/DM Sans/Playfair/JetBrains. UI mobile-first y accesible (semántica, labels, foco visible, contraste). Formato chileno siempre desde `src/lib/formatters.ts` (`$1.000.000`). Framer Motion solo para microinteracciones existentes; sin animaciones pesadas en calculadoras core. Detalle: [`docs/estilo-y-ui.md`](docs/estilo-y-ui.md).

**Ningún sitio está terminado en diseño**, tampoco este. Puede cambiar entero y se va a rehacer: único, nada genérico ni con aspecto de hecho por IA, impecable en cualquier pantalla, con buena letra y buenas animaciones. El dueño dice cuándo.

Todo cambio visual se guía por la referencia de diseño del contexto privado del dueño (`orquesta/contexto/DISENO-REFERENCIA.md` en el disco D): leerla antes de tocar el diseño. Se toma su nivel y su método, no su estilo.

Base: `frontend-base`. Piso comprobable antes de entregar: `~/.agents/studio/canonical/frontend-references/corpus/piso.md` (16 reglas; vale con cualquier dirección). Referencias por tema en `corpus/LEEME.md`; aquí sirven `interfaz-producto.md`, `accesibilidad-responsive.md`, `design-system.md`. Rutas del equipo del dueño. No relaja YMYL, AdSense ni light-only.

## Qué no tocar sin aprobación explícita

- Fórmulas, topes, tasas o constantes financieras sin fuente oficial verificada.
- Slugs, URLs públicas, canonicals, redirects, 410, robots o sitemaps: romper rutas indexadas rompe el tráfico orgánico.
- AdSense: script global, placeholders, componentes o ubicación de placements.
- Structured data SEO/YMYL: solo corregir propiedades inválidas según schema.org/Google, sin tipos nuevos ni quitar entidades.
- Dark mode, dependencias de animación/3D/smooth scroll no instaladas, formato de moneda chilena y secretos o credenciales. Detalle: [`docs/limites.md`](docs/limites.md).

## Comprobaciones

Ningún comando es obligatorio por defecto; solo por petición o riesgo no resoluble por lectura, y las fórmulas nuevas o alteradas conservan su prueba específica. Tabla por tipo de cambio: [`docs/verificacion.md`](docs/verificacion.md). `verifier` solo por riesgo alto y reporta sin editar; build y suite completa solo por petición o riesgo que un check menor no cubra. Si un check falla, quien implementa corrige la causa y repite solo ese check. Un PASS vigente no se repite mientras no cambien sus inputs.

## Criterio operativo

1. Lee este archivo, `docs/contexto.md` y `package.json` antes de tocar código o asumir stack.
2. Ubica el patrón existente y cambia lo mínimo robusto. Distingue dato **verificado**, **inferido** y **supuesto**.
3. Dinero, impuestos, laboral, previsión, SEO indexado, AdSense o secretos: cautela; confirma si hay dos caminos.
4. No inventes cifras, fuentes, reseñas ni valores financieros. Posts: `docs/plan-editorial.md` + research; fórmulas: `docs/research/dossier-ymyl.md` + matriz.
5. Tras el wiring de una calculadora, ejecuta `node scripts/audit-ymyl-matrix.mjs` para ese `id`; se espera 0 fantasmas salvo cosméticos documentados.

## Agentes y entorno

Inicia con `CalculaChile` como carpeta; sin clones locales; no uses `web-factory`, `pyme-template-intelligence` ni schema `LocalBusiness`. Root: arquitectura, integración y decisión final; máximo 2 hijos, profundidad uno, ownership disjunto y un writer por recurso mutable. Builders implementan y scouts evidencian; los writers trabajan en background con alcance explícito, los scopes compartidos van en secuencia y quien implementa relee su cambio. La verificación independiente es solo por riesgo alto o petición; guards YOLO desactivados. Proveedores/credenciales/routers/aliases: configuración personal, nunca del repo. Frontend: `frontend-base` en páginas públicas, editoriales, calculadoras y producto, con YMYL/SEO/AdSense/accesibilidad/DNA.

Skills: [`docs/agentes-y-skills.md`](docs/agentes-y-skills.md). Secretos y variables: [`docs/entorno.md`](docs/entorno.md); secretos reales solo en Cloudflare (Variables and Secrets / Build variables), nunca en el repo. El repo funciona sin BCentral (Mindicador/fallback). No commitees `.env`, credenciales, dumps ni tokens.

## Repositorio y estado

Remoto `github.com/falopass/calculadorachile`, rama `main`; push a `main` despliega por Workers Builds (Cloudflare + OpenNext, worker `calculadorachile`). Estado: [`docs/repositorio.md`](docs/repositorio.md).

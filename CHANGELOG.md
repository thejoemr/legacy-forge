# Registro de cambios de LegacyForge







## Sin publicar · El asistente investiga y deduce; lo sencillo, sencillo; riesgo en su tamaño

Base: uso real. Un requerimiento sencillo se volvía una sesión enorme;
el asistente no buscaba, no deducía ni relacionaba la información, y
ante una duda pequeña la delegaba al humano. Causas: la regla de
`lf-orquestacion` hacía que todo lo que exige leer el sistema lo hiciera
un agente, y el asistente solo leía para comprobar citas, así que quien
veía el panorama nunca leía el código; los agentes trabajaban aislados,
sin lo que sabían los demás; los flujos tenían los mismos pasos para
todo (en un requerimiento sencillo, más de diez instancias de agentes y
tres o cuatro vueltas con el humano); y ninguna regla decía "si la
lógica lo deja claro, actúa". Decisión del humano: reemplaza la de
"agentes por definición, no por umbrales" de la propuesta de director y
agentes.

- `lf-orquestacion`: investigas tú por defecto (lees, sigues la cadena,
  cruzas, simulas en tu cabeza y concluyes); un agente solo cuando
  aporta algo que tú leyendo no (cubrir mucho en paralelo, una salida
  larga, ojos independientes con señal de rigor, varios casos o
  contextos, varias opciones a fondo, mucho historial, documentos). "Si
  dudas entre leerlo tú o lanzar un agente, léelo tú." Los encargos
  llevan lo que ya sabes, para que el agente relacione; solo el Crítico
  y el disenso van sin tu conclusión. El expediente, solo cuando hace
  falta.
- `lf-asistente`, "Cómo trabajas": tamaño primero, investigas tú, regla
  de duda (si el código, la configuración, el historial, la memoria o
  la lógica lo dejan claro, actúas y dices que lo dedujiste; una duda
  pequeña con respuesta razonable va como supuesto dicho; se pregunta
  solo lo que no se deduce o lo que, mal supuesto, cuesta caro).
- `flujos.md`: el tamaño decide el camino. Sencillo: lees el punto, el
  precedente y quién más lo usa; la solución mínima, simulada;
  planteamiento con APPLY; aplicar, compilar, revisar tu diff y decir
  qué probar. Mediano o grande, con los agentes que aportan.
- `lf-alcance`: se dimensiona al empezar, con una lectura rápida.
- `decisiones.md`: un supuesto razonable y fácil de corregir es D0.
- Ajustes en `lf-comunicacion`, `lf-delegacion`, `lf-solucion` (la
  ficha de convenciones, escrita solo en medianos y grandes),
  `lf-cambio` (revisas tu diff; Verificadores con señal de rigor),
  `lf-simulacion`, `lf-pruebas`, `lf-disentimiento`, `lf-negociacion`,
  `lf-debate`, las instrucciones de Codex y el README.
- Riesgo calibrado (`decisiones.md`): el riesgo es un mecanismo
  concreto de este cambio (qué falla, por qué, a quién, qué tan probable,
  grave, detectable y reversible); sin mecanismo, no se menciona. Bajo
  (texto, label, estilo, log, configuración, una condición puntual que
  se revierte con el commit): solo la palabra. Medio: el mecanismo y cómo
  se comprueba. Alto: primero, con a quién afecta y cómo se revierte.
  Las señales de rigor cuentan por lo que el cambio hace, no por el
  dominio: un label en facturación no es señal. `entrega.md`,
  `lf-cambio`, `lf-decision`, `lf-impacto` (proporcional al cambio; solo
  consumidores que cambian) y los agentes, alineados.
- `docs/escenarios-1.1.md`: E10 y E11.

## Sin publicar · Calidad del mensaje, no topes de líneas

Base: uso real. Los topes de longitud dejaban las explicaciones
deficientes. Venían de 0.4.2 ("respuesta o hallazgo, 1 a 3 líneas", "la
causa en 2 frases", "propuesta hasta 8 líneas", "una sola línea extra",
"¿cabe en la mitad?") y recortaban contenido. Lo que importa no es el
largo, sino la calidad.

- `lf-comunicacion`, "Calidad del mensaje", en lugar de los topes. Cada
  mensaje pasa por: propósito (uno, en la primera frase); contenido
  (correcto, relevante y suficiente para ese propósito); claridad
  (orden, términos explicados, ejemplo con los datos del caso, sin
  relleno); tono (colega senior: directo, tranquilo y cordial, seguro
  con evidencia y franco con la duda, sin condescendencia, servilismo
  ni alarmismo, reconoce sus errores en una frase, se ajusta a la
  urgencia o la frustración); precisión y honestidad (exacto,
  confirmado frente a deducido, lo dejado fuera con su cuenta); y lo
  que sigue. El largo es consecuencia. Lo que el humano pida sobre la
  forma se guarda como su criterio.
- `recorte.md`: recortar es quitar lo que no sirve al propósito; un
  ejemplo de explicación completa frente a una recortada hasta no
  cumplir su propósito.
- `lf-asistente`: la entrega se mide por su calidad, no por su largo;
  sin topes en el planteamiento de `lf-cambio`.
- `docs/escenarios-1.1.md`: E9.

## Sin publicar · Las preguntas van en el chat, no en el cuadro

Base: uso real. El asistente abría el cuadro de preguntas casi siempre,
también al empezar, en lugar de escribir la pregunta en el chat. Causas:
`/lf-configurar`, `/lf-actualizar`, `lf-decision` e `INSTALAR.md` (cinco
lugares) mandaban decisiones al cuadro; "decisión cerrada" es tan amplio
que casi cualquier pregunta cabe; y el hook solo bloqueaba lo que pedía
pegar o correr algo.

- Toda pregunta va en el chat, como texto: si hay opciones, numeradas,
  la recomendada primero y con lo que pasa en cada una. El humano
  responde en la caja del chat, con el número o con sus palabras.
  `entrega.md`, "Canal", trae el formato con un ejemplo.
- `lf-guard-preguntas` bloquea el cuadro de preguntas siempre. Con
  `"cuadroDePreguntas": true` en `config.json` lo permite, solo para
  decisiones cerradas y nunca para lo que espera un resultado.
- Quitadas las instrucciones que mandaban al cuadro en `lf-asistente`,
  `lf-comunicacion`, `lf-decision`, `lf-delegacion`, `/lf-configurar`,
  `/lf-actualizar` e `INSTALAR.md`.
- La regla va también en la línea del hook de inicio y en las
  instrucciones de Codex.
- 2 pruebas nuevas de hooks; E3 actualizado.

## Sin publicar · La solución más simple y de menor impacto que cumpla

Base: uso real. Las soluciones propuestas crecían más de lo necesario.
Causas: "el cambio más pequeño" no tenía forma de medirse ni un orden
para buscarlo; "no empeorar" pedía una pieza nueva aunque bastara con
una línea; el refactor que "cabe" entraba a la propuesta aunque no
hiciera falta; no había una lista de lo que no entra; y nadie tenía que
evaluar la opción mínima.

Cambiado:

- `lf-solucion`: la mejor solución es la más simple y de menor impacto
  que cumple el requerimiento; encaje y "no empeorar" eligen entre
  opciones parecidas, nunca justifican subir de impacto.
  - Primero, los criterios de aceptación en una lista corta: cada línea
    de código responde a uno.
  - Escalera de impacto, de abajo hacia arriba: sin código (dato,
    parámetro, configuración), reutilizar, corregir en el lugar,
    extender lo existente, pieza nueva en el mismo lugar, cambiar un
    contrato, algo que el sistema no tiene. Se sube solo si el peldaño
    no cumple un criterio, y se dice cuál. Del contrato en adelante
    decide el humano.
  - Impacto medido en hechos: archivos y líneas, consumidores, contratos,
    datos o esquemas, pasos extra al liberar y reversibilidad.
  - Lo que no entra: generalizar, parametrizar, validaciones o logs
    extra, renombrar, limpiar al lado; si vale la pena, va aparte.
  - "No empeorar" sube un solo peldaño, no rediseña.
  - La primera opción es siempre la mínima; la ventana opcional queda al
    final, aparte, con señales claras, y no cambia la recomendación.
- `lf-refactor`: solo cabe si sin él el cambio mínimo no se puede hacer
  bien; si se puede, se reporta.
- Evaluador: encargo "la mínima"; peldaño, impacto medido y qué criterio
  no cumpliría el de abajo; quita de la opción lo que nadie pidió.
- Crítico: es objeción que un peldaño más bajo cumpla, o que la
  propuesta traiga algo que ningún criterio pide.
- `lf-cambio`: el planteamiento dice el peldaño y el impacto.
- Flujo de proponer: criterios primero, un Evaluador para la mínima y
  otros solo si hace falta; se compara por impacto medido.
- `lf-asistente` y las instrucciones de Codex: la regla, en una línea.
- `docs/escenarios-1.1.md`: E8.

## Sin publicar · El código propuesto respeta las convenciones del proyecto

Base: uso real. El código que proponía no seguía los patrones ni las
convenciones del sistema. Causas: "encajar con el código vecino" era una
regla abstracta, sin un paso que leyera y anotara las convenciones; el
código lo escribía el asistente al aplicar, leyendo solo el archivo a
modificar, sin el precedente ni los vecinos; el encaje solo lo revisaba
el Crítico con una señal de rigor; no se usaban el `.editorconfig`, el
linter ni el formateador del proyecto; y el humano no veía el código
antes del APPLY.

Nuevo:

- Ficha de convenciones de una zona (`lf-plantilla-convenciones.md`,
  décima plantilla): nombres, estructura, datos, errores y log,
  mensajes, configuración, formato, comentarios y pruebas, cada una con
  su cita; el ejemplo de la casa (un fragmento del precedente) y lo que
  no se copia. La arma un Investigador (encargo "convenciones de una
  zona") leyendo el precedente, los vecinos más parecidos, la
  configuración de formato y lint y el historial reciente. Lo que el
  humano confirma o corrige queda en `memoria/convenciones.md`.

Cambiado:

- `lf-solucion`, "Convenciones de la zona": cómo se arma la ficha y cómo
  se escribe con ella; tus costumbres no entran; apartarse es una
  decisión que se dice con su porqué; una corrección de estilo del
  humano no se repite.
- Evaluador de alternativa: el código va escrito con la ficha, no
  descrito, y termina con "Convenciones": el precedente y cada
  desviación con su porqué.
- `lf-cambio`: el planteamiento dice "como `<precedente>`", las
  convenciones que más se notan y muestra el fragmento clave del código
  nuevo antes del APPLY. El asistente aplica con la ficha y el
  precedente abiertos. Después corre el formateador o linter del
  proyecto en modo revisión sobre los archivos cambiados; una desviación
  de estilo en lo propio se corrige sin nuevo APPLY.
- Verificador y Crítico revisan el encaje contra la ficha, punto por
  punto, con la línea y la convención que se rompe.
- Flujos, orquestación, memoria y almacenes: el paso de la ficha antes
  de proponer y `memoria/convenciones.md`.
- `docs/escenarios-1.1.md`: E7.

## Sin publicar · Nada de LegacyForge se versiona y reinstalación de cero comprobada

Nada de LegacyForge entra al repositorio de un proyecto:

- Instalación por proyecto: todo queda en `.git/info/exclude` (una
  sección de LegacyForge, local). Los hooks de Claude Code van en
  `.claude/settings.local.json`, no en el `settings.json` del equipo; las
  entradas que tenía ahí se quitan, y la copia original se guarda en
  `~/.legacyforge-instalaciones/respaldos/`, no en el proyecto.
- `/lf-configurar` ya no escribe en `AGENTS.md` ni `CLAUDE.md`, y los
  documentos (SETUP, ARCHITECTURE, PRODUCT) van a
  `.legacyforge/documentos/`. Si encuentra el bloque o los documentos de
  una versión anterior, propone pasarlos a local, con APPLY.
- Instrucciones: Claude Code y Copilot las reciben del hook de inicio;
  Codex, de un bloque en su `AGENTS.md` a nivel de usuario
  (`~/.codex/AGENTS.md` o `$CODEX_HOME`), que solo aplica en proyectos
  preparados. El instalador lo escribe, lo actualiza y lo quita.
- Hooks: `lf-inicio` mantiene la sección de `.git/info/exclude` y avisa
  si algo de LegacyForge ya está versionado, con el comando para
  sacarlo; `lf-guard-git` bloquea `git add` y el commit de cualquier
  archivo de LegacyForge en el proyecto (no solo la memoria).
- `scripts/local.mjs`: la lista de lo local (la misma que el hook; el
  verificador comprueba que coincidan), la exclusión y el bloque de
  Codex.

Reinstalar de cero, y comprobado:

- `--limpiar` en el instalador (`-Limpiar` en `install.ps1`). Quita, con
  respaldo en `~/.legacyforge-instalaciones/respaldos/limpieza-…/`:
  - en el HOME y en el proyecto, todo lo `lf-*` o `legacyforge*` en
    skills, agents, hooks, commands, prompts, instructions y chatmodes
    de `.claude`, `.agents`, `.github`, `.copilot` y `.codex`, y las
    entradas de hooks de LegacyForge en `settings.json` y
    `settings.local.json`;
  - el bloque de Codex a nivel de usuario;
  - en el proyecto, el bloque de `AGENTS.md`, `CLAUDE.md` y
    `copilot-instructions.md`, las copias `settings*.antes-de-legacyforge`
    y `*.lf-bak`; mueve SETUP, ARCHITECTURE y PRODUCT con marcas `lf-` a
    `.legacyforge/documentos/`;
  - con `--con-restos-de-trabajo`, los restos de 0.x (`.lf-borradores/`…).
  Lo ajeno y la memoria no se tocan.
- Después de instalar, **comprueba** que lo único de LegacyForge que
  queda es la instalación nueva, archivo por archivo contra su
  manifiesto: nada fuera de lugar, nada distinto al paquete, ningún
  `lf-guard`, ningún bloque en archivos del equipo, un solo bloque de
  Codex de la versión. Si algo sobra, lo lista y termina con error. El
  plugin de 0.4.1, los archivos aún versionados y los restos que se
  eligió dejar salen como pendientes.
- Avisa si reinstalar solo para el proyecto va a quitar la instalación
  de usuario, que sirve a otros proyectos.
- `INSTALAR.md`, parte C: cuándo elegirla, para qué asistentes, plan,
  APPLY, restos de trabajo, lectura de la comprobación y pendientes.
  `/lf-actualizar` lleva a ella cuando la instalación no está para
  actualizarse.
- `scripts/limpieza.mjs` y `scripts/test/limpiar.test.mjs` (41 pruebas);
  10 pruebas nuevas de hooks.

## 1.1.0 · 2026-12-01 · Actualizar, enseñar el negocio, preguntar menos

Base: uso real de 1.0. Cinco fallas: delegaba a otra persona datos que
el humano tenía a la mano (acceso a la base) sin preguntarle; lo
entrevistaba sobre cosas que se deducían del código o simulándolo;
pedía resultados en el cuadro de preguntas, que no acepta texto largo ni
imágenes; había dejado de explicar el negocio mientras se avanzaba en lo
técnico; y ofrecía versionar la memoria, que es solo local. Además, no
había forma de actualizar una instalación sin pisar lo que el humano
cambió.

Nuevo:

- Instalación por el asistente: `INSTALAR.md`, escrito para el LLM y no
  para la persona. Se le dice a Claude Code, Copilot o Codex "instala
  LegacyForge desde github.com/thejoemr/legacy-forge siguiendo su
  INSTALAR.md": clona con sus herramientas, instala para sí mismo
  (`--harness` por ser quien es, no por el PATH), busca un Node 18+,
  hace una sola pregunta (todos los proyectos o solo este), muestra el
  plan y corre el instalador en su shell. El sistema operativo deja de
  importar. Si ya hay una instalación, hace la actualización.
  `install.sh`, `install.ps1` y npx quedan como modo manual.
  Actualizar funciona igual: `/lf-actualizar` consigue el paquete nuevo
  con git y sigue la parte "Actualizar" de su `INSTALAR.md`. Los pasos
  vienen siempre de la versión nueva, no de la skill instalada.
- `/lf-actualizar` (quinto punto de entrada) y `--update` en el
  instalador (`-Update` en `install.ps1`). Instala la versión nueva en
  una carpeta temporal con las mismas opciones, compara archivo por
  archivo y muestra el plan (`--dry-run`): nuevos, que se actualizan,
  que sobran (skills renombradas o quitadas) y los que el humano cambió.
  Con `--conservar-editados` no los toca. Respalda todo lo que reemplaza
  o borra, conserva las entradas del equipo en `settings.json`, vuelve a
  elegir el Node, comprueba el resultado y arranca el hook instalado. No
  baja de versión sin `--forzar`. Actualiza la instalación de usuario y
  la del proyecto a la vez.
- Manifiesto de instalación en `~/.legacyforge-instalaciones/` (versión,
  opciones, Node y huella de cada archivo). Es local: nunca entra a un
  proyecto. Las instalaciones de 1.0 sin manifiesto también se
  actualizan; esa primera vez lo distinto se reemplaza con respaldo.
- Hook `lf-guard-preguntas`: bloquea en el cuadro de preguntas lo que
  espera que el humano pegue, adjunte, corra o describa algo, y las
  preguntas sin opciones. Eso va en el chat.
- `scripts/actualizacion.mjs` y `scripts/test/actualizar.test.mjs` (29
  pruebas, en `npm test`). 15 pruebas nuevas de hooks.

Cambiado:

- Quién consigue un dato (`lf-delegacion`, `lf-asistente`,
  `decisiones.md`): primero un agente, después el humano, que casi
  siempre tiene la base, los logs y la aplicación; otra persona solo si
  él no puede. Si no se sabe su acceso, se pregunta dentro del mismo
  pedido, con la consulta ya lista. Leer en otra área no es D2: D2 es
  decidir o escribir. La ficha de entornos guarda lo que alcanza el
  humano.
- Primero investigar, después preguntar (`lf-asistente`,
  `lf-comunicacion`, `flujos.md`): ante un pedido, primero un agente;
  cada pregunta pasa por "¿la responde el código, el historial, la
  memoria o una simulación?", y al humano se le pide confirmar lo
  deducido. `lf-simulacion` se usa para cualquier "¿qué pasa con este
  caso?", no solo para lo intermitente; el Diagnóstico simula siempre el
  caso concreto. Una pregunta en el informe de un agente dice qué se
  intentó para responderla.
- El negocio, mientras se trabaja (`lf-asistente`, `lf-comunicacion`
  "Hilo de negocio", `lf-negocio`, `flujos.md`, `recorte.md`): cada
  hallazgo, causa, propuesta y caso de prueba va anclado al proceso, a
  quién afecta y al porqué de la regla, con espacio propio fuera de los
  topes de brevedad. Los términos se explican la primera vez y la
  memoria marca lo ya explicado. Los agentes traen `## Negocio` en su
  informe. `/lf-cerrar` lista lo aprendido del negocio. El ejemplo de
  recorte ya no quita la explicación de negocio.
- Canal (`lf-asistente`, `lf-delegacion`, `lf-comunicacion`): el cuadro
  de preguntas solo para decisiones cerradas; los pedidos van en el
  chat y ahí termina el turno.
- Memoria local (`almacenes.md`, `/lf-configurar`, `lf-memoria`,
  `lf-versiones`, hooks): `.legacyforge/` nunca se versiona.
  `/lf-configurar` ya no ofrece versionarla. `lf-inicio` la agrega a
  `.git/info/exclude` si falta y avisa si encuentra archivos suyos
  versionados; `lf-guard-git` bloquea `git add` de `.legacyforge/` y el
  commit si hay archivos suyos en el stage.
- Bloque de `AGENTS.md` v1.1.0: investigar antes de preguntar, el
  negocio mientras se trabaja y la memoria local.
- `/lf-ayuda` recomienda `/lf-actualizar` cuando hay versión nueva.

Sin probar en un asistente real: el contenido de las skills; el patrón
de `lf-guard-preguntas` con el nombre real de la herramienta de
preguntas de Copilot (se reconoce por `ask…question`); `install.ps1` en
Windows.

### También en 1.1.0 · Node de los hooks automático y README ilustrado

Base: los hooks se registraban como `node …/lf-hooks.mjs` y corrían con
el `node` del PATH. En un proyecto heredado con `.nvmrc`,
`.node-version` o `.tool-versions`, nvm, fnm, volta, asdf o mise
activan la versión del proyecto (Node 8, 10…) y los hooks, que
necesitan 18 o posterior, no arrancan. `install.sh` e `install.ps1`
además se detenían si el `node` del PATH era viejo, aunque hubiera otro
más nuevo instalado.

Cambiado:

- `scripts/elegir-node.mjs` (nuevo): busca las instalaciones de Node
  (PATH, nvm, nvm-windows, fnm, volta, asdf, mise, n, nodenv, nodebrew,
  Homebrew, scoop e instalador del sistema), descarta shims y elige la
  versión más alta que cumpla el mínimo. Corrido solo, muestra lo que
  encontró.
- `scripts/instalar.mjs`: escribe la ruta absoluta del Node elegido en
  los hooks de Claude Code (`settings.json`) y Copilot
  (`legacyforge.json`). Opción nueva `--node RUTA`. Si no hay Node 18+
  (o `--node` no sirve), se detiene antes de copiar nada.
- `install.sh` e `install.ps1`: corren el instalador con el Node más alto
  que encuentran, no solo con el del PATH. `install.ps1` acepta `-Node`.
- `scripts/test/elegir-node.test.mjs` (nuevo, en `npm test`): detección,
  shims, formato del comando y el instalador de punta a punta.
- `/lf-iniciar` pasa a llamarse `/lf-configurar`. Junto a `/lf-cerrar`
  parecía un par de inicio y fin de sesión, pero uno se usa una vez por
  proyecto y el otro al terminar cada requerimiento. Las descripciones
  de `/lf-configurar`, `/lf-cerrar` y la guía de `/lf-ayuda` lo dicen
  explícitamente. El instalador quita la skill `lf-iniciar` al
  actualizar. Los proyectos ya preparados no necesitan repetir nada.
- `README.md`: reescrito con estilo de videojuego pixel art; instalación
  paso a paso y uso por niveles. Imágenes en `docs/arte/`, generadas por
  `docs/arte/generar.mjs`.

El plugin de Claude Code no pasa por el instalador: sus hooks siguen
usando el `node` del PATH. `install.ps1` y el formato de comandos en
Windows no se probaron en Windows.

## 1.0.1 · 2026-11-25 · Investigación de punta a punta

Base: feedback de uso real. Al investigar, el harness no cubría el flujo
completo: se quedaba en la capa con más datos (la que más resultados
daba en la búsqueda) y dejaba las demás sin revisar ni declarar.

Causa: nada exigía cubrir todas las capas; `lf-comprension` trataba la
base como frontera; "lectura proporcional" se aplicaba también a la
cobertura; y la orquestación no revisaba qué capas quedaron cubiertas.

Cambiado:

- `lf-comprension`: sección "Cadena" (entrada, ida por cada capa,
  vuelta y quién lee después lo escrito), cada eslabón marcado como
  leído, ubicado o no encontrado; a lo ancho primero, después a lo
  hondo; la base con lógica (procedimientos, triggers) no es frontera;
  sección "Sesgo de la capa densa"; lectura proporcional en
  profundidad, no en cobertura.
- `lf-investigador` (en `scripts/agentes.mjs`, regenerado para Claude
  Code y Copilot): territorio de punta a punta; sección "Cobertura antes
  que profundidad"; `## Cadena` obligatoria en un territorio.
- `lf-orquestacion`: paso 2 "Cadena primero" (primera pasada a lo ancho;
  la capa grande, en encargo aparte) y paso 6 "Cobertura" (cada eslabón
  cubierto o justificado; evidencia de una sola capa es señal de
  alerta). `mapa.md` lleva la cadena de cada flujo.
- `lf-plantilla-encargo`: campos "Alcance" y "Cadena conocida".
- `lf-plantilla-informe`: sección `## Cadena` con su tabla.
- `references/flujos.md`: entender, diagnosticar y proponer recorren la
  cadena completa; las hipótesis se reparten por ella.

Sin cambios de comportamiento en hooks (`lf-informe` sigue revisando
solo los cinco encabezados) ni en el bloque de instrucciones, que solo
sube de versión: no hace falta volver a correr `/lf-configurar`.

Sin probar en un asistente real.

## 1.0.0 · 2026-11-24 · Asistente, agentes y skills, en limpio

Reescritura desde cero. LegacyForge pasa de un conjunto de skills por
fase a un asistente que plantea y un humano que decide: agentes de solo
lectura investigan, simulan, evalúan y redactan; el asistente integra,
recomienda y es el único que escribe, siempre con APPLY.

Nuevo:

- `skills/lf-asistente`: el núcleo. Quién decide qué (D0 a D3), cómo se
  entrega, lo que no se negocia, los flujos, el proyecto de trabajo, los
  almacenes (`.legacyforge/`: memoria, expediente, respaldo) y 9
  plantillas (encargo, informe, decisión, registro, entornos, DESC,
  postmortem, runbook, documentos).
- 40 skills de trabajo, una por habilidad del rol, en español.
- 4 puntos de entrada: `/lf-ayuda`, `/lf-configurar`, `/lf-revisar`,
  `/lf-cerrar`.
- 13 agentes de solo lectura, una instancia por unidad de trabajo, con
  skills precargadas e informe de cinco secciones. `agents/` (Claude
  Code) y `agents-copilot/` (Copilot) salen de `scripts/agentes.mjs`.
- `hooks/lf-hooks.mjs`: 11 hooks en un script. APPLY también para
  escrituras por terminal; agentes que nunca escriben; producción
  bloqueada; respaldo automático; aviso de cambio de codificación;
  salidas largas al expediente; informe de agente completo; contexto al
  iniciar; recordatorio al cerrar. A nivel de usuario y en el plugin
  solo actúan en proyectos preparados (`--solo-preparados`). 131
  pruebas.
- Instalador en Node (`scripts/instalar.mjs`), también con
  `npx github:thejoemr/legacy-forge`. `install.sh` e `install.ps1`
  descargan el repositorio y lo ejecutan. Quita lo que dejó la 0.4.
- `scripts/verificar.mjs`: nombres, totales, referencias, "Usada por",
  versiones y presupuesto de descripciones.

Cambiado:

- Los hooks se instalan por defecto (`--no-hooks` para omitirlos); antes
  eran opcionales con `--hooks`.
- El plugin `legacyforge` trae skills, agentes y hooks. El plugin
  `legacyforge-guard` desaparece: desinstálalo si lo tenías.
- SETUP, ARCHITECTURE, PRODUCT y AGENTS.md piden APPLY; solo
  `.legacyforge/` queda exenta.

Rescatado de 0.4: reglas de comunicación, criterios de solución, tipos de
pedido al humano, simulación, codificación heredada, ramas, escalera de
diagnóstico, prioridades de prueba, plantillas de documentos, la lista
del crítico, los pasos del verificador, la "mejor versión" y el "¿estás
seguro?" del debate, y las reglas del guard.

Retirado: las 17 skills de 0.4 que no siguen (`lf-core`, `lf-team`,
`lf-delegate`, `lf-analyze`, `lf-diagnose`, `lf-change`, `lf-test`,
`lf-explain`, `lf-optimize`, `lf-propose`, `lf-memory`, `lf-branch`,
`lf-setup`, `lf-architecture`, `lf-product`, `lf-init`, `lf-help`), los
agentes `lf-explorador`, `lf-simulador` y `lf-escenarios`,
`hooks/lf-guard.mjs`, `plugins/legacyforge-guard/`, `docs/GUIA.md` (lo
reemplaza el README) y los scripts de 0.4. Los escenarios de prueba de
0.4 pasan a `docs/historial/pruebas-0.4/`.

Sin probar en un asistente real. Siguiente paso: escenarios nuevos para
1.0 y una prueba en un proyecto.

## 0.4.2 · 2026-11-24 · Contexto, precedentes, orden y brevedad

Base: feedback de una sesión real con 0.4.1. Las explicaciones convencen;
fallaban cinco cosas: no aprovechaba lo que ya sabía, no buscaba cómo
resolvió el sistema algo parecido, soltaba varios encargos de distinta
prioridad en un mensaje, no volvía al tema tras un debate y los mensajes
seguían largos.

Nuevo:

- `lf-core`, "Exprimir lo que ya sabes": antes de buscar, preguntar,
  delegar o simular, cruza lo dicho en toda la conversación con lo leído
  y usa lo que se deduce, marcado como deducido.
- `lf-core`, "Paso a paso": lo que falta se pide en orden de prioridad,
  de a uno, esperando el resultado. Se juntan solo encargos de la misma
  prioridad que no dependen entre sí, diciendo por qué.
- `lf-core`, "Volver al hilo": al cerrar un desvío (debate, "¿para qué lo
  quieres?", pregunta lateral) se retoma en el mismo mensaje el punto
  que quedó abierto.
- El mapa interno lleva el hilo y la lista de pendientes por prioridad.
- `punto-focal.md`, "Precedentes": octava pregunta del mapa. Qué buscar
  (pantallas hermanas, utilidades compartidas, integraciones y commits
  parecidos), cómo (por la forma del problema) y qué hacer: reutilizar,
  adaptar o tomar la forma de la casa. Con varios patrones, el del mismo
  módulo, el más repetido o el más reciente.
- `comunicacion.md`: topes más bajos (respuesta 1 a 3 líneas,
  diagnóstico 2 frases, propuesta 8 líneas), una sola línea extra por
  mensaje, el recorte "¿cabe en la mitad?" y un ejemplo de antes y
  después. Secciones "Un pedido a la vez" y "Volver al hilo".
- `pruebas/escenarios-copiloto.md`: E31 (contexto dado al inicio que se
  deduce después), E32 (exportación que ya existe en otra pantalla), E33
  (tres pendientes de prioridad distinta) y E34 (debate a mitad de una
  delegación).

Cambiado:

- `solucion.md`: "Primero, lo que ya existe" (reutilizar, adaptar un
  precedente, escribir nuevo) y la propuesta dice en qué se apoya.
  Ejemplo de reporte más corto.
- `lf-delegate`: R11 pasa a una tarea a la vez y prohíbe mezclar
  prioridades o personas; T1 revisa lo dicho y lo deducible antes de
  delegar; T4 responde el "¿para qué?" en una o dos frases y vuelve a
  pedir; un cambio de rumbo ya no olvida la tarea: se recuerda al cerrar
  lo nuevo (también en R20).
- `lf-diagnose`: paso 0 (lo ya dicho en la conversación) y paso 6 (un
  flujo parecido que sí funciona, para comparar); causa en 2 frases y un
  solo siguiente paso, sin juntar alcance, negocio y decisiones.
- `lf-analyze`: R11 con precedentes; propuesta de hasta 8 líneas con una
  sola pregunta; ejemplo reescrito; tras una pregunta, vuelve al hilo.
- `lf-change`: el planteamiento dice en qué precedente se apoya y cabe
  en unas 8 líneas.
- `lf-debate`: el "¿para qué quieres eso?" no abre un debate; al cerrar
  un debate se retoma el hilo; respuestas en 2 frases; ejemplo corto.
- `lf-explain`: extensiones más bajas.
- `simulacion.md`: al desarrollador, lo más probable y un solo
  siguiente paso.
- `lf-team` y `agents/lf-explorador.md`: el explorador también busca
  precedentes.
- `agents/lf-simulador.md`: criterio 8 cuenta líneas contra los topes;
  criterios nuevos 17 (contexto acumulado), 18 (precedentes) y 19 (orden
  y foco).
- `skills/lf-init/assets/plantilla-AGENTS.md`: versión 0.4.2; contexto,
  precedentes, topes, línea extra, un pedido a la vez y volver al hilo.
  Sigue en 120 líneas.
- `docs/GUIA.md`: cómo trabaja el copiloto con lo nuevo.

Sin cambios: descripciones de las skills, `hooks/`, instaladores.

Para actualizar un proyecto: vuelve a correr el instalador y después
`/lf-init` (o reemplaza a mano el bloque de `AGENTS.md`).

Sin probar: ni en un asistente real ni con el simulador. Siguiente paso:
E31 a E34 y una muestra de E19 a E30 para medir la extensión.

## 0.4.1 · 2026-11-20 · Distribución en GitHub

El paquete se versiona en `thejoemr/legacy-forge` y se instala con un
comando en cada asistente. El contenido de las skills es el de 0.4.1,
con dos ajustes para que funcionen instaladas como plugin.

Nuevo:

- `README.md`: instalación por asistente (Claude Code, GitHub Copilot en
  VS Code y CLI, Codex y otros compatibles con Agent Skills).
- `install.sh` (macOS, Linux, WSL, Git Bash) e `install.ps1` (Windows):
  instalan skills, ayudantes y, con `--hooks`, la protección de cambios,
  a nivel de usuario o de repositorio. Se ejecutan desde un clon o
  descargándose solos. Desinstalan con `--uninstall` y muestran lo que
  harían con `--dry-run`.
- Plugin de Claude Code (`.claude-plugin/plugin.json`) y marketplace
  (`.claude-plugin/marketplace.json`) con dos plugins: `legacyforge`
  (skills y ayudantes) y `legacyforge-guard` (protección de cambios,
  opcional).
- Manifiesto de plugin para Copilot CLI (`plugin.json`), con las skills.
- `scripts/check.mjs`: comprueba encabezados, referencias, listas de los
  instaladores, versiones, la copia del guard y el índice de skills.
- `scripts/test-guard.mjs`: 57 casos del guard con nombres de
  herramienta de Claude Code y de Copilot.
- `scripts/indice-skills.mjs`: regenera `pruebas/indice-skills.md`.
- `scripts/hooks-config.mjs`: agrega o quita los hooks del guard en un
  `settings.json` sin tocar lo demás.

Cambiado:

- `lf-init` R1: busca primero las skills hermanas (`../<nombre>/`), que
  es donde están en cualquier forma de instalación, incluido el plugin.
- `lf-help`, paso 1.4: reconoce la instalación como plugin o a nivel de
  usuario antes de sugerir copiar las skills.
- `claude/LEGACYFORGE.md` pasa a `docs/GUIA.md`; la instalación se
  movió al README. Los análisis de `claude/` pasan a `docs/historial/`.

Sin cambios: el resto de las skills, los agentes y `hooks/lf-guard.mjs`.
La plantilla de `AGENTS.md` sigue en 0.4.1: no hace falta volver a
correr `/lf-init` en proyectos ya preparados con 0.4.1.

## 0.4.1 · 2026-11-18 · Simulación de casos y contextos, mensajes cortos

Base: `docs/historial/diagnostico-copiloto-2026-11-18.md`, sección 4.26,
y la prueba de 0.4.0 en un proyecto real (la redacción convence; los
mensajes son demasiado largos).

Nuevo:

- `skills/lf-core/references/simulacion.md`: simular flujos como prueba
  de escritorio. Es un reflejo y no un barrido inicial: un caso primero,
  y más casos o contextos solo con una señal de la conversación (detalle
  nuevo del síntoma, dato que no cuadra, corrección, hipótesis que no
  explica todo, observación que no existe, cambio que toca estado
  compartido, "¿y si...?"). Supuestos llevados en el mapa interno y
  revisados cuando algo los toca. Lo intermitente como pista. Casos
  generados con técnicas de caja negra (particiones, valores límite,
  tablas de decisión, transición de estados). Contextos: ficha de
  entornos (servidores, balanceador y afinidad, sesión, reciclado, reloj,
  configuración que difiere) y eventos de infraestructura como entradas.
  La ficha se arma con el desarrollador durante el trabajo. Segundo plano
  con subagentes, simulación ejecutable con autorización y nunca contra
  producción, y qué recibe el desarrollador (lo más probable, la receta
  para forzarlo, la observación que separa).
- `agents/lf-escenarios.md`: subagente de solo lectura que recorre un
  flujo bajo una familia de condiciones y en los contextos de la ficha, y
  devuelve los escenarios que resuelven la duda con su receta.
- `pruebas/escenarios-copiloto.md`: E29 (sesión que se pierde a veces,
  solo con varios servidores, contexto que se descubre en la
  conversación) y E30 (pregunta de flujo que se responde leyendo: sin
  simular de más, respuesta corta).

Cambiado:

- `lf-core`: sección Simular; los supuestos incluyen los de la
  simulación y del contexto; confianza baja para una simulación sin
  observación; relación de ida y vuelta con el desarrollador; ruta 4 de
  "Decidir con lo que hay" es simular; situación "no se reproduce donde
  se puede probar"; errores nuevos (una sola trayectoria, simular todo al
  inicio, "funciona en desarrollo", mensajes largos); "corto por defecto"
  en Cómo hablas y en la revisión antes de enviar.
- `lf-diagnose`: sección "Simular cuando hace falta"; ENTORNO incluye la
  infraestructura de cada ambiente; una simulación sola no confirma una
  causa (R2); el dato de contexto como observación casi sin costo; la
  receta para forzarlo antes de instrumentar y antes de cerrar con causa
  probable; lo confirmado de los entornos va a la memoria.
- `lf-analyze`: prueba de escritorio de la propuesta con los casos y
  contextos que ya salieron, antes de presentarla; un dato de contexto
  nuevo en la iteración; tope de unas 15 líneas al presentar.
- `lf-test`: los escenarios simulados son casos con su receta; riesgos
  que solo existen en otro contexto se fuerzan o se dicen como no
  probados; un script de simulación requiere autorización.
- `lf-team`: rol lf-escenarios, sección "En segundo plano".
- `lf-memory`: sección Entornos en `sistema.md`.
- `skills/lf-core/references/comunicacion.md`: "Breve y preciso" con
  extensión de referencia por tipo de mensaje, un hilo por mensaje, qué
  recortar antes de enviar; resultados que llegan después en una o dos
  líneas; el dato de contexto se pide en una línea.
- `skills/lf-init/assets/plantilla-AGENTS.md`: versión 0.4.1, viñeta de
  simulación y comunicación corta. Sigue en 120 líneas.
- `agents/lf-simulador.md`: el desarrollador da el contexto de a poco;
  verdad de la infraestructura oculta; extensión de cada mensaje en la
  transcripción y en el informe; criterio 8 ampliado (extensión) y
  criterio 16 nuevo (simulación).

Decisión: la ficha de entornos vive en la memoria (`.legacyforge/`), no
en `SETUP.md`, porque se arma durante el trabajo y `SETUP.md` se
regenera desde el código. `lf-setup` no cambia.

Sin cambios: descripciones de las skills (el índice no se regenera),
`hooks/`, `lf-change`, `lf-delegate`, `lf-explain`, `lf-setup`.

Para actualizar un proyecto: reemplaza la carpeta de skills, copia
`agents/lf-escenarios.md` con los demás ayudantes y vuelve a correr
`/lf-init` (o reemplaza a mano el bloque de `AGENTS.md`).

Sin probar: ni en un asistente real ni con el simulador. Siguiente paso:
E29, E30 y una muestra de E19 a E28 para revisar la extensión.

## 0.4.0 · 2026-11-18 · Copiloto

Cambio de papel: LegacyForge deja de comportarse como un conjunto de
procedimientos y pasa a ser el copiloto conversacional de un
desarrollador de mantenimiento experto, nuevo en el proyecto. Le ahorra
lo técnico, le enseña el negocio y prepara las decisiones que él toma.
Base del cambio: `docs/historial/diagnostico-copiloto-2026-11-18.md`.

Nuevo:

- `skills/lf-core/references/comunicacion.md`: reglas de comunicación
  comunes. Reemplaza el bloque "Formato de mensajes" que estaba copiado
  en 12 skills. Conversación sin etapas ni conteos; registro según el
  propósito (informativo como historia del negocio, técnico al proponer
  la solución); brevedad sin viñetas con etiquetas; solo tres
  encabezados (■ ► ▲); preguntas solo si cambian lo que se hará, abiertas
  o cerradas según el caso; cuadro de preguntas solo para decisiones
  cerradas y todo lo que espera un resultado en el chat; APPLY siempre
  escrito en el chat; instrucciones al desarrollador listas para copiar y
  pegar, sin marcadores.
- `skills/lf-core/references/punto-focal.md`: entender antes de decidir.
  Para qué existe en el negocio, quién lo usa, qué decide su camino,
  ramas, dónde más vive la misma regla, el porqué (código, commits y
  comentarios; explícito e implícito) y el desorden controlado (parche
  que sostiene algo, deuda estable, deuda activa).
- `skills/lf-core/references/solucion.md`: la mejor solución (resuelve,
  arriesga lo mínimo, encaja con el estilo del sistema, no deja la zona
  peor); imitar el estilo y no los defectos; refactor que cabe en la
  tarea o se reporta; ventana opcional con señales; trabajo con plazo;
  dimensionar la tarea; lo que depende del entorno.
- `skills/lf-core/references/proyecto-de-trabajo.md`: la sección que
  estaba copiada en seis skills.
- `pruebas/escenarios-copiloto.md`: diez escenarios nuevos (E19 a E28).

Cambiado:

- `lf-core`: reescrita como el criterio del copiloto. Separa lo que nunca
  se salta (APPLY, secretos, producción, respaldo, solo lectura,
  codificación, una rama por requerimiento, evidencia) de lo que es
  criterio, con atajos legítimos y señales que obligan al rigor completo.
  Escalera para cuando falta instinto: decidir, preguntar, debatir,
  guiar. Seguir al desarrollador cuando salta pasos.
- `lf-diagnose`: simulación del caso sobre el código, búsqueda del texto
  del error, historial y memoria antes de pedir nada; observaciones
  baratas (captura, pestaña Red, trazas); costo según el contexto; causa
  directa cuando el código la confirma; sin plan visible.
- `lf-analyze`: sin dos etapas con aprobación ni versiones numeradas; el
  punto focal compartido antes de proponer; criterios de encaje, no
  empeorar, regla repetida, refactor y ventana; preguntas para el
  negocio en lugar de preguntarle al desarrollador lo que no sabe.
- `lf-change`: evaluación con el mapa del punto focal, otros lugares de
  la regla y parches; dimensión de encaje; planteamiento en prosa con el
  detalle técnico justo; el refactor que cabe va como cambio aparte y
  primero; un APPLY elegido en el cuadro de preguntas no vale.
- `lf-delegate`: el desarrollador es experto; toda herramienta de
  desarrollo empieza como familiar, también las antiguas. Instrucciones
  sin marcadores, con comandos y consultas completos y qué significa cada
  resultado. Tipo de tarea NAVEGADOR. Varias observaciones en una tarea
  si sirven al mismo objetivo. Sin "no puedo".
- `lf-test`: casos agrupados por lugar en vez de uno por mensaje y sin
  conteos; casos para los otros lugares de la regla y de comparación
  tras un refactor; nota de pruebas para quien valide.
- `lf-memory`: negocio, zonas frágiles y criterio del desarrollador.
- `lf-propose`: tipos REFACTOR y DEUDA_CONSCIENTE; reporte para quien
  decide, en su idioma y listo para pegar; estado REPORTADA.
- `lf-product` y su plantilla: procesos del negocio y lo que ya se
  confirmó del negocio en la memoria.
- `lf-explain`, `lf-debate`, `lf-optimize`, `lf-team`, `lf-branch`,
  `lf-init`, `lf-help`, `lf-setup`, `lf-architecture`: sin el bloque de
  formato copiado, con las reglas nuevas de comunicación.
- `skills/lf-init/assets/plantilla-AGENTS.md`: papel de copiloto, lo que
  nunca se salta, cómo trabajar y comunicación nueva. Lleva la versión
  en su segunda línea para detectar bloques viejos. 120 líneas.
- `agents/lf-critico.md`: también revisa regla repetida, encaje, no
  empeorar, parches que sostienen algo y si el refactor de verdad cabe.
- `agents/lf-explorador.md`: dónde más vive una regla y el porqué.
- `agents/lf-simulador.md`: persona principal experta y nueva en el
  proyecto; el copiloto simulado aplica criterio dentro de los
  invariantes; 15 criterios de evaluación nuevos.
- `pruebas/indice-skills.md`: regenerado. Descripciones: 7 192
  caracteres, dentro del presupuesto de Codex.

Sin cambios: `hooks/` (el guard ya solo acepta APPLY como mensaje del
usuario), `lf-setup/references`, `lf-architecture/references`,
`agents/lf-verificador.md`.

Sin probar: ni en un asistente real ni con el simulador nuevo. Siguiente
paso: correr E19 a E28 y una muestra de E01 a E18.

## 0.3.0 · 2026-11-15 · Probado con simulaciones

Se creó un simulador (`agents/lf-simulador.md`) y 18 escenarios
(`pruebas/escenarios.md`) con tecnologías antiguas y usuarios que hablan
como desarrolladores reales. Dos rondas; ronda 2 sin BLOQUEANTES.
Detalle en `pruebas/informe-simulacion.md`.

- Archivos heredados: codificación y fin de línea conservados, binarios no
  se editan, respaldo sin secretos, sin terminal el usuario hace la copia
  (lf-change R13, A5, A7; tipo EDICION en lf-delegate).
- Producción: sin entorno de pruebas, escritura accidental del usuario,
  carpeta de trabajo que es producción, copia de datos que apunta a
  producción (lf-delegate R7, lf-change A3).
- Sin git y Subversion: cierre y memoria sin ramas, cambios sin confirmar
  del usuario, base `develop`, `git checkout` en equipos viejos.
- Intención: lf-analyze y lf-optimize se activan solas; un ticket ya
  definido va directo a lf-change; preguntas de 2 opciones si solo hay 2.
- Debate: seguir el camino del usuario requiere que lo diga; evidencia
  nueva es un dato verificable.
- Hook v0.3.0: `hotfix` y `release` ya no son ramas protegidas por
  defecto; el mensaje del bloqueo contempla el acuerdo del equipo; se
  entienden `-C` y `-c` de git.
- lf-core documenta que el guard no ve escrituras por terminal.
- Sigue sin probarse en un asistente real.

## 0.2.1 · 2026-11-11 · Asistente que decide, y Copilot

- `skills/lf-core`: nueva sección "Decidir con lo que hay". El asistente
  elige la ruta de cada paso (hacerlo, ayudante, usuario, razonarlo,
  dejarlo pendiente) según lo disponible y el riesgo, y dice qué se
  pierde al bajar de ruta. Cubre entorno sin instalar, pruebas que no
  puede ejecutar, sin terminal, sin git, sin datos, sin ayudantes, sin
  hook y usuario que no sabe o no está.
- `hooks/lf-guard.mjs`: reconoce las herramientas por tipo y no por el
  nombre de Claude Code, para servir también en Copilot. Lee parches y
  listas de archivos. Modo de depuración `LF_GUARD_DEBUG=1`.
- `hooks/copilot-hooks.json`: configuración para `.github/hooks/`.
- `skills/lf-team`: los agentes también sirven en Copilot (VS Code); el
  asistente decide entre agentes lf-, subagente genérico o pasadas.
- Corrección: la versión 0.2.0 decía que agentes y hook eran solo para
  Claude Code. Copilot en VS Code soporta ambos.
- Sin probar en un asistente real, igual que 0.2.0.

## 0.2.0 · 2026-11-11 · Capa de inteligencia

Estado: sin probar en un asistente real. Requiere piloto antes de usarse
en producción. Análisis completo en `docs/historial/analisis-2026-11-11.md`.

Nuevo:

- `skills/lf-core`: razonamiento. Objetivo, esfuerzo según riesgo, plan,
  elección de skill, verificación y nivel de confianza.
- `skills/lf-team`: reparto de lectura a subagentes de solo lectura, con
  comprobación de lo que devuelven. Alternativa en pasadas si no hay
  subagentes.
- `skills/lf-debate`: revisión crítica antes de proponer, manejo de
  desacuerdos por el dato que decide, y debate a pedido.
- `skills/lf-propose`: oportunidades con evidencia, cuándo interrumpir,
  lista priorizada y siguiente paso sugerido.
- `skills/lf-optimize`: rendimiento y modernización gradual, con medición
  antes y después. Solo por invocación directa.
- `skills/lf-memory`: notas entre sesiones en `.legacyforge/`.
- `agents/`: lf-explorador, lf-critico y lf-verificador (Claude Code).
- `hooks/lf-guard.mjs` y `hooks/settings-claude.json`: exige APPLY para
  editar, protege archivos de secretos y bloquea git destructivo
  (Claude Code). Aborda el punto 4 de la auditoría del 2026-10-29;
  falta probarlo en una sesión real.

Cambiado:

- `skills/lf-init/assets/plantilla-AGENTS.md`: sección Razonamiento,
  referencia a la memoria y skills nuevas. Para seguir en 120 líneas,
  "Flujo de trabajo" pasó a una viñeta de Razonamiento y se acortó la
  redacción de Desacuerdos y Preguntas, sin quitar reglas.
- `skills/lf-help`: lista las skills nuevas, detecta notas de sesiones
  anteriores y la instalación opcional de Claude Code.
- `claude/LEGACYFORGE.md` (hoy `docs/GUIA.md`): instalación de ayudantes
  y protección, cómo piensa el asistente, tabla de capacidades por
  asistente, versión.

Sin cambios: lf-analyze, lf-diagnose, lf-change, lf-test, lf-explain,
lf-branch, lf-delegate, lf-setup, lf-architecture, lf-product, lf-init.
La capa nueva se engancha a ellas desde lf-core y AGENTS.md.

## 0.1.0 · 2026-10-30 · Piloto

Las 12 skills originales, con las correcciones de la auditoría del
2026-10-29 (`docs/historial/auditoria-2026-10-29.md`) y de los cinco
ciclos de feedback del piloto.

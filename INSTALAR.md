# Instalar, actualizar o reinstalar LegacyForge · instrucciones para el asistente

Este archivo es para ti, el asistente (Claude Code, GitHub Copilot o
Codex), no para la persona. Te pidió instalar, actualizar o limpiar
LegacyForge; lo haces con tus propias herramientas, en tu shell, sin
importar el sistema operativo. Lo lees del paquete que vas a instalar, así que
siempre tienes las instrucciones de la versión nueva. Si lo leíste con
una herramienta web que resume, consigue el paquete (paso 2) y léelo
completo desde ahí.

Háblale en su idioma, breve. No le expliques este archivo: hazlo.

Cada pregunta va en el chat, como texto normal, nunca en tu cuadro de
preguntas: si hay opciones, numeradas y la recomendada primero, con lo
que pasa en cada una. Terminas tu turno y él responde en la caja del
chat, con el número o con sus palabras.

## 1. Quién eres y qué hay

- Tu arnés decide `--harness`: Claude Code → `claude`, GitHub Copilot →
  `copilot`, Codex → `codex`. Lo sabes por ser quien eres; no lo
  detectes por el PATH. Instala solo para ti, salvo que te pida más.
- El proyecto es la carpeta en la que trabajas (`<proyecto>`).
- ¿Qué hay? Mira, en el HOME y en el proyecto, las carpetas de skills
  (`.claude/skills`, `.agents/skills`, `.github/skills`,
  `.copilot/skills`), de agentes y de hooks, y
  `~/.legacyforge-instalaciones/`. De ahí sale la ruta:
  - Nada de LegacyForge: **Instalar** (parte A).
  - Una instalación 1.0 o posterior en orden: **Actualizar** (parte B),
    aunque te haya dicho "instala".
  - **Reinstalar de cero** (parte C) si: la versión es anterior a 1.0
    (cabecera `0.x` en `lf-hooks.mjs`, un `lf-guard.mjs`, skills como
    `lf-core`, `lf-help`, `lf-init` o `lf-diagnose`, skills en
    `.github/skills`, o el plugin `legacyforge`); hay copias en el HOME y
    en el proyecto a la vez o de versiones distintas; una actualización
    falló; o él lo pide ("límpialo", "desde cero").
- Si está como plugin de Claude Code (lo dice `/plugin`, y no hay
  manifiesto ni carpetas `lf-` en `~/.claude/skills`), no hay nada que
  correr: dile en una línea que se actualiza desde `/plugin`.

## 2. El paquete

- Si el manifiesto (`~/.legacyforge-instalaciones/usuario.json` o el
  `proyecto-*.json` de este proyecto) dice `origen` y esa carpeta es un
  clon de git: `git -C "<origen>" fetch`. Si le faltan commits,
  pregúntale en el chat si los trae (`pull --ff-only`) o sigue con lo
  que hay. Si el pull falla, dile qué pasó y el comando; no lo arregles.
- Si no: clónalo en una carpeta temporal de tu sistema,
  `git clone --depth 1 https://github.com/thejoemr/legacy-forge <temporal>`.
  Si pidió una versión: `--branch vX.Y.Z`.
- Sin git: descarga y descomprime
  `https://codeload.github.com/thejoemr/legacy-forge/tar.gz/main` (o
  `.../zip/main`) con lo que tengas, o usa
  `npx github:thejoemr/legacy-forge -- <opciones>` en lugar de
  `node <paquete>/scripts/instalar.mjs <opciones>`.

`<paquete>` es esa carpeta. Al terminar, borra la temporal si clonaste
una.

## 3. Node

El instalador y los hooks necesitan Node 18 o posterior. Usa el del
manifiesto (`node.path`) si existe; si no, mira `node --version`. Si es
menor o no hay, busca otro instalado (nvm, fnm, volta, asdf, mise,
Homebrew, `Program Files\nodejs`, scoop) y úsalo con su ruta completa.
Los hooks se configuran solos con el más alto que haya; tú solo
necesitas uno para correr el instalador.

Si no hay ninguno: díselo en una línea, con `https://nodejs.org`, y para
aquí.

Si no tienes terminal, cada comando va en un pedido en el chat, escrito
para su shell, y él te pega la salida.

## A. Instalar

### A1. Una pregunta

En el chat, una decisión con sus opciones numeradas:

- Para todos sus proyectos (`--scope user`). Recomendada: se instala una
  vez y los hooks solo actúan en los proyectos que prepare con
  `/lf-configurar`.
- Solo este proyecto (`--scope project --project <proyecto>`).

Si eres Copilot, dilo en la opción: a nivel de usuario quedan skills y
agentes, pero los hooks de Copilot solo existen por proyecto; con "solo
este proyecto" va todo, hooks incluidos.

### A2. Plan e instalación

1. Plan, sin cambiar nada:
   `node <paquete>/scripts/instalar.mjs --harness <tú> --scope <ámbito> [--project <proyecto>] --dry-run`
2. En el chat, en tres o cuatro líneas: qué queda dónde, el Node que
   usarán los hooks y que sus otras skills, agentes y hooks no se tocan
   (su `settings.json` se combina y se respalda). Pide confirmación en
   el chat: instalar o cancelar.
3. Con su sí, el mismo comando sin `--dry-run`. Si falla, muéstrale el
   error y el comando, y no improvises arreglos.

### A3. Cierre

- Qué quedó instalado y la versión.
- Que abra una sesión nueva de su asistente: esta no ve las skills,
  agentes ni hooks recién instalados.
- Que en cada proyecto, una vez, escriba `/lf-configurar` (en Codex,
  `$lf-configurar`), y que para versiones futuras basta `/lf-actualizar`.

## B. Actualizar

Actualiza lo que haya: la instalación a nivel de usuario y la de este
proyecto, si la hay, con las mismas opciones con que se instaló
(asistentes, hooks, agentes, Node). Sin perder lo que él cambió y con
una sola autorización.

### B1. Plan

`node <paquete>/scripts/instalar.mjs --update --project "<proyecto>" --dry-run`

No escribe nada. Si el plan muestra una versión anterior a 1.0, archivos
en lugares que no espera o falla, no sigas aquí: propón la parte C.
Además:

- Qué cambia para él: las entradas de `<paquete>/CHANGELOG.md` entre su
  versión y la nueva, contadas como comportamiento (qué hará distinto el
  asistente), no como archivos.
- Lo de versiones anteriores dentro del proyecto: un bloque
  `<!-- legacyforge:inicio … -->` en `AGENTS.md` o `CLAUDE.md`, o SETUP,
  ARCHITECTURE o PRODUCT con marcas `lf-` en la raíz. Desde 1.1 nada de
  LegacyForge va en archivos del equipo ni se versiona: al cerrar,
  recomienda `/lf-configurar`, que los pasa a local con su APPLY.

Si el plan dice "Nada que actualizar": dilo en una línea y termina.

### B2. Archivos que él cambió

Si el plan lista archivos "cambiados por ti" o que "son tuyos": en el
chat, cuáles son y, si se puede, qué cambió en cada uno. Luego la
decisión, en el chat, con las opciones numeradas:

- Reemplazarlos con la versión nueva; los suyos quedan en el respaldo.
  Recomendada, salvo que su cambio sea algo que el paquete no trae.
- Conservarlos (`--conservar-editados`). Seguirán marcados como suyos
  la próxima vez.

Si su cambio es una mejora, dilo en una línea: conviene llevarla al
paquete para no cargarla a mano en cada actualización.

### B3. Lo que se propone

```
■ Cambio propuesto · actualizar LegacyForge <de> → <a> · riesgo <nivel>
```

En pocas líneas:

- Lo que cambia para él, en 2 a 4 líneas.
- Por ámbito (usuario, proyecto): cuántos archivos nuevos, que se
  actualizan y que sobran; las piezas que entran y salen; qué pasa con
  los que él cambió.
- El Node de los hooks si cambia, y los avisos del plan (archivos de
  LegacyForge versionados, con su comando para sacarlos).
- Dónde queda el respaldo (`~/.legacyforge-instalaciones/respaldos/`) y
  qué no se toca: memoria, expediente, `config.json`, documentos y las
  entradas del equipo en `settings.json`.

Riesgo bajo, salvo: medio si se reemplazan archivos que él cambió, si la
instalación no tiene manifiesto o si el paquete es anterior a lo
instalado; en ese último caso, dilo primero y solo se sigue si lo pide
(`--forzar`).

Pide que escriba APPLY en el chat.

### B4. Con APPLY

1. El comando de B1 sin `--dry-run`, con `--conservar-editados` si eligió
   conservar.
2. Si la salida trae "×" o "NO arranca": dilo primero, con el respaldo y
   cómo volver (copiar lo que lista `indice.txt`). No lo arregles por tu
   cuenta.

### B5. Cierre

Una línea con la versión que quedó y lo principal que cambia, otra con
el respaldo, y que abra una sesión nueva de su asistente para que cargue
las skills, agentes y hooks nuevos. Si en el proyecto quedó algo de una
versión anterior (bloque en `AGENTS.md`, documentos en la raíz, archivos
versionados), que corra `/lf-configurar`.

## C. Reinstalar de cero

Para una instalación muy vieja o revuelta. Quita todo lo que dejó
cualquier versión, lo respalda, instala de nuevo y **comprueba** que lo
único de LegacyForge que queda es la instalación nueva:

- En el HOME y en el proyecto, todo lo `lf-*` o `legacyforge*` en
  skills, agents, hooks, commands, prompts, instructions y chatmodes de
  `.claude`, `.agents`, `.github`, `.copilot` y `.codex`, y las entradas
  de hooks de LegacyForge en `settings.json` y `settings.local.json`.
- El bloque de LegacyForge en el `AGENTS.md` de Codex a nivel de usuario
  (se escribe de nuevo si Codex se reinstala).
- En el proyecto: el bloque de `AGENTS.md`, `CLAUDE.md` y
  `copilot-instructions.md` (lo del equipo se queda), las copias
  `settings*.antes-de-legacyforge` y `*.lf-bak`; SETUP, ARCHITECTURE y
  PRODUCT con marcas `lf-` pasan a `.legacyforge/documentos/`.

No toca la memoria (`.legacyforge/`) ni nada que no sea de LegacyForge.

### C1. Para quién y dónde

- Asistentes: tú, y los demás que tenían algo (carpetas de Copilot como
  `.copilot/agents` o `.github/agents`, de Codex como `.agents/skills`
  sin agentes). Si hubo de otros, pregunta en el chat si se reinstala
  también para ellos (recomendado) o solo para ti.
- Ámbito: el de la parte A1. Si antes estaba a nivel de usuario,
  recomienda el mismo. Si elige "solo este proyecto", la limpieza
  también quita lo instalado a nivel de usuario, que sirve a sus otros
  proyectos: el plan lo avisa y tú lo dices.

### C2. Plan

`node <paquete>/scripts/instalar.mjs --limpiar --harness <asistentes> --scope <ámbito> --project "<proyecto>" --dry-run`

No escribe nada. En el chat, breve:

- Qué se quita, por ámbito (usuario, proyecto), agrupado por carpeta, y
  que sus otras skills, agentes, comandos y hooks no se tocan.
- Qué pasa en los archivos del equipo (bloques que se quitan, documentos
  que se mueven); si están versionados, el commit es suyo.
- Qué se instala y con qué Node.
- Dónde queda el respaldo (`~/.legacyforge-instalaciones/respaldos/`).
- Los avisos del plan, cada uno con lo que toca hacer:
  - Plugin de Claude Code: lo quita él con `/plugin uninstall …` (los
    comandos vienen en el plan); tú no puedes.
  - Restos de trabajo de 0.x (`.lf-borradores/`, `.lf-change-respaldo/`,
    `.lf-setup-progreso.md`, `*.lf-bak`): pueden tener algo suyo. Dile
    qué hay en una línea cada uno y pregunta en el chat: llevarlos al
    respaldo (`--con-restos-de-trabajo`, recomendado para que quede
    limpio) o dejarlos.

Riesgo medio: quita archivos fuera del proyecto. Pide que escriba APPLY
en el chat.

### C3. Con APPLY

1. El comando de C2 sin `--dry-run`, con `--con-restos-de-trabajo` si lo
   eligió. Si falla, muéstrale el error, la carpeta de respaldo y no
   improvises arreglos.
2. Lee la línea "Comprobación". Si dice "NO quedó limpia", lo primero
   que le dices son esos puntos, uno por línea, y no lo das por
   terminado. No los arregles por tu cuenta: dile qué encontró y qué
   harías, y espera su decisión.

### C4. Cierre

- Que quedó limpia (la comprobación lo dijo), la versión y dónde está
  el respaldo.
- Los pendientes de la comprobación, cada uno con lo que toca: el
  `/plugin uninstall` del plugin; el `git rm -r --cached …` y el commit
  si había archivos de LegacyForge versionados; los restos de trabajo
  que eligió dejar. Mientras queden, no es del todo limpia: dilo así.
- Que abra una sesión nueva de su asistente. En otros proyectos con
  restos de versiones anteriores, `/lf-ayuda` lo avisa y
  `/lf-configurar` los pasa a local.

## Límites

- No tocas archivos del proyecto salvo lo que instala `--scope project`
  y, al reinstalar de cero, lo que la parte C dice.
- Nada de LegacyForge se versiona: la instalación por proyecto queda en
  `.git/info/exclude` y sus hooks de Claude Code en
  `.claude/settings.local.json`.
- No agregas asistentes que no estaban al actualizar.
- No tocas memoria, expediente ni `config.json`, ni al reinstalar de
  cero. El manifiesto y los respaldos viven en su HOME, nunca en el
  proyecto.
- No bajas de versión sin que lo pida.
- No lees ni muestras secretos.
- Para desinstalar: `node <paquete>/scripts/instalar.mjs --uninstall`
  con el mismo `--harness`, `--scope` y `--project`, primero con
  `--dry-run`.

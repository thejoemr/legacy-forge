# Instalar, actualizar o reinstalar LegacyForge · instrucciones para el asistente

Este archivo es para ti, el asistente (Claude Code, GitHub Copilot o
Codex), no para la persona. Te pidió instalar, actualizar o limpiar
LegacyForge; lo haces con tus propias herramientas, en tu shell, sin
importar el sistema operativo. Lo lees del paquete que vas a instalar, así que
siempre tienes las instrucciones de la versión nueva. Si lo leíste con
una herramienta web que resume, consigue el paquete (paso 2) y léelo
completo desde ahí.

Háblale en su idioma, breve. No le expliques este archivo: hazlo.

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
  pregúntale en el cuadro si los trae (`pull --ff-only`) o sigue con lo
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

En tu cuadro de preguntas, una decisión cerrada:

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
   el cuadro: instalar o cancelar.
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
- `AGENTS.md` del proyecto: si el bloque `<!-- legacyforge:inicio vX -->`
  es de otra versión que la nueva, se regenera en el mismo paso desde
  `<paquete>/skills/lf-asistente/plantillas/documentos/bloque-instrucciones.md`,
  conservando la ubicación de la memoria que ya dice. Fuera de los
  marcadores no se toca nada.

Si el plan dice "Nada que actualizar" y el bloque está al día: dilo en
una línea y termina.

### B2. Archivos que él cambió

Si el plan lista archivos "cambiados por ti" o que "son tuyos": en el
chat, cuáles son y, si se puede, qué cambió en cada uno. Luego la
decisión, en el cuadro:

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
- El Node de los hooks si cambia, y los avisos del plan.
- El bloque de `AGENTS.md`, si se regenera.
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
2. El bloque de `AGENTS.md` (y `CLAUDE.md` si lo repite), solo entre los
   marcadores.
3. Si la salida trae "×" o "NO arranca": dilo primero, con el respaldo y
   cómo volver (copiar lo que lista `indice.txt`). No lo arregles por tu
   cuenta.

### B5. Cierre

Una línea con la versión que quedó y lo principal que cambia, otra con
el respaldo, y que abra una sesión nueva de su asistente para que cargue
las skills, agentes y hooks nuevos. Si la instalación es de proyecto y
`.claude/` o `.agents/` están versionados, el commit es suyo.

## C. Reinstalar de cero

Para una instalación muy vieja o revuelta. Quita todo lo que dejó
cualquier versión en las carpetas de los asistentes, del HOME y del
proyecto, lo respalda y deja una instalación limpia. No toca la memoria
(`.legacyforge/`), los documentos ni `AGENTS.md`.

### C1. Para quién y dónde

- Asistentes: tú, y los demás que tenían algo (carpetas de Copilot como
  `.copilot/agents` o `.github/agents`, de Codex como `.agents/skills`
  sin agentes). Si hubo de otros, pregunta en el cuadro si se reinstala
  también para ellos (recomendado) o solo para ti.
- Ámbito: el de la parte A1. Si antes estaba a nivel de usuario,
  recomienda el mismo.

### C2. Plan

`node <paquete>/scripts/instalar.mjs --limpiar --harness <asistentes> --scope <ámbito> --project "<proyecto>" --dry-run`

No escribe nada. En el chat, breve:

- Qué se quita, por ámbito (usuario, proyecto), agrupado por carpeta, y
  que sus otras skills, agentes y hooks no se tocan: solo lo `lf-` y las
  entradas de hooks de LegacyForge en `settings.json`.
- Qué se instala y con qué Node.
- Dónde queda el respaldo (`~/.legacyforge-instalaciones/respaldos/`).
- Los avisos del plan, cada uno con lo que toca hacer:
  - Plugin de Claude Code: lo quita él con `/plugin uninstall …` (los
    comandos vienen en el plan); tú no puedes.
  - Restos de trabajo de 0.x (`.lf-borradores/`, `.lf-change-respaldo/`,
    `.lf-setup-progreso.md`, `*.lf-bak`): pueden tener algo suyo. Dile
    qué hay en una línea cada uno y pregunta en el cuadro: dejarlos, o
    moverlos a la carpeta de respaldo.
  - Bloque viejo en `AGENTS.md`: se regenera después con
    `/lf-configurar`.

Riesgo medio: quita archivos fuera del proyecto. Pide que escriba APPLY
en el chat.

### C3. Con APPLY

1. El comando de C2 sin `--dry-run`. Si falla, muéstrale el error, la
   carpeta de respaldo y no improvises arreglos.
2. Si eligió mover los restos de trabajo: a la carpeta de respaldo que
   imprimió el instalador, dentro de `proyecto/`.

### C4. Cierre

- Qué quedó instalado, la versión y dónde está el respaldo.
- Si había plugin: que corra los `/plugin uninstall` del plan.
- Que abra una sesión nueva de su asistente y, en este proyecto,
  `/lf-configurar` para regenerar el bloque de `AGENTS.md`. En otros
  proyectos con bloques viejos, `/lf-ayuda` lo avisa.

## Límites

- No tocas archivos del proyecto salvo lo que instala `--scope project`
  y el bloque gestionado de `AGENTS.md`.
- No agregas asistentes que no estaban al actualizar.
- No tocas memoria, expediente ni `config.json`. Ni al reinstalar de
  cero. El manifiesto y los
  respaldos viven en su HOME, nunca en el proyecto.
- No bajas de versión sin que lo pida.
- No lees ni muestras secretos.
- Para desinstalar: `node <paquete>/scripts/instalar.mjs --uninstall`
  con el mismo `--harness`, `--scope` y `--project`, primero con
  `--dry-run`.

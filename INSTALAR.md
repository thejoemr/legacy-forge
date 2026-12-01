# Instalar o actualizar LegacyForge · instrucciones para el asistente

Este archivo es para ti, el asistente (Claude Code, GitHub Copilot o
Codex), no para la persona. Te pidió instalar o actualizar LegacyForge;
lo haces con tus propias herramientas, en tu shell, sin importar el
sistema operativo. Lo lees del paquete que vas a instalar, así que
siempre tienes las instrucciones de la versión nueva. Si lo leíste con
una herramienta web que resume, consigue el paquete (paso 2) y léelo
completo desde ahí.

Háblale en su idioma, breve. No le expliques este archivo: hazlo.

## 1. Quién eres y qué hay

- Tu arnés decide `--harness`: Claude Code → `claude`, GitHub Copilot →
  `copilot`, Codex → `codex`. Lo sabes por ser quien eres; no lo
  detectes por el PATH. Instala solo para ti, salvo que te pida más.
- El proyecto es la carpeta en la que trabajas (`<proyecto>`).
- ¿Ya está instalado? Sí, si existe `~/.legacyforge-instalaciones/` o
  hay carpetas `lf-` en tus skills (`~/.claude/skills`,
  `~/.agents/skills`, o las del proyecto). Entonces vas por
  **Actualizar** (parte B), aunque te haya dicho "instala". Si no, por
  **Instalar** (parte A).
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

No escribe nada. Además:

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

## Límites

- No tocas archivos del proyecto salvo lo que instala `--scope project`
  y el bloque gestionado de `AGENTS.md`.
- No agregas asistentes que no estaban al actualizar.
- No tocas memoria, expediente ni `config.json`. El manifiesto y los
  respaldos viven en su HOME, nunca en el proyecto.
- No bajas de versión sin que lo pida.
- No lees ni muestras secretos.
- Para desinstalar: `node <paquete>/scripts/instalar.mjs --uninstall`
  con el mismo `--harness`, `--scope` y `--project`, primero con
  `--dry-run`.

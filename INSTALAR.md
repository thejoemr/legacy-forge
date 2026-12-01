# Instalar LegacyForge · instrucciones para el asistente

Este archivo es para ti, el asistente (Claude Code, GitHub Copilot o
Codex), no para la persona. Ella te pidió instalar LegacyForge; tú lo
haces con tus propias herramientas, en el shell que tengas, sin
importar el sistema operativo. Llegaste aquí porque clonaste el
repositorio; si lo leíste con una herramienta web que resume, clónalo
(paso 2) y léelo completo desde el clon.

Háblale en su idioma, breve. No le expliques este archivo: hazlo.

## 1. Quién eres y qué hay

- Tu arnés decide `--harness`: Claude Code → `claude`, GitHub Copilot →
  `copilot`, Codex → `codex`. Lo sabes por ser quien eres; no lo
  detectes por el PATH. Instala solo para ti, salvo que te pida más.
- El proyecto es la carpeta en la que trabajas (`<proyecto>`).
- ¿Ya está instalado? Si existe `~/.legacyforge-instalaciones/` o hay
  carpetas `lf-` en tus skills (`~/.claude/skills`, `~/.agents/skills`,
  o las del proyecto), no es una instalación: es una actualización. Haz
  lo de `skills/lf-actualizar/SKILL.md` de este repositorio.

## 2. El paquete

- Clónalo en una carpeta temporal de tu sistema:
  `git clone --depth 1 https://github.com/thejoemr/legacy-forge <temporal>`.
  Si te piden una versión: `--branch vX.Y.Z`.
- Sin git: descarga y descomprime
  `https://codeload.github.com/thejoemr/legacy-forge/tar.gz/main` (o
  `.../zip/main`) con lo que tengas, o usa
  `npx github:thejoemr/legacy-forge -- <opciones>` en lugar de
  `node <paquete>/scripts/instalar.mjs <opciones>`.

`<paquete>` es la carpeta del clon.

## 3. Node

El instalador y los hooks necesitan Node 18 o posterior. Mira
`node --version`. Si es menor o no existe, busca otro instalado (nvm,
fnm, volta, asdf, mise, Homebrew, `Program Files\nodejs`, scoop) y úsalo
con su ruta completa. Los hooks se configuran solos con el más alto que
haya; tú solo necesitas uno para correr el instalador.

Si no hay ninguno: díselo en una línea, con el enlace
`https://nodejs.org`, y para aquí.

## 4. Una pregunta

En tu cuadro de preguntas, una decisión cerrada:

- Para todos sus proyectos (`--scope user`). Recomendada: se instala una
  vez y los hooks solo actúan en los proyectos que prepare con
  `/lf-configurar`.
- Solo este proyecto (`--scope project --project <proyecto>`).

Si eres Copilot, dilo en la opción: a nivel de usuario quedan skills y
agentes, pero los hooks de Copilot solo existen por proyecto; con "solo
este proyecto" va todo, hooks incluidos.

## 5. Plan e instalación

1. Plan, sin cambiar nada:
   `node <paquete>/scripts/instalar.mjs --harness <tú> --scope <ámbito> [--project <proyecto>] --dry-run`
2. En el chat, en tres o cuatro líneas: qué queda dónde, el Node que
   usarán los hooks y que sus otras skills, agentes y hooks no se tocan
   (su `settings.json` se combina y se respalda). Pide confirmación en
   el cuadro: instalar o cancelar.
3. Con su sí, el mismo comando sin `--dry-run`. Si falla, muéstrale el
   error y el comando, y no improvises arreglos.
4. Borra la carpeta temporal del paquete.

## 6. Cierre

En pocas líneas:

- Qué quedó instalado y la versión.
- Que abra una sesión nueva de su asistente: esta no ve las skills,
  agentes ni hooks recién instalados.
- Que en cada proyecto, una vez, escriba `/lf-configurar` (en Codex,
  `$lf-configurar`), y que para versiones futuras basta `/lf-actualizar`.

## Límites

- No tocas archivos del proyecto salvo lo que instala `--scope project`.
- No lees ni muestras secretos.
- Para desinstalar: el mismo comando con `--uninstall` (y el mismo
  `--harness`, `--scope` y `--project`), primero con `--dry-run`.

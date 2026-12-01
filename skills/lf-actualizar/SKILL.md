---
name: lf-actualizar
description: "Actualiza LegacyForge a la última versión: plan, una autorización, respaldo y comprobación. Cuando sale una versión nueva. Solo con /lf-actualizar."
disable-model-invocation: true
---

# /lf-actualizar

Lleva la instalación de LegacyForge a la última versión sin perder lo
que el humano cambió, con una sola autorización. El trabajo mecánico lo
hace el instalador con `--update`; tú lo conduces y lo cuentas.

Actualiza lo que haya: la instalación a nivel de usuario (sirve para
todos sus proyectos) y la de este proyecto, si la hay. Usa las mismas
opciones con que se instaló (asistentes, hooks, agentes, Node).

## 1. Cómo correrlo (D0)

Con el proyecto de trabajo (`../lf-asistente/references/proyecto.md`)
como `<proyecto>`, el comando para su sistema:

- macOS, Linux, WSL o Git Bash:
  `curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash -s -- --update --project "<proyecto>"`
- Windows PowerShell:
  `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1))) -Update -Project "<proyecto>"`
- Si tiene un clon del paquete (el manifiesto de
  `~/.legacyforge-instalaciones/` dice `origen` y esa carpeta es un
  repositorio git): `node "<origen>/scripts/instalar.mjs" --update --project "<proyecto>"`.
  Antes, `git -C "<origen>" fetch` y, si le faltan commits, pregúntale en
  el cuadro si los trae (`pull --ff-only`) o actualiza con lo que hay.

Si lo instaló como plugin de Claude Code (no hay manifiesto ni archivos
`lf-` en `~/.claude/skills`), no hay nada que correr: dile en una línea
que se actualiza desde el gestor de plugins (`/plugin`).

Si no tienes terminal, el comando va en un pedido en el chat
(lf-delegacion) y él te pega la salida.

## 2. Plan

El mismo comando con `--dry-run` (en PowerShell, `-DryRun`). No escribe
nada. Además:

- Qué cambia para el humano: las entradas del CHANGELOG del paquete
  entre su versión y la nueva, contadas como comportamiento (qué hará
  distinto el asistente), no como archivos. Del clon, o de
  `https://raw.githubusercontent.com/thejoemr/legacy-forge/main/CHANGELOG.md`.
- `AGENTS.md`: si el bloque `<!-- legacyforge:inicio vX -->` es de otra
  versión que la nueva, se regenera dentro del mismo APPLY desde
  `../lf-asistente/plantillas/documentos/bloque-instrucciones.md`,
  conservando la ubicación de la memoria que ya dice. Fuera de los
  marcadores no se toca nada.

Si el plan dice "Nada que actualizar" y el bloque está al día: dilo en
una línea y termina.

## 3. Archivos que el humano cambió

Si el plan lista archivos "cambiados por ti" o que "son tuyos", antes de
proponer: en el chat, cuáles son y, si se puede, qué cambió en cada uno.
Luego la decisión, en el cuadro:

- Reemplazarlos con la versión nueva; los suyos quedan en el respaldo.
  Recomendada, salvo que su cambio sea algo que el paquete no trae.
- Conservarlos (`--conservar-editados`; en PowerShell
  `-ConservarEditados`). Seguirán marcados como suyos la próxima vez.

Si su cambio es una mejora, dilo en una línea: conviene llevarla al
paquete para no cargarla a mano en cada actualización.

## 4. Lo que se propone

```
■ Cambio propuesto · actualizar LegacyForge <de> → <a> · riesgo <nivel>
```

En pocas líneas:

- Lo que cambia para el humano, en 2 a 4 líneas.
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

Pide APPLY.

## 5. Con APPLY

1. El comando del paso 1, sin `--dry-run`, con `--conservar-editados` si
   eligió conservar.
2. El bloque de `AGENTS.md` (y `CLAUDE.md` si lo repite), solo entre los
   marcadores.
3. Si la salida trae "×" o "NO arranca": dilo primero, con el respaldo y
   cómo volver (copiar lo que lista `indice.txt`). No lo arregles por tu
   cuenta.

## 6. Cierre

Una línea con la versión que quedó y lo principal que cambia, otra con
el respaldo, y: abrir una sesión nueva del asistente para que cargue las
skills, agentes y hooks nuevos. Si la instalación es de proyecto y
`.claude/` o `.agents/` están versionados, el commit es suyo
(lf-versiones).

## Límites

- No instala desde cero: si no hay instalación, el instalador normal.
- No agrega asistentes que no estaban.
- No toca memoria, expediente, `config.json` ni documentos fuera del
  bloque gestionado. El manifiesto y los respaldos viven en el HOME del
  humano, nunca en el proyecto.
- No baja de versión sin que lo pida.

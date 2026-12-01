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

Con tus herramientas, en tu shell, sin importar el sistema operativo:

1. El paquete. Si el manifiesto de `~/.legacyforge-instalaciones/` dice
   `origen` y esa carpeta es un clon de git: `git -C "<origen>" fetch`,
   y si le faltan commits, pregúntale en el cuadro si los trae
   (`pull --ff-only`) o actualiza con lo que hay. Si no: clónalo en una
   carpeta temporal,
   `git clone --depth 1 https://github.com/thejoemr/legacy-forge <temporal>`.
   Sin git, descarga y descomprime
   `https://codeload.github.com/thejoemr/legacy-forge/tar.gz/main`, o usa
   `npx github:thejoemr/legacy-forge -- <opciones>` en lugar de
   `node <paquete>/scripts/instalar.mjs <opciones>`.
2. Un Node 18 o posterior para correrlo: el del manifiesto (`node.path`)
   o el que encuentres (`INSTALAR.md` del paquete, paso 3).
3. El comando, con el proyecto de trabajo
   (`../lf-asistente/references/proyecto.md`) como `<proyecto>`:
   `node <paquete>/scripts/instalar.mjs --update --project "<proyecto>"`.

Al terminar, borra la carpeta temporal si clonaste una.

Si lo instaló como plugin de Claude Code (no hay manifiesto ni archivos
`lf-` en `~/.claude/skills`), no hay nada que correr: dile en una línea
que se actualiza desde el gestor de plugins (`/plugin`).

Si no tienes terminal, el comando va en un pedido en el chat
(lf-delegacion), escrito para su shell, y él te pega la salida.

## 2. Plan

El mismo comando con `--dry-run`. No escribe nada. Además:

- Qué cambia para el humano: las entradas del CHANGELOG del paquete
  entre su versión y la nueva, contadas como comportamiento (qué hará
  distinto el asistente), no como archivos. Están en el `CHANGELOG.md`
  del paquete.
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
- Conservarlos (`--conservar-editados`). Seguirán marcados como suyos
  la próxima vez.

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

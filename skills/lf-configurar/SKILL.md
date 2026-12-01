---
name: lf-configurar
description: "Configura LegacyForge en un proyecto, una sola vez: documentos, instrucciones y memoria. Se repite solo si cambió la versión o los documentos quedaron viejos. Solo con /lf-configurar."
disable-model-invocation: true
---

# /lf-configurar

Configura el proyecto para trabajar con el asistente, con una sola
autorización al final. Se hace una vez por proyecto, no por sesión ni
por requerimiento; se repite solo si los documentos quedaron
desactualizados o el proyecto trae cosas de una versión anterior.

Nada de lo que crea se versiona: memoria, expediente y documentos viven
en `.legacyforge/` (o en `LF_HOME`), excluida de git. No escribe en
`AGENTS.md`, `CLAUDE.md` ni en otro archivo del equipo
(`../lf-asistente/references/almacenes.md`).

## 1. Lo que ya hay (D0)

Proyecto de trabajo (`../lf-asistente/references/proyecto.md`). Además,
lo que haya dejado una versión anterior en el proyecto:

- El bloque `<!-- legacyforge:inicio … -->` en `AGENTS.md`, `CLAUDE.md`
  o `.github/copilot-instructions.md`.
- SETUP.md, ARCHITECTURE.md o PRODUCT.md en la raíz con marcas `lf-`.
- Archivos de LegacyForge ya versionados (`git ls-files` de
  `.legacyforge/` y de las carpetas `lf-` de `.claude/`, `.agents/` y
  `.github/`).

Los documentos sin marcas `lf-` son del equipo: no se tocan ni se
mueven.

## 2. Documentadores en paralelo

Un `lf-documentador` por documento (SETUP, ARCHITECTURE, PRODUCT). Si
hay varios repositorios grandes, uno por repositorio y documento. Cada
encargo lleva la plantilla y el límite de
`../lf-asistente/plantillas/lf-plantillas-documentos.md`.

Mientras trabajan, una sola pregunta al humano, si no está en
`config.json`, en el chat con las opciones numeradas: dónde vive la
memoria.

- `.legacyforge/` en el proyecto, excluida de git (recomendado).
- Una carpeta fuera del proyecto (`LF_HOME`).

## 3. Lo que se propone

```
■ Cambio propuesto · preparar el proyecto · riesgo bajo
```

En pocas líneas:

- Qué dice cada documento, en una frase, y lo que quedó "No
  determinado". Van a `.legacyforge/documentos/`.
- Las contradicciones entre documentación existente y código.
- La carpeta de memoria y su `config.json`; pregunta en una línea si hay
  servidores o bases de producción que el asistente nunca deba tocar y
  sus nombres.
- Lo de una versión anterior, si hay: quitar el bloque de `AGENTS.md`
  (y de `CLAUDE.md` o `copilot-instructions.md`), dejando lo del equipo;
  mover los documentos con marcas `lf-` a `.legacyforge/documentos/`,
  dejando en la raíz lo que esté fuera de las marcas. Si esos archivos
  están versionados, quitarlos de la raíz se verá como un cambio en el
  repositorio: el commit es suyo.
- Lo ya versionado de LegacyForge, si hay: el comando para sacarlo del
  repositorio sin borrarlo (`git rm -r --cached …`), que corre él.
- Qué no se toca: nada del equipo.

Pide APPLY. Con APPLY: escribe los documentos y la carpeta, aplica lo de
la versión anterior y deja la sección de LegacyForge en
`.git/info/exclude` (local; el hook de inicio la mantiene al día). Si el
proyecto no usa git, dile en una línea cómo excluir `.legacyforge/` en
su control de versiones. Los archivos existentes los respalda
`lf-respaldo`.

## 4. Cierre

Una línea de lo creado y el siguiente paso: que cuente lo que necesita.

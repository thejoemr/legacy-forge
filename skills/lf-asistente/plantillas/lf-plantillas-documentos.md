# Documentos del proyecto

SETUP.md, ARCHITECTURE.md y PRODUCT.md, en `.legacyforge/documentos/`
(o `$LF_HOME/documentos/`): son locales y nunca se versionan, como todo
lo de LegacyForge. Los borradores los genera el Documentador; el
asistente los escribe con un APPLY. Las plantillas están en
`documentos/`.

## Reglas comunes

- Cada documento vive entre marcas `<!-- lf-<doc>:inicio -->` y
  `<!-- lf-<doc>:fin -->`. Fuera de las marcas, el contenido es del
  humano y no se toca.
- Si el proyecto ya tiene SETUP.md, ARCHITECTURE.md o PRODUCT.md en la
  raíz, son del equipo y no se tocan. Si traen marcas `lf-` (de una
  versión anterior), `/lf-configurar` propone moverlas a
  `.legacyforge/documentos/` y dejar en la raíz lo que esté fuera de
  las marcas.
- Al regenerar, la sección "Agregado por el usuario" se conserva tal
  cual.
- Todo con su fuente (`archivo donde se declara`). Lo que no se pudo
  determinar va en "No determinado"; nunca se inventa.
- Sin secretos: nombres de variables, nunca valores.
- ARCHITECTURE y PRODUCT llevan huella (fecha y commit de HEAD de cada
  repositorio); si el commit cambió, están desactualizados.

## Límites de tamaño

| Documento | Máximo | Para quién |
|---|---|---|
| SETUP.md | 60 líneas | Correr el proyecto en una máquina nueva |
| ARCHITECTURE.md | 120 líneas | Saber dónde está cada cosa |
| PRODUCT.md | 120 líneas | Saber para qué existe y qué hace, en lenguaje de negocio |

Si no cabe, se resume por áreas y se dice qué quedó fuera.

## Instrucciones para el asistente

Nada de LegacyForge va en `AGENTS.md`, `CLAUDE.md` ni en otro archivo
del proyecto. Claude Code y Copilot reciben la instrucción de cargar
`lf-asistente` del hook de inicio; Codex, del bloque de
`documentos/bloque-instrucciones.md`, que el instalador pone en su
`AGENTS.md` a nivel de usuario (`~/.codex/AGENTS.md`) y solo aplica en
proyectos preparados. Si un proyecto tiene el bloque de una versión
anterior, `/lf-configurar` propone quitarlo.

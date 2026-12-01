---
name: lf-ayuda
description: "Revisa el estado del proyecto y dice por dónde empezar. Con /lf-ayuda o cuando el humano no sabe qué hacer."
---

# /lf-ayuda

Menos de un minuto de lectura. El humano quiere saber qué hacer, no cómo
funciona el paquete por dentro.

## Lo que debe saber

Le escribe al asistente como a un colega ("el reporte tarda", "arregla
lo de la factura"). El asistente investiga con sus agentes, le trae lo
encontrado con una recomendación y él decide. Antes de tocar cualquier
archivo, el asistente le explica el cambio y le pide escribir APPLY.

## 1. Estado, solo leyendo

1. Proyecto de trabajo (`../lf-asistente/references/proyecto.md`); si
   hay varios y no dijo cuál, lístalos y pregunta.
2. Si el proyecto está configurado: existe `.legacyforge/` (o la
   memoria en `LF_HOME`).
3. Si existen `.legacyforge/documentos/` SETUP.md, ARCHITECTURE.md y
   PRODUCT.md; si la huella apunta a otro commit, están desactualizados.
   Si en cambio hay un bloque `<!-- legacyforge:inicio` en `AGENTS.md` o
   documentos con marcas `lf-` en la raíz, son de una versión anterior.
4. Si existe `.legacyforge/`: la última entrada de `memoria/sesiones.md`
   y los registros con estado "señal cumplida".
5. La versión instalada: `~/.legacyforge-instalaciones/` (manifiesto) o
   la cabecera de `lf-hooks.mjs`; y, si se puede consultar, la última del
   paquete (`VERSION` en el repositorio).
6. Solo si pregunta por la instalación: si están los agentes `lf-` y los
   hooks (README del paquete).

## 2. Recomendación (el primer caso que aplique)

1. Primer uso: una frase de bienvenida y `/lf-configurar`, con qué hará.
2. Trae algo concreto: que lo cuente con sus palabras.
3. Sesión anterior sin cerrar: qué era, en qué quedó; puede retomarlo
   diciéndolo.
4. Hay una versión más nueva de LegacyForge: una frase y
   `/lf-actualizar`.
5. Bloque o documentos de una versión anterior en el proyecto, o
   documentos desactualizados: una frase y `/lf-configurar`, que los
   pasa a local.
6. Ninguno: la guía rápida.

## 3. Guía rápida

- Acabo de llegar al proyecto (una sola vez): `/lf-configurar`.
- Me reportaron un problema, tengo un requerimiento, quiero entender o
  cambiar algo: cuéntamelo.
- ¿Qué conviene mejorar en esta zona?: `/lf-revisar <zona>`.
- Terminé el requerimiento: `/lf-cerrar`.
- Salió una versión nueva de LegacyForge: `/lf-actualizar`.

Una línea: conviene una sesión por requerimiento. En Codex los comandos
van con `$` en lugar de `/`.

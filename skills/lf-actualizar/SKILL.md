---
name: lf-actualizar
description: "Actualiza LegacyForge a la última versión: plan, una autorización, respaldo y comprobación. Cuando sale una versión nueva. Solo con /lf-actualizar."
disable-model-invocation: true
---

# /lf-actualizar

Actualizar funciona igual que instalar: consigues el paquete nuevo y
sigues su `INSTALAR.md`. Las instrucciones vienen de la versión nueva,
no de esta skill, que es de la versión instalada; así una versión puede
cambiar cómo se actualiza sin que te quedes con pasos viejos.

## Cómo

1. Consigue el paquete con tus herramientas, en tu shell, sin importar
   el sistema operativo:
   - Si el manifiesto de `~/.legacyforge-instalaciones/` dice `origen` y
     esa carpeta es un clon de git: `git -C "<origen>" fetch`, y si le
     faltan commits, pregúntale en el cuadro si los trae
     (`pull --ff-only`) o sigue con lo que hay.
   - Si no: `git clone --depth 1 https://github.com/thejoemr/legacy-forge <temporal>`.
     Sin git, descarga y descomprime
     `https://codeload.github.com/thejoemr/legacy-forge/tar.gz/main`.
2. Lee completo `<paquete>/INSTALAR.md` con tu lector de archivos y
   sigue la parte **B. Actualizar**, con el proyecto de trabajo
   (`../lf-asistente/references/proyecto.md`) como `<proyecto>`. Si la
   instalación es muy vieja o está revuelta, el mismo archivo te lleva a
   la parte **C. Reinstalar de cero**.

Si lo instaló como plugin de Claude Code, no hay nada que correr: dile
en una línea que se actualiza desde `/plugin`.

## Límites

- Lo que no se negocia sigue igual durante la actualización: nada
  del proyecto cambia sin APPLY, y nada de memoria, expediente ni
  `config.json`. Nada de LegacyForge se versiona.
- Si el paquete no trae `INSTALAR.md` (es anterior a 1.1): dile que ese
  paquete es más viejo que lo instalado y no sigas.

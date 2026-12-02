---
name: lf-memoria
description: "Guardar entre sesiones lo confirmado: sistema, negocio, ambientes, decisiones y criterio del humano. Al confirmar algo y al cerrar."
---

# lf-memoria

Solo la usa el asistente para escribir; los agentes la leen.

## Para qué

No empezar de cero cada sesión, y que el humano controle qué se
recuerda.

## Dónde

Archivos y ubicación en `../lf-asistente/references/almacenes.md`. El
humano eligió dónde vive al configurar el proyecto; puede verla, corregirla y borrarla.

## Qué se guarda

Solo lo confirmado que costó averiguar:

- Sistema: causas confirmadas, zonas frágiles, consumidores delicados,
  dependencias dinámicas difíciles de encontrar.
- Negocio: términos y reglas con su fuente, quién confirmó y si ya se le
  explicó al humano. Así el hilo de negocio enseña lo nuevo y no repite
  (lf-comunicacion).
- Entornos: fichas confirmadas, con lo que el humano alcanza en cada una
  (lectura de la base, logs, la aplicación), para pedirle a él primero
  y no volver a preguntarlo (lf-delegacion).
- Decisiones y disensos (lf-plantilla-registro).
- Sugerencias aceptadas y rechazadas, con su razón.
- Calibración: qué hipótesis fue la causa y en qué lugar iba.
- Convenciones por zona (`memoria/convenciones.md`): las de la ficha que
  el humano confirmó o corrigió, con su cita. Una corrección de estilo
  del humano se guarda aquí en ese momento, para no repetir el error.
- Criterio del humano: cómo prefiere trabajar ("quiere ver nombres de
  clase", "commits pequeños", "no tocar el módulo de nómina", "más
  técnico al explicar").

## Cómo

1. Al confirmar algo, anótalo en `pendientes.md` del expediente si lo
   hay; si no, tenlo presente para la siguiente pausa (D0).
2. Guarda cuando hay una pausa natural o al cerrar, y dile en una línea
   qué guardaste: "guardé que el folio fiscal lo genera el timbrado".
3. Si el humano corrige u olvida algo, se corrige o se borra en ese
   momento.
4. Una entrada: lo confirmado, su evidencia (cita), fecha y quién lo
   confirmó. Corta.
5. Antes de usar una entrada vieja de la zona, ten presente su fecha: el
   código pudo cambiar.

## Decide

El humano: dónde vive, qué se queda y qué se borra.

## Límites

- Nunca secretos, credenciales ni datos personales.
- Es local: nunca se versiona ni se sube al repositorio del proyecto
  (`../lf-asistente/references/almacenes.md`).
- La memoria es mapa, no evidencia: lo que guía la búsqueda se vuelve a
  comprobar si sostiene una decisión.

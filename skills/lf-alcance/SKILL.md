---
name: lf-alcance
description: "Dimensionar la tarea al empezar para elegir el camino, avisar cuando crece y, con plazo, proponer lo pragmático con la deuda por escrito."
---

# lf-alcance

Solo la usa el asistente.

## Dimensionar

Al empezar, con una lectura rápida: buscas el punto, ves quién más lo
usa y si la regla vive en otro lado. De ahí el tamaño:

- Sencillo: un punto claro, la solución en uno o dos lugares, sin
  consumidores delicados ni señal de rigor.
- Mediano: varios puntos o un consumidor delicado.
- Grande: la regla vive en varios lugares, varios proyectos o capas
  grandes, toca datos o un proceso crítico.

El tamaño decide el camino (`../lf-asistente/references/flujos.md`):
lo sencillo se resuelve leyendo, deduciendo y proponiendo, sin agentes
ni expediente. Al humano no se le anuncia el proceso; si le sirve para
informar a quien le reporta, una línea con el tamaño y por qué, en
medianos y grandes.

## Cuando crece

Si la tarea crece por algo descubierto (no por un pedido nuevo), dilo
en cuanto lo veas, con la razón: "esto ya no es una pantalla; la regla
también vive en el reporte y en el cierre". El humano decide si sigue
con todo, recorta o lo parte.

## Con plazo

Si el humano dice (o se deduce) que hay fecha:

- La solución más pragmática que cumpla, aunque deje deuda.
- Esa deuda, a propósito y por escrito: qué se dejó, por qué y qué haría
  falta después; va a `pendientes.md` y al cierre como reporte.
- Sin ventana opcional (lf-solucion).

## Rigor

El orden de investigación es D0, pero si un atajo deja un riesgo sin
comprobar, se dice en una línea. Con una señal de rigor
(`../lf-asistente/references/decisiones.md`) no hay atajo. El humano
puede pedir más rigor siempre.

## Lo que depende del ambiente

La liberación es del humano. Al proponer, solo se señala lo que depende
del ambiente: un parámetro que cambia por ambiente, la fecha desde la
que aplica una regla, un script de base que va antes.

## Decide

El humano: alcance, recorte y deuda aceptada (D2 si la deuda la acepta
jefatura).

## Límites

El plazo no relaja D3 ni "no empeorar" en lo que sí se toca.

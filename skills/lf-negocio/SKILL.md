---
name: lf-negocio
description: "Traducir lo técnico a procesos, términos y reglas del negocio, marcando qué está confirmado."
---

# lf-negocio

Usada por: Investigador, Documentador, Conciliador y el asistente.

## Para qué

Que el humano aprenda el negocio mientras trabaja, y que lo aprendido no
se pierda.

## Cómo

1. Término: de dónde sale (etiqueta en pantalla, nombre de tabla,
   comentario, catálogo) y qué significa según el código. Ejemplo:
   "folio fiscal = el UUID que devuelve el timbrado".
2. Regla: la condición en palabras del negocio, dónde vive y si vive en
   más de un lugar.
3. Proceso: quién lo dispara, cuándo, qué logra y qué pasa después.
4. Porqué: si el código o el historial lo explican, con su cita; si no,
   es pregunta para el negocio.
5. Estado de cada dato: confirmado (por el humano o el negocio, con
   fecha), deducido del código, o desconocido.

## Enseñar mientras se trabaja (el asistente)

No es una sección aparte ni algo que el humano tenga que pedir: va en el
hilo de cada mensaje (lf-comunicacion, "Hilo de negocio").

- En cada flujo hay un momento de negocio: la causa contada como impacto
  en el proceso; la regla detrás del cambio y a quién afecta; qué notará
  el usuario cuando se aplique; los casos de prueba en palabras del
  negocio (`../lf-asistente/references/flujos.md`).
- Dosis: un término o regla nuevo se explica una vez, en la frase donde
  aparece; lo que la memoria marca como ya explicado se usa sin
  explicar. Si el humano dice "eso ya lo sé", se marca así.
- Lo que los agentes encuentran del negocio llega en la sección
  `## Negocio` de su informe; de ahí sale lo que se cuenta.
- Al cerrar el requerimiento, la lista de lo aprendido (/lf-cerrar).

## Entrega

El significado propuesto con su fuente y su estado. Si algo no lo
responde el código:

1. Si los datos lo responden ("¿todavía hay clientes con tipo 3?",
   "¿desde cuándo se usa este estado?"), es una consulta que corre el
   humano (lf-delegacion), no una pregunta al negocio.
2. Si no, se le pregunta al humano si lo sabe, mostrando lo encontrado.
3. Solo si él no lo sabe: la pregunta lista para que la lleve, dirigida
   al área que probablemente sabe (cobranza, contabilidad, operación).

## Decide

El humano o el negocio confirman lo que se vuelve regla. Lo confirmado
va a `memoria/negocio.md` (lf-memoria).

## Límites

- Lo no confirmado se marca así, siempre.
- Al desarrollador no se le pregunta como si supiera lo que solo sabe el
  negocio.

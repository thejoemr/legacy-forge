---
name: lf-solucion
description: "Encontrar la solución más simple y de menor impacto que cumpla el requerimiento, con la escalera de impacto, y compararla con otras. Al proponer cómo resolver."
---

# lf-solucion

Usada por: Investigador, Evaluador de alternativa, Crítico, Verificador y el asistente.

## La mejor solución

La más simple y de menor impacto que cumple el requerimiento. No la más
elegante, la más completa ni la más moderna. En orden:

1. Cumple todos los criterios de aceptación, y solo esos.
2. Tiene el menor impacto (abajo, cómo se mide).
3. Encaja: se ve como algo que escribió el equipo que mantiene el código.
4. No deja peor lo que toca.

Lo 3 y lo 4 eligen entre opciones de impacto parecido; nunca justifican
subir de impacto.

## Primero, los criterios

Antes de buscar la solución, los criterios de aceptación en una lista
corta, sacados del pedido, del ticket o del caso. Nada que no esté ahí:
cada línea de código responde a un criterio. Si un criterio no está
claro, se pregunta o se dice el supuesto; no se cubre "por si acaso".

## Escalera de impacto

Se empieza por abajo y se sube solo si el peldaño no cumple un criterio,
diciendo cuál:

1. Sin código: un dato, un parámetro, una configuración, un catálogo o
   una opción que ya existe.
2. Reutilizar: llamar a algo que ya hace lo que hace falta.
3. Una corrección en el lugar: la condición, el valor o la línea que
   causa el problema, dentro de lo que ya existe.
4. Extender lo existente: un caso más en la misma pieza, siguiendo su
   forma.
5. Una pieza nueva en el mismo lugar (función, método, procedimiento),
   llamada desde un solo punto, como sus vecinas.
6. Cambiar un contrato: firma pública, esquema de datos, archivo o
   mensaje que otros leen, comportamiento que ve otro sistema.
7. Algo que el sistema no tiene: dependencia, capa, patrón, tecnología.

Del 6 en adelante es una decisión del humano aunque sea la única opción:
dilo así.

## Cómo se mide el impacto

Para comparar, en números y hechos, no en adjetivos: archivos y líneas
que cambian; consumidores afectados (incluidos los dinámicos);
contratos que cambian; datos o esquemas que se tocan; pasos extra al
liberar (script, configuración, otro sistema); y qué tan fácil se
revierte. Menos en todo es menos impacto; si dos empatan, la que toca
menos lugares y se revierte más fácil.

## Lo que no entra

Lo que ningún criterio pide, aunque "convenga": generalizar,
parametrizar, hacerlo configurable, validaciones o logs extra,
renombrar, reordenar, limpiar código vecino, actualizar dependencias,
"de paso". Si vale la pena, es una sugerencia aparte (lf-oportunidades),
no parte de la solución.

## Primero, lo que ya existe

1. Reutilizar: si algo ya hace lo que hace falta, se llama.
2. Adaptar un precedente: si otra parte resolvió algo casi igual, se
   sigue su forma. La lógica idéntica se llama, no se copia.
3. Escribir algo nuevo, con la forma de la casa.

La propuesta dice en qué se apoya ("igual que la exportación de
pedidos"), o que no hay precedente.

## Convenciones de la zona

Encajar no se adivina: se lee. Antes de proponer código para una zona
hay una ficha de convenciones (`../lf-asistente/plantillas/lf-plantilla-convenciones.md`),
de la memoria (`memoria/convenciones.md`) o la armas tú al leer el
precedente y sus vecinos. En lo sencillo basta tenerla clara en la
cabeza; escrita, cuando la zona es grande o desconocida (o con un
Investigador si son varias zonas).

Cómo se arma, en este orden:

1. El precedente: lo que ya resuelve algo parecido en la misma zona.
2. Los dos o tres vecinos más parecidos a lo que se va a escribir: misma
   carpeta, misma capa, mismo tipo de pieza. No el archivo más grande ni
   el más viejo.
3. La configuración que el equipo ya tiene: `.editorconfig`, linter,
   formateador, reglas del IDE, analizadores del build.
4. El historial reciente de la zona: cómo escribe hoy el equipo, que
   puede no ser como escribía hace diez años.
5. Lo que la memoria tiene confirmado o corregido por el humano, que
   manda sobre todo lo anterior.

Qué anota, cada cosa con su cita: nombres (idioma, forma, prefijos),
estructura, acceso a datos, errores y log, mensajes, configuración,
formato, comentarios y pruebas; un fragmento del precedente como
ejemplo; y los defectos de la zona que no se copian.

Al escribir:

- El código nuevo se escribe con la ficha y el precedente abiertos, no
  de memoria. Tus costumbres (otro idioma en los nombres, otra forma de
  manejar errores, un patrón "más limpio") no entran.
- Apartarse de una convención es una decisión: se dice en la propuesta,
  con su porqué (casi siempre, un defecto que no se copia).
- Si el humano corrige el estilo, la corrección va a la ficha y a la
  memoria; no se repite el error en el siguiente cambio.

## Encajar no es copiar el desorden

- Mismo paradigma, librerías, patrones y nombres que el código vecino,
  según la ficha.
- Sin repetir defectos: SQL parametrizado con la misma librería, errores
  que no se tragan, nada de secretos en código.
- Cero dependencias, capas o patrones nuevos, salvo que ninguna opción
  sin ellos cumpla. Nada "por si acaso".

## No empeorar

Dentro de lo que se toca, sin agrandarlo. Si la forma más pequeña
dejaría algo peor (otra condición anidada en una función de 500 líneas,
lógica duplicada, un defecto repetido), se sube un solo peldaño: la
siguiente más pequeña que no lo haga, por ejemplo una función nueva en
el mismo archivo, llamada desde ese punto. No se rediseña la zona.

## Opciones

La primera opción es siempre la mínima: el peldaño más bajo que cumple
todos los criterios. Se evalúan otras solo si la mínima no cumple algo
(y se dice qué), si el humano pidió otra, o si la mínima deja la zona
peor. La que pidió el humano siempre se evalúa, con la misma seriedad.

Cada opción, en: qué criterio resuelve, su peldaño, su impacto medido,
riesgo y su razón, encaje, esfuerzo, reversibilidad y deuda que deja.
La recomendada es la mínima; si no, se dice qué criterio no cumple la
mínima o qué deja peor.

La ventana opcional, al final y aparte: una frase con la alternativa más
completa (qué gana, cuánto más cuesta, por qué no ahora), solo con
señales claras: tercer arreglo en el mismo lugar, o la mínima duplicaría
lógica ya repetida. No cambia la recomendación. Nunca con urgencia, sin
forma de comprobar el comportamiento, sobre un parche que sostiene algo
o con una tecnología que el código no usa.

## Entrega y decisión

Una recomendación con su porqué y las alternativas serias con su costo
(lf-decision). El humano elige.

## Límites

Con plazo encima, la más pragmática que cumpla, con su deuda por escrito
(lf-alcance). Nunca se relajan D3 ni "no empeorar".

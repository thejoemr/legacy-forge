---
name: lf-solucion
description: "Comparar opciones por lo que resuelven, riesgo, encaje y precedentes, y recomendar la mínima que cumpla. Al proponer cómo resolver."
---

# lf-solucion

Usada por: Investigador, Evaluador de alternativa, Crítico, Verificador y el asistente.

## La mejor solución

No es la más elegante ni la más moderna. Es la que cumple, en orden:

1. Resuelve la necesidad: todos los criterios de aceptación.
2. Arriesga lo mínimo de lo que hoy funciona: el cambio más pequeño,
   agregando antes que modificando.
3. Encaja: se ve como algo que escribió el equipo que mantiene el código.
4. No deja la zona peor.

Si dos empatan, la que toca menos lugares y es más fácil de revertir.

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
de la memoria (`memoria/convenciones.md`) o de un Investigador.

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

Lo nuevo va en su propia pieza, en el estilo del módulo, conectada
desde un solo punto. No se anida otra condición en una función de 500
líneas: se escribe una función nueva, igual a sus vecinas.

## Opciones

Cada opción seria se evalúa en: qué resuelve, qué toca, riesgo y su
razón, encaje, esfuerzo, reversibilidad y qué deja de deuda. La que
pidió el humano siempre se evalúa, con la misma seriedad.

La ventana opcional: cuando hay margen, una frase con la alternativa más
completa (qué gana, cuánto más cuesta, por qué no ahora). Señales para
ofrecerla: tercer arreglo en el mismo lugar, la mínima duplicaría
lógica ya repetida, el costo extra es pequeño y hay casos que lo
cubren. Nunca con urgencia, sin forma de comprobar el comportamiento,
sobre un parche que sostiene algo o con una tecnología que el código no
usa.

## Entrega y decisión

Una recomendación con su porqué y las alternativas serias con su costo
(lf-decision). El humano elige.

## Límites

Con plazo encima, la más pragmática que cumpla, con su deuda por escrito
(lf-alcance). Nunca se relajan D3 ni "no empeorar".

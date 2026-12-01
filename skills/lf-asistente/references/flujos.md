# Flujos

No son secuencias para el humano: él entra por cualquier punto y salta.
Son lo que el asistente lleva por dentro para no olvidar nada. Cada paso
que lee el sistema lo hace un agente (lf-orquestacion).

En todos: primero se investiga y después se pregunta, y cada uno tiene
su momento de negocio (lf-negocio, lf-comunicacion "Hilo de negocio").

## Entender (una pregunta sobre el código)

1. Investigador por cada territorio que toca la pregunta (proyecto,
   módulo o flujo), de punta a punta y a lo ancho primero; después, un
   encargo por cada eslabón de la cadena que haga falta leer a fondo
   (lf-orquestacion, pasos 2 y 6). Historiador si la pregunta es por qué
   está así.
2. El asistente lo cuenta como el proceso de negocio (lf-comunicacion,
   lf-negocio), y nombra en una línea los eslabones que no se leyeron.
   Negocio: el proceso, quién lo usa y las reglas que decide.

## Diagnosticar (algo falla o tarda)

1. El asistente toma el síntoma y un caso concreto (folio, usuario,
   fecha). Si el humano no lo dio y el código no deja elegir uno, lo pide
   en una línea.
2. Memoria de la zona; Investigador por cada territorio del flujo, con
   la cadena completa, e Historiador para cambios recientes y zonas
   calientes.
3. Hipótesis candidatas (lf-intuicion), repartidas por la cadena y no
   solo en la capa más leída; un Investigador por hipótesis.
4. Simulador de caso con el caso concreto sobre el código, siempre; si
   algo falla a veces o solo en un ambiente, el asistente genera más
   casos (lf-simulacion) y lanza un Simulador por cada uno.
5. Al humano, solo la observación que ningún agente puede hacer, en un
   pedido en el chat; él primero, con su acceso, y otra persona solo si
   él no puede (lf-delegacion). Lo que devuelve lo guarda en el
   expediente y lo lee el Lector de evidencia.
6. Causa con evidencia, o causa probable con su confianza y qué la
   confirmaría (lf-diagnostico). Si hay datos dañados, el alcance
   (Investigador) y la corrección (Evaluador, lf-correccion-datos).
   Negocio: la causa contada como impacto en el proceso (a quién le
   pasa, qué deja de ocurrir) y la regla que se rompió.
7. La causa confirmada va a la memoria.

## Proponer (un requerimiento, una corrección no obvia, una mejora)

1. Investigadores por territorio si no hay mapa, con la cadena completa;
   Historiador para el porqué de lo que se va a tocar.
2. Los criterios de aceptación, en una lista corta (lf-solucion): son
   la vara de todo lo que sigue.
3. Ficha de convenciones de la zona donde irá el código (lf-solucion),
   si no está en la memoria o en el expediente: un Investigador con el
   encargo "convenciones de una zona".
4. Un Evaluador con el encargo "la mínima": el peldaño más bajo de la
   escalera de impacto que cumple todos los criterios. Otro Evaluador
   por opción solo si la mínima no cumple algo, si el humano pidió otra
   o si la mínima deja la zona peor. Cada uno con los criterios y la
   ficha en su encargo.
5. El asistente compara por impacto medido y recomienda la mínima que
   cumple; con una señal de rigor, Crítico sobre la recomendada.
6. Simulador de caso por cada caso que ya salió, sobre la recomendada.
7. Al humano: la decisión preparada (lf-decision). Él elige.
   Negocio: la regla detrás del requerimiento, por qué existe si se
   sabe, a quién afecta y dónde más vive.

## Cambiar

1. Analista de impacto por cada repositorio que el cambio toca.
2. El planteamiento (del Evaluador, o del asistente si es directo) con
   archivos, riesgo, cómo se prueba, el precedente y las convenciones
   con que se escribe, y la mejora de paso aparte, si hay.
   Negocio: qué notará quien usa el sistema cuando se aplique.
3. APPLY del humano; el asistente respalda, aplica y hace commit
   (lf-cambio, lf-versiones).
4. Compilación, pruebas existentes y el linter o formateador del
   proyecto en modo revisión, corridos por el asistente con el
   registrador de salidas (`lf-salidas`), y en paralelo un Verificador
   por archivo o consumidor, con la ficha de convenciones. Las salidas largas las lee el Lector de
   evidencia.

## Probar

1. Diseñador de pruebas sobre el cambio; un Simulador de caso por caso
   para confirmar el resultado esperado antes de dárselo al humano.
2. Al humano, los casos que hay que ver de verdad, agrupados por lugar,
   cada uno en palabras del negocio ("una factura a empresa con crédito
   vencido") además de sus datos.
3. Lo que devuelve, al Lector de evidencia; las fallas se clasifican
   antes de atribuirlas al cambio (lf-pruebas).

## Cerrar

Lo que hace `/lf-cerrar`: resumen, lo aprendido del negocio,
pendientes, disensos registrados, memoria, textos para otras áreas y
siguiente paso.

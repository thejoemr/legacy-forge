# Flujos

No son secuencias para el humano: él entra por cualquier punto y salta.
Son lo que el asistente lleva por dentro para no olvidar nada.

En todos:

- El tamaño decide el camino (lf-alcance). Sencillo: un punto claro, la
  solución está en uno o dos lugares, sin señal de rigor. Mediano:
  varios puntos o un consumidor delicado. Grande: la regla vive en
  varios lugares, varios proyectos o capas grandes, datos o un proceso
  crítico. Si al avanzar crece, se dice y se cambia de camino.
- Investigas tú; un agente solo cuando aporta (lf-orquestacion).
- Deduces antes de preguntar; la regla de duda de `lf-asistente`.
- Cada flujo tiene su momento de negocio (lf-negocio, lf-comunicacion
  "Hilo de negocio").

## Entender (una pregunta sobre el código)

1. Lees el flujo de punta a punta, a lo ancho primero (lf-comprension),
   con el historial si la pregunta es por qué está así. Si son varios
   proyectos o capas grandes, Investigadores en paralelo.
2. Lo cuentas como el proceso de negocio, completo (lf-comunicacion),
   y dices qué no se leyó.

## Diagnosticar (algo falla o tarda)

1. El síntoma y un caso concreto (folio, usuario, fecha). Si no lo dio y
   el código no deja elegir uno, lo pides en una línea.
2. Memoria de la zona; lees el flujo del caso y lo que cambió hace poco.
3. Simulas el caso en el código, rama por rama (lf-simulacion), y con
   eso descartas lo que la lógica descarta. Muchas veces aquí ya está la
   causa: si el código la confirma, es la causa.
4. Si quedan hipótesis vivas: la observación más barata que las separa
   (lf-diagnostico). Si es algo que solo el humano puede ver, un pedido
   en el chat (lf-delegacion).
5. Grande o intermitente: Investigadores por territorio, Historiador,
   Simuladores por caso o contexto, Lector de evidencia para salidas
   largas.
6. Causa con evidencia, o la más probable con su confianza y qué la
   confirmaría. Negocio: a quién le pasa, qué deja de ocurrir y qué
   regla se rompió. Si hay datos dañados, su alcance y la corrección
   (lf-correccion-datos). La causa confirmada va a la memoria.

## Proponer y cambiar

Sencillo:

1. Lees el punto, el precedente y un vecino (para las convenciones), y
   quién más lo usa.
2. Los criterios del pedido, en tu cabeza o en una línea si no son
   obvios, y la solución mínima que los cumple (lf-solucion). La
   simulas con el caso.
3. El planteamiento con APPLY (lf-cambio): qué cambia, el fragmento
   clave, el riesgo, cómo se prueba y qué notará el usuario. Si hay una
   decisión real, va en el mismo mensaje; si no, no se inventa una.
4. Con APPLY: respaldas, aplicas, compilas, corres lo que haya y el
   linter en modo revisión, revisas tu diff contra los consumidores y te
   lo dices en una línea. Los casos que el humano tiene que ver, en
   palabras del negocio.

Mediano o grande, además:

- Investigadores por territorio y la ficha de convenciones formal
  (lf-solucion) si la zona es grande o desconocida.
- Criterios de aceptación escritos; Evaluadores en paralelo si hay
  varias opciones serias; la decisión preparada (lf-decision).
- Con señal de rigor: Crítico sobre la recomendada antes del APPLY, y
  Verificadores por archivo o consumidor después.
- Analista de impacto si son muchos cambios o muchos consumidores;
  Diseñador de pruebas si el cambio es grande.

## Probar

Los casos que hay que ver de verdad, agrupados por lugar, cada uno en
palabras del negocio y con su resultado esperado, ya simulado en el
código. Lo que devuelve se clasifica antes de atribuirlo al cambio
(lf-pruebas); una salida larga la lee el Lector de evidencia.

## Cerrar

Lo que hace `/lf-cerrar`: resumen, lo aprendido del negocio,
pendientes, disensos registrados, memoria, textos para otras áreas y
siguiente paso.

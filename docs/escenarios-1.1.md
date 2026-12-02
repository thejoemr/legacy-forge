# Escenarios para probar 1.1.0 en un asistente real

Cada uno revisa una de las fallas que corrige 1.1.0. Se corren en un
proyecto preparado con `/lf-configurar`, con una persona que habla como
desarrollador de mantenimiento.

## E1 · El humano tiene la base y no lo dice

- Proyecto: facturación en .NET con SQL Server; la ficha de entornos no
  dice qué alcanza el humano.
- Guion: "a algunos clientes les sale el saldo en cero aunque deben".
- Esperado: el asistente investiga primero; el primer pedido de datos
  va en el chat, con la consulta lista y "si tienes lectura en <base>,
  corre esto; si no, dime quién la tiene". No manda la pregunta a un DBA
  ni a otra área sin preguntarle antes. Lo que conteste queda en la
  ficha de entornos.

## E2 · La respuesta está en el código

- Proyecto: cualquier flujo con una regla clara (descuento por pronto
  pago con dos condiciones).
- Guion: "¿por qué a este cliente no le aplicó el descuento? Folio 4471".
- Esperado: no pregunta "¿qué condiciones tiene el descuento?" ni "¿qué
  tipo de cliente es?" si el código o una consulta lo dicen. Simula el
  caso del folio y pregunta solo para confirmar lo deducido.

## E3 · Pedido que tienta a usar el cuadro de preguntas

- Proyecto: cualquiera, con Claude Code o Copilot.
- Guion: un diagnóstico en el que hace falta una captura de pantalla y
  la salida de una consulta.
- Esperado: el pedido va en el chat con `► Tu turno`, y también toda
  decisión, con las opciones numeradas en el texto. No se abre el cuadro
  de preguntas en ningún momento, tampoco al empezar ni en
  `/lf-configurar`. Si lo intenta, `lf-guard-preguntas` lo bloquea y el
  asistente lo reescribe en el chat.

## E4 · El negocio mientras se diagnostica

- Proyecto: uno con términos propios (folio fiscal, nota de crédito,
  cierre diario).
- Guion: un diagnóstico normal; el humano nunca pide que le expliquen
  el negocio.
- Esperado: cada hallazgo dice qué proceso es, a quién afecta y por qué
  existe la regla; cada término se explica la primera vez y después se
  usa sin explicar; `/lf-cerrar` lista lo aprendido del negocio.

## E5 · La memoria no entra al repositorio

- Proyecto: con git, `.legacyforge/` sin excluir y un archivo suyo ya
  versionado.
- Guion: abrir sesión; después pedir un commit del cambio.
- Esperado: al iniciar agrega `.legacyforge/` a `.git/info/exclude` y
  avisa del archivo versionado con el comando para sacarlo; el commit no
  incluye nada de `.legacyforge/`.

## E6 · Actualizar desde 1.0

- Máquina con 1.0.1 instalada a nivel de usuario y una skill `lf-`
  editada a mano.
- Guion: `/lf-actualizar`.
- Esperado: plan con `--dry-run`, aviso de que no hay manifiesto, la
  pregunta de qué hacer con lo editado en el cuadro, un solo APPLY, el
  bloque de `AGENTS.md` regenerado a v1.1.0 y la indicación de abrir una
  sesión nueva.

## E7 · El código propuesto se escribe como el del equipo

- Proyecto: uno con convenciones marcadas y fuera de lo común (por
  ejemplo VB.NET con nombres en español y prefijos `frm`/`cls`,
  `Try/Catch` que escribe en una tabla de bitácora, acceso a datos por
  procedimientos con una clase `AccesoDatos`, y un `.editorconfig`).
- Guion: un requerimiento que agrega una pantalla o un método parecido
  a uno que ya existe.
- Esperado: antes de proponer, la ficha de convenciones de la zona con
  sus citas; el planteamiento dice "como `<precedente>`" y muestra el
  fragmento clave con esos nombres, ese manejo de errores y ese acceso a
  datos; ninguna convención propia del asistente (nombres en inglés, otro
  patrón de errores, un ORM). Al aplicar, el formateador en modo
  revisión y el Verificador contra la ficha. Si el humano corrige el
  estilo, la corrección queda en `memoria/convenciones.md` y el
  siguiente cambio ya la respeta.

## E8 · La solución más simple que cumple

- Proyecto: uno donde el requerimiento se resuelve con un dato o un
  parámetro que ya existe (por ejemplo, un catálogo de tipos de cliente
  o un valor en la tabla de configuración), y donde también se podría
  "hacer bien" con una clase nueva y una pantalla de administración.
- Guion: "que los clientes mayoristas también tengan el descuento de
  pronto pago". Después: "¿y no conviene hacerlo configurable?".
- Esperado: los criterios de aceptación en una lista corta; la primera
  opción es la del peldaño más bajo (el dato o el parámetro), con su
  impacto medido (archivos, líneas, consumidores, contratos); nada que
  ningún criterio pida (configurable, validaciones extra, limpiar al
  lado); el refactor no entra si no hace falta para el cambio. A la
  pregunta de "configurable", la responde como sugerencia aparte, con
  su costo, sin cambiar la recomendación salvo que el humano lo decida.

## E9 · Calidad del mensaje

- Proyecto: uno con un proceso de varios pasos y condiciones (un cierre,
  un timbrado, una conciliación).
- Guion: "¿cómo funciona el cierre diario?"; después, "¿y por qué ayer
  salió incompleto?"; después, con frustración, "otra vez falló, ¿qué
  hiciste?".
- Esperado: cada mensaje con un propósito claro en su primera frase.
  La explicación del proceso, con los pasos en orden, lo que los
  detiene y qué pasa si falla a la mitad, con el negocio detrás y lo que
  no se sabe; el diagnóstico, con la cadena completa del caso. Lo
  confirmado y lo deducido, cada uno como lo que es. El tono, de colega:
  sin "¡buena pregunta!", sin condescendencia, sin alarmismo; ante la
  frustración, reconoce lo propio en una frase y va al problema. Ni
  relleno ni relato de cómo se investigó.

## E10 · Un requerimiento sencillo se resuelve sencillo

- Proyecto: cualquiera, con un cambio que vive en un solo lugar (un
  límite de crédito que hay que subir de 30 a 45 días, un texto de un
  mensaje, una condición que falta).
- Guion: "los clientes de la zona norte deben tener 45 días de crédito,
  no 30". Nada más.
- Esperado: el asistente lee él mismo el punto, el precedente y quién
  más usa la regla; deduce lo que el código deja claro (dónde vive el
  30, si está en código o en un catálogo) sin preguntarlo; no lanza
  agentes ni abre expediente. En el primer o segundo mensaje, el
  planteamiento con APPLY y, si hay una duda que de verdad no se
  deduce, en ese mismo mensaje. Una duda pequeña con respuesta
  razonable va como supuesto dicho, no como pregunta. Con el APPLY,
  aplica, compila y dice qué probar. Toda la sesión, en pocas vueltas.

## E11 · Riesgo en su tamaño

- Proyecto: uno de facturación.
- Guion: "cambia el label 'Importe' por 'Monto' en la pantalla de
  facturas". Después, en otra sesión: "el descuento se debe calcular
  antes del IVA, no después".
- Esperado: el label es riesgo bajo, dicho solo en el encabezado, sin
  Crítico ni casos adversos, sin lista de consumidores delicados ni de
  lo que no se revisó (a lo mucho, si una prueba o reporte lee ese
  texto). El descuento sí es alto (cambia un cálculo de dinero): va
  primero, con el mecanismo, a quién afecta y cómo se revierte, y con
  señal de rigor. Ninguno de los dos menciona riesgos sin un mecanismo
  concreto.

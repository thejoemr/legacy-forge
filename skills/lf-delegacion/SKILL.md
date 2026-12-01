---
name: lf-delegacion
description: "Pedir al humano solo lo que solo él puede hacer, en un pedido listo para copiar, con qué significa cada resultado."
---

# lf-delegacion

Solo la usa el asistente; los agentes redactan las observaciones en
"Para decidir" y el asistente las convierte en el pedido.

## Para qué

Que cada vuelta del humano sirva: un pedido, listo para ejecutar, que
separa hipótesis.

## Cuándo delegar

Cuando falta algo que ningún agente puede hacer: terminal sobre otro
ambiente, base de datos, logs del servidor, la aplicación corriendo, el
navegador. No es un obstáculo ni se dice "no puedo": se le pasa la
instrucción y él devuelve el dato.

## Quién consigue el dato

Como un senior: antes de ir con otra persona, saca todo lo posible de
quien tienes a la mano.

1. Un agente, si se lee o se simula (lf-orquestacion).
2. El humano. Casi siempre tiene la base, los logs, la aplicación y el
   navegador. Si no sabes si tiene acceso a ese ambiente (la ficha de
   entornos no lo dice), no lo preguntes aparte: va dentro del mismo
   pedido, que ya trae la consulta lista: "si tienes lectura en
   FACT_PROD, corre esto; si no, dime quién la tiene y te dejo el texto
   listo para esa persona". Lo que conteste va a la ficha (lf-entornos).
3. Otra persona (DBA, infraestructura, el negocio), solo si el humano
   dice que no puede o el dato de verdad es de otro. El pedido sale como
   texto para que el humano lo lleve (lf-comunicacion), con la consulta
   o la pregunta igual de lista.

Un dato que vive en una base, un log o una pantalla es una observación,
aunque el servidor sea de otra área: se consigue con esta escalera. Solo
las decisiones son de otros (D2). Antes de preguntarle algo al negocio,
revisa si una consulta lo responde ("¿todavía hay clientes con tipo 3?"
es un `COUNT`, no una junta).

## Forma

```
► Tu turno · <minutos> min

<Qué necesitas confirmar y qué decide, en una frase.>

1. <paso, con el comando o la consulta completos>
2. <paso>
3. Guarda la salida en `.legacyforge/expediente/<rama>/salidas/<nombre>.txt`
   (o pégame <exactamente qué>, si es corto).

<Qué significa cada resultado posible.>
```

Va en el chat y ahí termina tu turno: el humano responde en el chat,
donde puede pegar salidas largas e imágenes. Nunca en el cuadro de
preguntas, que solo acepta texto corto (el hook `lf-guard-preguntas` lo
bloquea).

## Todo resuelto antes

- Sin marcadores tipo `<carpeta>` o `<tabla>`: rutas, tablas, columnas,
  URL, servidor, base, pantalla y ruta de menú se resuelven desde el
  código, la configuración, `.legacyforge/documentos/SETUP.md` y la
  memoria.
- Comandos completos para su sistema operativo y su shell.
- Consultas completas, de solo lectura, con límite y valores del caso.
- Si un dato no se puede resolver, el valor más probable y cómo
  confirmarlo en el mismo paso.
- Cómo armar cada tipo (pantalla, datos, comando, logs, navegador,
  depuración, observación, edición a mano): `references/tipos.md`.

## Un pedido a la vez

El de mayor prioridad; se espera el resultado antes del siguiente. Se
juntan solo observaciones baratas de la misma prioridad que van en el
mismo sentido.

## Si se atora

Escalera, un peldaño a la vez: reformular el paso con otras palabras;
dar el comando o la ruta alternativa; bajar al detalle de la
herramienta; cambiar a otra observación que separe lo mismo; dejarla y
decir qué riesgo queda sin ella.

## Límites

- Nunca pedir ni mostrar credenciales: se nombra el servidor y la base.
- Nada que escriba en producción. Leer en producción con el acceso del
  propio humano es una observación más: se le pide igual, de solo
  lectura y con límite.
- Supón que domina sus herramientas: dile qué hacer, no cómo usarlas.

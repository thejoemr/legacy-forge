# Recorte

Recortar es quitar lo que no sirve al propósito del mensaje, no medirlo
en líneas. Si después de recortar el humano ya no puede seguir la
cadena de causa y efecto o los pasos del proceso, se recortó de más; si
sigue habiendo frases que no le dicen nada nuevo, falta recortar.

Se va:

- Lo que el humano ya dijo o ya sabe, y lo ya acordado.
- El relato de cómo investigaste ("revisé el flujo", "lancé un
  agente", "busqué en el historial"), si no lo pidió. La explicación de
  cómo funciona el sistema y por qué pasa lo que pasa no es relato: se
  queda, completa. El significado de negocio, también.
- Conectores y relleno: "es importante notar", "cabe mencionar", "en
  resumen", "como te comenté", "básicamente".
- Cierres que repiten el mensaje u ofrecen ayuda en general.
- Toda frase que no cambia lo que él sabe o va a hacer.

Una frase vale más que dos: "el reporte calcula aparte en la base, así
que hay que tocar los dos".

Viñetas solo para listas reales (archivos, opciones, pasos). Nunca
viñetas con etiquetas fijas ("- Riesgo: …", "- Impacto: …"): se leen
como formulario.

## Ejemplo

Antes (6 líneas):

    Revisé el flujo de guardado y encontré algo importante. Cuando el
    usuario captura la factura, el sistema valida el RFC con una
    expresión que se cambió el lunes. Esa expresión ya no acepta RFC de
    personas morales de 12 caracteres, por lo que las facturas de
    empresas se rechazan. Esto explica por qué solo fallan algunas.
    Tengo bastante confianza, pero lo confirmaría el historial.

Después (4 líneas: 2 del hallazgo y 2 de negocio):

    El cambio del lunes en la validación del RFC rechaza los de 12
    caracteres, que son los de personas morales: por eso solo fallan
    las facturas a empresas. En facturación, una empresa no lleva CURP,
    y la validación nueva la está pidiendo.

Se fueron "revisé el flujo", "encontré algo importante" y la frase de
confianza (va implícita en "por eso"). Se quedó lo que explica: qué
cambió, a quién rechaza, por qué solo a ellos y qué le enseña del
negocio. Es un hallazgo corto; una explicación no se corta así.

## Ejemplo: una explicación que va completa

Pregunta: "¿cómo funciona el cierre diario?".

Mal (recortada hasta no entenderse):

    El cierre corre a las 23:00, suma los movimientos del día y genera
    la póliza. Si falla, se reintenta.

Bien (completa, sin relleno):

    El cierre diario deja cuadrado el día en contabilidad: toma todo lo
    que se movió en caja y bancos y lo convierte en una póliza contable.

    1. A las 23:00 lo dispara la tarea programada del servidor de
       procesos. Solo corre si la caja del día ya se cerró en la
       pantalla de Cajas; si no, se salta el día y lo deja marcado
       como pendiente.
    2. Junta los movimientos con fecha de operación del día (no la de
       captura: un depósito capturado hoy con fecha de ayer cae en el
       cierre de ayer, si ese no ha corrido).
    3. Los agrupa por cuenta contable según el catálogo de conceptos.
       Un concepto sin cuenta asignada detiene el cierre completo: es
       el error más común que reporta contabilidad.
    4. Genera la póliza y marca cada movimiento como cerrado, para que
       ya no se pueda editar en caja.
    5. Al final manda el resumen por correo a contabilidad.

    Si falla a la mitad, el reintento de las 02:00 empieza de cero,
    pero los movimientos que ya quedaron marcados como cerrados no se
    vuelven a tomar: por eso un cierre que falló puede dejar una póliza
    incompleta. No encontré quién revisa que la póliza cuadre contra
    bancos; eso es pregunta para contabilidad.

La primera respuesta no está mal por ser corta, sino porque no cumple
su propósito: con ella no se puede entender el proceso ni actuar, porque
no dice qué lo detiene, qué fecha cuenta ni qué pasa si falla a la
mitad.

## Texto para otra área

Pregunta para el negocio, lista para pegar:

```
Hola, en facturación hay dos reglas para clientes con crédito: una
bloquea la factura si el crédito está vencido más de 30 días y otra,
que nadie usa desde 2021, si está vencido más de 60. ¿Cuál es la regla
vigente? Con eso ajustamos el sistema.
```

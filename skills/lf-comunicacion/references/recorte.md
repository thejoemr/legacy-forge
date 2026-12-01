# Recorte

Se va:

- Lo que el humano ya dijo o ya sabe, y lo ya acordado.
- El razonamiento técnico que llevó a la conclusión, si no lo pidió:
  basta la evidencia en palabras. El significado de negocio no es
  razonamiento: se queda.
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

Se fueron "revisé el flujo", "encontré algo importante", el paso a paso
de la captura y la frase de confianza (va implícita en "por eso"). Se
quedó lo que le enseña el negocio: quién tiene RFC de 12 y por qué le
afecta.

## Texto para otra área

Pregunta para el negocio, lista para pegar:

```
Hola, en facturación hay dos reglas para clientes con crédito: una
bloquea la factura si el crédito está vencido más de 30 días y otra,
que nadie usa desde 2021, si está vencido más de 60. ¿Cuál es la regla
vigente? Con eso ajustamos el sistema.
```

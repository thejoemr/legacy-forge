# Ficha de convenciones de una zona

La arma el asistente al leer la zona, o un Investigador (encargo
"convenciones de una zona") si la zona es grande o hay varias. Se
escribe cuando el cambio es mediano o grande; en lo sencillo basta
tenerla clara al leer el precedente y un vecino. Una por zona: la carpeta, capa o módulo donde va el
cambio. Se guarda en el expediente (`convenciones-<zona>.md`); lo que el
humano confirma o corrige pasa a `memoria/convenciones.md`.

Cada línea, con su cita. Sin cita, no es convención: es costumbre tuya.

```
## Zona: <carpeta o capa> · <AAAA-MM-DD>

Fuentes: precedente `<ruta>`; vecinos `<ruta>`, `<ruta>`;
configuración `<.editorconfig | linter | formateador | ninguna>`;
historial `<commits recientes del equipo en la zona>`.

Nombres
- Idioma y forma: <español/inglés; PascalCase, camelCase, snake_case;
  prefijos como frm, sp_, tbl, m_, Hungarian> — `<ruta>:<línea>`
- Archivos y clases: <cómo se llaman y dónde van>

Estructura
- Dónde va cada cosa: <pantalla → servicio → datos; carpetas>
- Tamaño y forma de una pieza nueva: <una función por acción, regiones,
  partial classes, un archivo por pantalla>

Datos
- Cómo se accede: <ORM, procedimiento, ADO, SQL en clase de datos>
- Parámetros y transacciones: <cómo se pasan, quién abre y cierra>

Errores, validación y log
- Errores: <excepciones, códigos de retorno, On Error GoTo, try/catch
  en la capa X>
- Mensajes al usuario: <recurso de textos, MsgBox, cadena fija>
- Log: <librería y forma de llamarla>

Configuración
- Cómo se lee: <appSettings, clase Config, tabla de parámetros>

Formato
- Sangría, llaves, comillas, largo de línea, fin de línea, codificación
- Comentarios: <idioma; encabezado de cambio "' 2019-03 JPG: …"; XML doc>

Pruebas
- <framework, dónde viven, cómo se nombran; "no hay">

Ejemplo de la casa (el fragmento más parecido a lo que se va a escribir,
hasta 20 líneas, del precedente):

    <código>

No se copia (defectos de la zona, lf-desorden): <SQL concatenado,
errores tragados, secretos en código…>, con su cita.
```

Si dos convenciones chocan en la zona, gana la del precedente más
parecido; si no hay, la más reciente en el historial, y se dice.

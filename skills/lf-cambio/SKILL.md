---
name: lf-cambio
description: "El único camino para modificar archivos: plantear, esperar APPLY, respaldar, aplicar conservando formato, verificar y revertir lo propio."
---

# lf-cambio

Solo la usa el asistente. Es el único camino para escribir en el
proyecto.

## 1. Planteamiento

Con el informe del Analista de impacto (y del Evaluador, si hubo
opciones):

```
■ Cambio propuesto · <tema> · riesgo <bajo|medio|alto>
```

Lo necesario para decidir el APPLY, sin relleno ni tope de líneas:

- El efecto en el proceso, en una frase.
- Impacto: peldaño de la escalera (lf-solucion), archivos y líneas,
  consumidores y contratos que cambian; si no es el peldaño más bajo,
  qué criterio no cumplía el de abajo.
- Qué se agrega o cambia, con el detalle técnico justo para evaluarlo
  (clase, método o consulta; enfoque).
- Cómo se escribe: "como `<precedente>`", las dos o tres convenciones
  de la zona que más se notan (lf-solucion, "Convenciones de la zona") y
  cada desviación con su porqué. Si es código nuevo, el fragmento clave
  (firma y forma) para que el humano juzgue el estilo antes del APPLY.
- Archivos, y cómo se editará cada heredado (lf-legado).
- Riesgo calibrado (`../lf-asistente/references/decisiones.md`): en lo
  bajo basta el encabezado; en medio o alto, el mecanismo concreto, a
  quién afecta y cómo se comprueba. Los consumidores, solo los que
  cambian de comportamiento.
- Cómo se probará (lf-pruebas).
- Si hay refactor que cabe (lf-refactor), va como cambio aparte y
  primero, con su propio APPLY.
- Si hay mejora de paso, como pieza separada: "si la quieres, dime APPLY
  con mejora".
- Lo que depende del ambiente (configuración, script de base, fecha).

Termina tu turno. El humano escribe APPLY en el chat.

## 2. Con el APPLY

- APPLY vale para ese planteamiento, nada más. Si al aplicar descubres
  que hace falta otro archivo o algo distinto, para y vuelve a plantear.
- `APPLY con mejora` incluye la mejora de paso; `APPLY` solo, no.
- Antes del primer cambio del requerimiento, la rama (lf-versiones).
- Respaldo: el hook `lf-respaldo` copia cada archivo antes de
  modificarlo a `.legacyforge/respaldo/<rama>/`. Si el hook no está
  instalado, haz la copia tú antes de editar.
- Escribe con la ficha de convenciones de la zona y el precedente
  abiertos, no de memoria: el código aplicado es el del planteamiento,
  con las mismas convenciones. Sin ficha (cambio directo, sin
  Evaluador), antes de escribir lee el precedente y un vecino.
- Aplica con la herramienta adecuada para el formato del archivo
  (lf-legado). Si `lf-formato` avisa que cambió la codificación o el fin
  de línea, restaura desde el respaldo y aplica de otra forma.

## 3. Verificar

- Compila o corre lo que exista (build, pruebas) con el registrador de
  salidas; una salida larga la lee el Lector de evidencia.
- Si el proyecto tiene formateador o linter configurado (lo dice la
  ficha), córrelo en modo revisión sobre los archivos cambiados, sin que
  reescriba nada (`--check`, `--verify-no-changes`, `--dry-run` o
  equivalente). Lo que marque en líneas tuyas se corrige; lo que ya
  estaba en el archivo, no.
- Revisa tu propio diff contra los consumidores y las convenciones. Con
  señal de rigor o muchos archivos, además, un Verificador por archivo o
  consumidor, en paralelo, con la ficha de convenciones en el encargo.
- Una desviación de estilo en lo que escribiste se corrige en el mismo
  archivo sin nuevo APPLY (es parte del mismo cambio) y se dice en una
  línea; si cambia lo que hace el código, se vuelve a plantear.
- Si algo falla por el cambio: dilo, propone corregir o revertir.

## 4. Informar

Qué cambió (en el proceso), qué se verificó y qué falta que pruebe el
humano, sin relleno. El commit, si lo pidió, según lf-versiones.

## Revertir

Solo lo propio: desde el respaldo, archivo por archivo, lo que modificó
el asistente en este requerimiento. Nunca `git checkout --`, `reset
--hard` ni `restore` sobre cambios que pueden ser de otros.

## Límites

D3, siempre. Bajo urgencia se acortan las preguntas, no la autorización.

# Almacenes

Los escribe solo el asistente. Los agentes los leen. El humano elige
dónde viven, los ve, los corrige y los borra.

Son de uso local: nunca entran al repositorio del proyecto, como nada de
LegacyForge (tampoco los documentos ni la instalación por proyecto).
Guardan salidas de comandos, datos de casos y respaldos que no son para
el equipo ni para el historial de git.

## Ubicación

Por defecto `.legacyforge/` en la raíz del proyecto, siempre excluida de
git con `.git/info/exclude`, que es local y tampoco se versiona. La otra
opción es fuera del proyecto (`LF_HOME`). Lo que eligió queda en
`.legacyforge/config.json`.

El hook de inicio mantiene en `.git/info/exclude` la sección de
LegacyForge (memoria, documentos, skills, agentes y hooks instalados en
el proyecto) y avisa si encuentra algo suyo ya versionado; `lf-guard-git`
bloquea un `git add` o un commit que los incluya. Con otro control de versiones (Subversion,
TFS), se le dice al humano cómo excluirla; el asistente no lo cambia.

```
.legacyforge/
  config.json            produccion, ramas protegidas, ubicación
  memoria/               lo confirmado, entre sesiones (lf-memoria)
    sistema.md           causas, zonas, consumidores delicados
    negocio.md           términos y reglas, con fuente y estado
    entornos.md          fichas de ambiente (lf-plantilla-entornos)
    decisiones.md        registros de decisión y disenso
    sugerencias.md       aceptadas y rechazadas, con su razón
    calibracion.md       aciertos por zona y tipo de corazonada
    criterio.md          cómo prefiere trabajar el humano
    convenciones.md      cómo escribe el equipo, por zona, confirmado
    sesiones.md          una entrada por sesión cerrada
  documentos/            SETUP, ARCHITECTURE y PRODUCT (/lf-configurar)
  expediente/<rama>/     el caso en curso
    caso.md              pedido, caso concreto, tamaño, decisiones
    mapa.md              territorios, hipótesis vivas y descartadas
    informes/            un archivo por informe de agente
    salidas/             salidas completas de comandos y del humano
    pendientes.md        memoria propuesta, oportunidades, sugerencias
  respaldo/<rama>/       copias previas a cada archivo modificado
```

## config.json

```json
{
  "produccion": ["SRV-PROD-01", "FACT_PROD", "prod.empresa.local"],
  "ramasProtegidas": "^(main|master|develop|development|trunk)$",
  "memoria": ".legacyforge"
}
```

`produccion` son textos (servidor, base, host) que, si aparecen en un
comando, lo bloquean (`lf-guard-produccion`). Los da el humano.

## Expediente

- Se crea con el primer encargo del caso; la carpeta es el nombre de la
  rama con `/` cambiado por `_` (sin git: `sin-rama_<fecha>`).
- Cada informe de agente se guarda completo en `informes/` antes de
  integrarlo: `<agente>-<unidad>.md`.
- Lo que el humano pega y es largo se guarda en `salidas/` y lo lee el
  Lector de evidencia.
- El asistente relee el expediente por partes en vez de cargar todo.
- Al cerrar se resume en la memoria y se puede borrar (lo decide el
  humano).

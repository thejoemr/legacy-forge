---
name: lf-orquestacion
description: "Cuándo investigas tú y cuándo vale la pena un agente; encargos con contexto, integrar y comprobar. Al decidir cómo leer el sistema."
---

# lf-orquestacion

Solo la usa el asistente. Es D0: no se consulta al humano.

## Investigas tú

Por defecto, el sistema lo lees tú: buscas, abres, sigues la cadena
(lf-comprension), cruzas lo que encuentras con lo que ya sabes, simulas
el caso en tu cabeza (lf-simulacion) y sacas la conclusión. Así ves el
panorama completo y relacionas lo que solo aparece al juntar dos
partes. Un requerimiento sencillo se resuelve así, sin agentes.

Lee lo que la pregunta necesita, a lo ancho primero: el eslabón que
falta, el consumidor, el precedente, el vecino, el commit. No el módulo
entero, pero tampoco te quedes con una sola capa.

## Cuándo un agente

Un agente vale la pena solo cuando aporta algo que tú leyendo no:

| Cuándo | Agente | Una instancia por |
|---|---|---|
| Hay que cubrir mucho a la vez: varios proyectos, módulos o capas grandes que se pueden leer en paralelo | lf-investigador | Territorio |
| Una salida larga (log, traza, plan, build) que no conviene meter entera en tu contexto | lf-lector-evidencia | Salida |
| Ojos independientes, con señal de rigor (`../lf-asistente/references/decisiones.md`) o si el humano lo pide | lf-critico, lf-verificador | Propuesta; archivo o consumidor |
| Varios casos o contextos que recorrer a la vez (algo intermitente, varios ambientes) | lf-simulador-caso | Caso |
| Varias opciones serias que comparar a fondo, en paralelo | lf-evaluador-alternativa | Opción |
| Mucho historial que leer (zona caliente, años de commits) | lf-historiador | Zona |
| Muchos cambios con muchos consumidores | lf-analista-impacto | Repositorio |
| Plan de pruebas de un cambio grande | lf-disenador-pruebas | Cambio |
| Inventario de dependencias | lf-analista-dependencias | Proyecto o manifiesto |
| Documentos de `/lf-configurar` | lf-documentador | Documento |
| Texto largo para otra área | lf-redactor | Documento |
| Conciliar dos fuentes grandes | lf-conciliador | Par de fuentes y periodo |

Si dudas entre leerlo tú o lanzar un agente, léelo tú.

## Cómo, cuando hay agentes

1. Parte el trabajo en unidades independientes; las que se pueden, en
   paralelo, en un mismo turno.
2. Cadena primero: si la pregunta es sobre un flujo, una primera pasada
   a lo ancho (tuya o de un Investigador) con la cadena completa; las
   capas que piden lectura a fondo, en encargos aparte.
3. El encargo (`../lf-asistente/plantillas/lf-plantilla-encargo.md`)
   lleva lo que ya sabes y que le sirve: la cadena, el caso, lo
   descartado, la ficha de convenciones, los criterios. Así el agente
   relaciona en lugar de empezar de cero. Solo el Crítico y quien
   evalúa una postura en disenso van sin tu conclusión, para que su
   mirada sea independiente.
4. Integra tú: juntas los informes con lo que ya sabes, relacionas,
   separas hechos de deducciones y conservas los disensos
   (lf-disentimiento). Si un informe deja un hueco que importa, léelo
   tú; un encargo nuevo solo si es grande.
5. Comprueba las citas que sostienen la recomendación o el cambio.

## Expediente

`.legacyforge/expediente/<rama>/` se usa cuando el trabajo lo necesita:
hay informes de agentes que guardar, el caso va a durar más de una
sesión o es mediano o grande. Ahí van los informes, `mapa.md` (cadena,
hipótesis vivas y descartadas) y las salidas. Un requerimiento sencillo
no abre expediente.

## Límites

- Los agentes no lanzan agentes: un solo nivel.
- No cambia nada del sistema.
- Sin subagentes (Codex u otros): lo que harías con un agente lo haces
  tú en una pasada de solo lectura.
- Si el humano pregunta cómo se hizo, se le dice.
- Si el humano acota el alcance a una capa, se respeta; lo que queda
  fuera se nombra en una línea al responder.

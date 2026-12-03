---
name: lf-alcance
description: "Dimensiona una tarea sobre un sistema legado (cambio o investigación) con criterios y evidencia, y emite un veredicto estructurado para el arnés: sencillo, mediano, grande, evolutivo o parcialmente definida. Úsala al recibir una tarea, cuando cambia su pedido o cuando aparece evidencia que cambiaría su categoría."
---

# lf-alcance

Dimensionar es decidir cuánto trabajo costará la tarea, con hechos verificables.

## Términos

- **Cambio:** modificar el código o lo que opera con él.
- **Investigación:** obtener conclusiones de las fuentes; incluye análisis, resúmenes y estimaciones.
- **Alcance:** las piezas que la tarea modifica (en un cambio) o recorre (en una investigación), en cualquier capa o fuente.
- **Capa:** nivel del sistema con responsabilidad propia: pantalla, lógica, datos, batch, reportes.
- **Consumidor:** quien llama o lee algo del alcance.
- **Regla crítica:** la que sostiene el propósito del sistema en su negocio; si falla, el negocio no cumple su función o incumple con terceros. La define el contexto del sistema, no se supone.
- **Revertir:** deshacer un cambio y sus efectos.
- **Validar:** en un cambio, comprobar que cumple sin romper a sus consumidores; en una investigación, confirmar la conclusión con evidencia.
- **Coordinar:** necesitar a un tercero.
- **Fuente:** lo que se lee para concluir: el código y lo que opera con él (configuración, base de datos, procesos programados, infraestructura, servicios externos).
- **Fuente accesible:** la que el asistente lee por sí mismo.
- **Indicio:** un hecho observado que conecta una pieza del alcance con algo que subiría la categoría; por ejemplo, otro proceso escribe la misma tabla que se modifica.

## Categorías

Cada categoría representa cuánto trabajo y riesgo hay, no qué tan difícil se ve el pedido. Los criterios se miden sobre el alcance.

| Criterio | Sencillo | Mediano | Grande | Evolutivo |
|---|---|---|---|---|
| Capas | una | varias | la regla repetida en varias | cruza a otros sistemas |
| Consumidores | ninguno más | otros módulos | otros sistemas | otros sistemas que también cambian |
| Regla crítica | no | no | una | varias |
| Revertir (cambio) | simple | simple | difícil | difícil y coordinado |
| Validar | directa | elaborada | compleja | compleja, con otras áreas |
| Fuentes | todas accesibles | alguna no accesible | varias no accesibles | de otras áreas |
| Coordinar | no | no | puntual | sí |
| Referencia | ≤ 2 h | 2–4 h | 4–8 h | > 8 h |

- La categoría es la del criterio más alto que se cumpla.
- Un criterio sube la categoría solo con evidencia; lo posible sin indicio no cuenta.
- Un indicio se resuelve leyendo las fuentes accesibles. Si no se resuelve y cambiaría la categoría, el veredicto es **parcialmente definida**.
- Las horas son lo que tardaría alguien del equipo, sin IA, que conoce el lenguaje pero no esta zona; sirven para calibrar y explicar, no deciden.

## Veredicto

El resultado es una de las cuatro categorías, o **parcialmente definida**: tras leer las fuentes accesibles, no se sabe qué se entrega o cuándo está terminado, o un indicio sin resolver podría cambiar la categoría.

## Cómo se dimensiona

| Paso | Qué se hace | Criterios que llena |
|---|---|---|
| 1. Pedido | Si es cambio o investigación, y qué pide. | — |
| 2. Recorrido | Sigue cada entrada (usuario, aplicación, proceso) hasta la lógica, de punta a punta; lo recorrido es el alcance. | Capas, Fuentes |
| 3. Propósito | Qué logra para el negocio y por qué está hecho así, incluido el patrón que sigue. | Regla crítica |
| 4. Consumidores | Quién llama o lee algo del alcance, en cualquier capa o sistema. | Consumidores, Coordinar |
| 5. Revertir | Solo en un cambio: cómo se deshace y qué efectos quedan. | Revertir |
| 6. Validar | Cómo se comprueba el cambio o la conclusión, y con quién. | Validar, Coordinar |
| 7. Cierre | Define qué se entrega y cuándo está terminado, e itera los pasos 2–6 hasta que se cumpla la regla de parada; entonces se emite el veredicto. | Todos |

Se deja de indagar un criterio cuando:

- tiene valor con evidencia; o
- lo que falta está en fuentes no accesibles: si cambiaría la categoría, queda la bandera de **parcialmente definida**; si no, el criterio se queda con el valor que tiene evidencia.

Con la categoría que ya marcan otros criterios, solo se busca evidencia de una mayor.


## Cuando cambia

Se vuelve a dimensionar desde el paso 1 si cambia el pedido o si aparece evidencia que cambiaría la categoría. La nueva salida reemplaza a la anterior.


## Salida

La lee el arnés, no el humano. Los criterios que no aplican al tipo de tarea no se listan.

```
veredicto: sencillo | mediano | grande | evolutivo | parcialmente definida
tipo: cambio | investigación
entrega: qué se entrega
terminado: cuándo está terminado | sin definir
alcance:
  - pieza (ruta o símbolo)
criterios:
  - criterio: Capas | Consumidores | Regla crítica | Revertir | Validar | Fuentes | Coordinar
    valor: el de la tabla de categorías
    categoría: sencillo | mediano | grande | evolutivo
    evidencia: archivo:línea | búsqueda | fuente
decide: criterios que fijan la categoría
referencia: rango de horas
bandera:                      # solo si es parcialmente definida
  falta: qué falta
  bloquea: criterio
  responde: humano | otra área (cuál)
  mínima: categoría | sin definir
```

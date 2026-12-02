<p align="center">
  <img src="docs/arte/titulo.svg" alt="LegacyForge: mantiene sistemas heredados sin romperlos" width="960">
</p>

<p align="center">
  <img alt="versión" src="https://img.shields.io/badge/versi%C3%B3n-1.1.0-ffd803?style=for-the-badge&labelColor=0f0e17">
  <img alt="Node 18+" src="https://img.shields.io/badge/node-18%2B-2cb67d?style=for-the-badge&labelColor=0f0e17">
  <img alt="Claude Code" src="https://img.shields.io/badge/Claude%20Code-%E2%9C%94-7f5af0?style=for-the-badge&labelColor=0f0e17">
  <img alt="GitHub Copilot" src="https://img.shields.io/badge/Copilot-%E2%9C%94-3da9fc?style=for-the-badge&labelColor=0f0e17">
  <img alt="Codex" src="https://img.shields.io/badge/Codex-%E2%9C%94-ff8906?style=for-the-badge&labelColor=0f0e17">
</p>

<p align="center"><b>Un asistente para mantener software heredado.</b><br>
El asistente investiga y plantea · <b>tú decides</b>.<br>
Ningún archivo cambia sin que escribas <code>APPLY</code>.</p>

<p align="center"><img src="docs/arte/separador.svg" alt="" width="960"></p>

## 🪙 INSERT COIN · Partida rápida

Dos pasos se hacen una sola vez; los otros dos, en cada requerimiento:

```text
╔══════════════════════════════════════════════════════════════════╗
║  1  INSTALA      · una vez, dentro de tu asistente               ║
║     Dile: "Instala LegacyForge desde                             ║
║     github.com/thejoemr/legacy-forge siguiendo su INSTALAR.md"   ║
║     Él clona, te hace una pregunta, te muestra el plan e instala ║
║                                                                  ║
║  2  CONFIGURA    · una vez por proyecto, en tu asistente         ║
║     /lf-configurar → revisa la propuesta → escribe APPLY         ║
║                                                                  ║
╟──────────────────────────────────────────────────────────────────╢
║  3  JUEGA        · cada requerimiento                   ↺        ║
║     Cuéntale qué pasa: "el reporte de ventas tarda 10 min"       ║
║     Revisa la propuesta → APPLY                                  ║
║                                                                  ║
║  4  CIERRA       · al terminar ese requerimiento                 ║
║     /lf-cerrar → resumen, pendientes, memoria                    ║
║     ...y vuelve al 3 con el siguiente requerimiento              ║
╚══════════════════════════════════════════════════════════════════╝
```

> En Codex los comandos empiezan con `$` en lugar de `/` (`$lf-configurar`).

---

## 📜 La historia

Heredaste un sistema. Nadie sabe bien cómo funciona, el que lo escribió
ya no está y un cambio mal hecho puede tumbar la facturación del mes.

LegacyForge convierte a tu asistente (Claude Code, GitHub Copilot o
Codex) en un desarrollador senior de mantenimiento: lee el código,
relaciona lo que encuentra, deduce antes de preguntarte y resuelve lo
sencillo de forma sencilla. Cuando el trabajo es amplio o pide ojos
independientes, se apoya en una **party de 13 agentes de solo
lectura**, y **12 guardianes** (hooks) hacen cumplir las reglas aunque
el modelo se equivoque. **Tú eres quien decide.**

| Regla del juego | Qué significa |
|---|---|
| 🛡️ Nada cambia sin `APPLY` | El asistente propone; un hook bloquea cualquier escritura hasta que escribes exactamente `APPLY`. |
| 👀 Los agentes solo miran | Ningún agente escribe archivos, ni con `APPLY`. Devuelven informes. |
| 💾 Todo tiene respaldo | Antes de tocar un archivo, se copia el original a `.legacyforge/respaldo/`. |
| 🔒 Secretos y producción, prohibidos | `.env`, llaves y servidores marcados como producción quedan fuera de alcance. |

---

## 🗺️ El mapa · cómo se usa

<p align="center">
  <img src="docs/arte/mapa.svg" alt="Mapa: una vez, 1-1 instalar y 1-2 /lf-configurar; en cada requerimiento, 1-3 tu pregunta, 1-4 APPLY y 1-5 /lf-cerrar" width="960">
</p>

### ▶ NIVEL 1-1 · INSTALAR

**Objetivo:** dejar skills, agentes y hooks donde tu asistente los
encuentra. Se hace **una vez por máquina** (o por proyecto, si prefieres).

Lo instala **tu propio asistente**: sabe si es Claude Code, Copilot o
Codex, en qué proyecto está y qué shell tiene, así que no importa tu
sistema operativo. Sigue [`INSTALAR.md`](INSTALAR.md), un archivo
escrito para él, no para ti.

#### 🎒 Requisitos (HUD)

```text
┌─ HUD ────────────────────────────────────────────────────┐
│ ♥ Node.js 18 o superior instalado .......... OBLIGATORIO │
│   (no tiene que ser el del PATH: ver "Power-up")         │
│ ♥ Claude Code, GitHub Copilot o Codex ....... AL MENOS 1 │
│ ♥ git ...................................... RECOMENDADO │
└──────────────────────────────────────────────────────────┘
```

#### 🎮 Elige tu modo de juego

| Modo | Para quién | Cómo |
|---|---|---|
| 🤖 **Tu asistente** (recomendado) | Claude Code, Copilot o Codex, en cualquier sistema | Dile: *"Instala LegacyForge desde github.com/thejoemr/legacy-forge siguiendo su INSTALAR.md"* |
| 🟣 **Plugin** | Solo Claude Code | `/plugin marketplace add thejoemr/legacy-forge`<br>`/plugin install legacyforge@legacy-forge` |
| 🧰 **Manual** | Sin asistente a la mano | `curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh \| bash` (macOS, Linux, WSL, Git Bash)<br>`irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1 \| iex` (Windows)<br>`npx github:thejoemr/legacy-forge` (con npm) |
| 🧪 **Desde un clon** | Quien desarrolla LegacyForge | `node scripts/instalar.mjs` |

Tu asistente instala para sí mismo y te pregunta una sola cosa: para
todos tus proyectos (recomendado) o solo el actual. A nivel de usuario
los hooks solo actúan en los proyectos que prepares con
`/lf-configurar`; en los demás no hacen nada. El modo manual, sin
opciones, detecta qué asistentes tienes en el PATH.

#### 🕹️ Paso a paso

1. En tu asistente, dentro de tu proyecto, pídele que lo instale (la
   frase de arriba).
2. Él clona el paquete, busca un Node 18 o posterior y te pregunta el
   ámbito: todos tus proyectos o solo este.
3. Te muestra el plan (qué queda dónde y con qué Node), confirmas, y
   corre el instalador en su propio shell. La salida se ve así:

```text
Usando Node v22.11.0 (/home/tu/.nvm/versions/node/v22.11.0/bin/node)
Instalando LegacyForge 1.1.0
Asistentes detectados: claude, copilot
Node para los hooks: 22.11.0 (el más alto de 3 instalado(s))
  /home/tu/.nvm/versions/node/v22.11.0/bin/node
Claude Code (usuario):
  skills (45)   -> /home/tu/.claude/skills
  agentes (13)  -> /home/tu/.claude/agents
  hooks       -> /home/tu/.claude/settings.json
GitHub Copilot (usuario):
  skills (45)   -> /home/tu/.agents/skills
  agentes (13)  -> /home/tu/.copilot/agents
  hooks: en Copilot van por proyecto. Repite con --scope project --project <ruta> en cada proyecto.

Listo. Abre una sesión nueva de tu asistente en el proyecto y escribe /lf-ayuda
```

4. **Copilot:** sus hooks van por proyecto. En cada proyecto donde los
   quieras, pídele a Copilot que instale LegacyForge "solo en este
   proyecto".
5. Abre una **sesión nueva** de tu asistente (las que ya estaban abiertas
   no ven lo instalado).

#### ⭐ Power-up: el Node de los hooks se elige solo

Los proyectos heredados suelen fijar una versión vieja de Node
(`.nvmrc`, `.node-version`, `.tool-versions`), y nvm, fnm, volta, asdf o
mise la activan en cuanto entras a la carpeta. Si los hooks usaran ese
`node`, fallarían: necesitan 18 o superior.

Por eso el instalador **busca todas las instalaciones de Node de tu
máquina, elige la versión más alta y escribe su ruta absoluta** en los
hooks:

```text
  Busca en ─┬─ PATH                       ┌─────────────────────────┐
            ├─ nvm / nvm-windows          │  v8.17.0   × muy viejo  │
            ├─ fnm · volta · asdf · mise  │  v16.20.2  × muy viejo  │
            ├─ n · nodenv · nodebrew      │  v20.11.0               │
            ├─ Homebrew · scoop           │  v22.11.0  ← ELEGIDO    │
            └─ instalador del sistema     └─────────────────────────┘
  Descarta los "shims" (eligen versión según la carpeta).
```

- `install.sh` e `install.ps1` hacen lo mismo para correr el instalador:
  aunque el `node` del PATH sea viejo, usan el más alto que encuentren.
- ¿Quieres uno concreto? `--node /ruta/a/node` (`-Node C:\ruta\node.exe`).
- ¿Qué elegiría? Desde un clon: `node scripts/elegir-node.mjs`.
- ¿Actualizaste o desinstalaste Node? **Vuelve a correr el instalador.**
- Si no hay Node 18+ en la máquina, el instalador se detiene antes de
  copiar nada y te dice qué versiones vio.
- El modo **plugin** de Claude Code no pasa por el instalador: sus hooks
  usan el `node` del PATH.

#### ⚙️ Opciones (menú de configuración)

Con `curl … | bash -s -- <opciones>`, `./install.sh <opciones>` o
`npx github:thejoemr/legacy-forge -- <opciones>`:

| `install.sh` y npx | `install.ps1` | Qué hace |
|---|---|---|
| `--harness claude,copilot,codex` o `all` | `-Harness ...` | Asistentes. Sin esta opción, los detecta |
| `--scope user` (por defecto) o `project` | `-Scope ...` | Para todos tus proyectos o solo uno |
| `--project RUTA` | `-Project RUTA` | Proyecto para `project` y para los hooks de Copilot |
| `--node RUTA` | `-Node RUTA` | Node con el que corren los hooks. Sin ella, el más alto instalado |
| `--no-hooks` | `-NoHooks` | Sin hooks (no recomendado: sin guardianes) |
| `--no-agents` | `-NoAgents` | Sin agentes: el asistente hace cada encargo como una pasada aparte |
| `--ref v1.0.0` | `-Ref v1.0.0` | Una versión concreta (etiqueta o rama); solo `install.sh`/`install.ps1` |
| `--source RUTA` | `-Source RUTA` | Desde un clon local; solo `install.sh`/`install.ps1` |
| `--update` | `-Update` | Actualiza lo instalado (usuario y `--project`) con las mismas opciones; respalda lo que reemplaza |
| `--conservar-editados` | `-ConservarEditados` | Con `--update`: no toca los archivos de LegacyForge que cambiaste |
| `--forzar` | `-Forzar` | Con `--update`: permite volver a una versión anterior |
| `--limpiar` | `-Limpiar` | Reinstala de cero: quita lo que dejó cualquier versión (0.1 en adelante) en tu HOME y en el proyecto, con respaldo, instala limpio y **comprueba** que solo quede la instalación nueva. Quita el bloque de `AGENTS.md`/`CLAUDE.md` y pasa SETUP, ARCHITECTURE y PRODUCT a `.legacyforge/documentos/`. No toca la memoria |
| `--con-restos-de-trabajo` | — | Con `--limpiar`: también los borradores y respaldos de 0.x (`.lf-borradores/`…), al respaldo |
| `--uninstall` | `-Uninstall` | Quita LegacyForge 1.0 y 0.4, nada más |
| `--dry-run` | `-DryRun` | Muestra lo que haría sin cambiar nada |

#### 📦 Dónde queda cada cosa

| Asistente | Ámbito | Skills | Agentes | Hooks |
|---|---|---|---|---|
| Claude Code | usuario | `~/.claude/skills` | `~/.claude/agents` | `~/.claude/hooks` + `~/.claude/settings.json` (solo proyectos preparados) |
| Claude Code | proyecto | `.claude/skills` | `.claude/agents` | `.claude/hooks` + `.claude/settings.local.json` |
| Copilot | usuario | `~/.agents/skills` | `~/.copilot/agents` | solo por proyecto |
| Copilot | proyecto | `.agents/skills` | `.github/agents` | `.github/hooks` |
| Codex | usuario | `~/.agents/skills` | no tiene subagentes | instrucciones en `~/.codex/AGENTS.md` |
| Codex | proyecto | `.agents/skills` | no tiene subagentes | instrucciones en `~/.codex/AGENTS.md` |

**Nada de LegacyForge se versiona en tu proyecto.** Lo que se instala
por proyecto queda en `.git/info/exclude` (local, tampoco se versiona),
los hooks de Claude Code van en tu `.claude/settings.local.json`
personal y no en el `settings.json` del equipo, y las instrucciones de
Codex viven en tu `~/.codex/AGENTS.md`, no en el del proyecto. Los
guardianes no dejan agregar nada de eso a un commit.

Antes de cambiar un `settings.json` se guarda una copia
(`settings.json.antes-de-legacyforge` en tu HOME; la del proyecto, en
`~/.legacyforge-instalaciones/respaldos/`). Tus otras skills, agentes y
hooks no se tocan.

El instalador deja un manifiesto en `~/.legacyforge-instalaciones/`:
versión, opciones, Node y la huella de cada archivo. Es local, nunca
entra a un proyecto, y es lo que permite actualizar sin pisar tus
cambios.

#### 🔄 Actualizar y desinstalar

| Quiero… | Haz esto |
|---|---|
| Actualizar | Igual que instalar: en tu asistente, `/lf-actualizar` (o la misma frase de instalar). Consigue la versión nueva con git y sigue su `INSTALAR.md`: te muestra el plan, te pregunta qué hacer con los archivos que cambiaste, pide un APPLY y regenera el bloque de `AGENTS.md` si es de otra versión. Manual: el comando de instalar con `--update` (`-Update`), primero con `--dry-run`. Plugin: `/plugin marketplace update legacy-forge`. |
| Instalación muy vieja o revuelta | Dile a tu asistente: *"Reinstala LegacyForge de cero desde github.com/thejoemr/legacy-forge siguiendo su INSTALAR.md"*. También lo propone él si encuentra una versión anterior a 1.0 o copias repetidas. Quita todo rastro de cualquier versión, con respaldo, instala limpio y comprueba que no quede nada más que la instalación nueva; si algo sobra, te lo dice. |
| Desde 1.0 | Tu instalación aún no tiene `/lf-actualizar`. Dile a tu asistente: *"Actualiza LegacyForge desde github.com/thejoemr/legacy-forge siguiendo su INSTALAR.md"*: verá que ya está instalado y hará la actualización. |
| Desinstalar | El mismo comando con `--uninstall` (`-Uninstall`). Quita solo lo de LegacyForge. |

### Si tenías la 0.4

El instalador quita solo lo que dejó la 0.4 en los mismos lugares:
skills viejas (`lf-core`, `lf-change`, `lf-test`…), los agentes
`lf-explorador`, `lf-simulador` y `lf-escenarios`, `lf-guard.mjs` y sus
entradas en `settings.json`.

| La tenías… | Haz esto |
|---|---|
| Instalada a nivel de usuario | Vuelve a correr el instalador. |
| Copiada en un proyecto | Corre el instalador con `--scope project --project <ruta>`. |
| Como plugin de Claude Code | `/plugin marketplace update legacy-forge` y quita el plugin `legacyforge-guard`; los hooks ya vienen dentro de `legacyforge`. |

---

### ▶ NIVEL 1-2 · `/lf-configurar` · configurar el proyecto

**Objetivo:** que el asistente conozca tu proyecto. **Una sola vez por
proyecto**, no en cada sesión. Solo se repite si `/lf-ayuda` avisa que
las instrucciones son de otra versión o que los documentos quedaron
viejos.

```text
 tú  > /lf-configurar
 🤖  > Lanzo 3 Documentadores en paralelo (SETUP, ARCHITECTURE, PRODUCT)…
       Mientras: ¿dónde guardo la memoria?
         1) .legacyforge/ en el proyecto, excluida de git (recomendado)
         2) una carpeta fuera del proyecto
 tú  > 1
 🤖  > ■ Cambio propuesto · preparar el proyecto · riesgo bajo
       - SETUP: cómo se compila y se corre; "No determinado": la base de pruebas
       - ARCHITECTURE: capas, módulos y dónde encontrar cada cosa
       - PRODUCT: qué hace el sistema para el negocio
       - Todo en .legacyforge/documentos/, sin tocar archivos del equipo
       - ¿Hay servidores o bases de producción que nunca deba tocar?
 tú  > SRV-PROD-01 y FACT_PROD
 tú  > APPLY
```

Al terminar tienes `SETUP.md`, `ARCHITECTURE.md` y `PRODUCT.md` en
`.legacyforge/documentos/` y la carpeta `.legacyforge/` con
su `config.json`. Desde aquí los guardianes vigilan este proyecto.

Todo es solo tuyo: `.legacyforge/` (memoria, expediente y documentos)
queda en `.git/info/exclude`, que tampoco se versiona, y los guardianes
no dejan agregarla a un commit. `/lf-configurar` no escribe en
`AGENTS.md`, `CLAUDE.md` ni en otro archivo del equipo; si encuentra el
bloque o los documentos de una versión anterior, propone pasarlos a
local.

### ▶ NIVEL 1-3 · Tu pregunta · investigar

**Objetivo:** entender, diagnosticar o planear. Habla como con un colega:

| Si dices… | La party hace… |
|---|---|
| "No entiendo cómo se calcula el descuento" | El Investigador recorre la cadena completa (pantalla → código → base → quién lee el resultado). |
| "El cierre de mes falla desde el martes" | Historiador (qué cambió), Lector de evidencia (logs), Simulador (reproduce el caso). |
| "Hay que agregar el campo RFC a la factura" | Analista de impacto, Diseñador de pruebas y Evaluador de cada opción. |
| "Los totales del reporte no cuadran con contabilidad" | El Conciliador compara las dos fuentes. |
| `/lf-revisar facturacion` | Investigadores por territorio: las 3 a 5 mejoras de más valor, sin cambiar nada. |

El asistente te trae **una recomendación** con la evidencia y lo que
falta por decidir. Solo tres mensajes llevan encabezado:

```text
■ Cambio propuesto · <tema> · riesgo <nivel>   → te pide APPLY
► Tu turno · <minutos> min                     → necesita que hagas algo
▲ Atención · <tema>                            → un riesgo que interrumpe
```

### ▶ NIVEL 1-4 · `APPLY` · el jefe final

**Objetivo:** cambiar código sin romper nada.

```text
 🤖  > ■ Cambio propuesto · RFC en la factura · riesgo medio
       Efecto: la factura impresa muestra el RFC del cliente.
       Cambia: Factura.cls (método Imprimir) y rpt_factura.rpt.
       Factura.cls es Windows-1252 con CRLF: se conserva.
       Prueba: factura con y sin RFC, y la reimpresión de marzo.
       Mejora de paso: quitar el código muerto de Imprimir2.
       Si la quieres, dime APPLY con mejora.
 tú  > APPLY
```

| Escribes | Pasa |
|---|---|
| `APPLY` | Se aplica **ese** cambio, nada más. Si hace falta otro archivo, el asistente para y vuelve a proponer. |
| `APPLY con mejora` | El cambio y la mejora de paso. |
| Cualquier otra cosa | Nada se escribe. Puedes preguntar, objetar o pedir otra opción. |

Al aplicar, los guardianes respaldan cada archivo, revisan que la
codificación y el fin de línea no cambien, y bloquean `git push --force`,
`reset --hard`, commits en `main` y todo lo que nombre producción.

### ▶ NIVEL 1-5 · `/lf-cerrar` · guardar partida

**Objetivo:** terminar **este requerimiento** en orden. No cierra el
proyecto ni deshace `/lf-configurar`: al siguiente requerimiento vuelves
al nivel 1-3.

En un solo mensaje recibes: lo hecho y en qué rama quedó, lo que queda
abierto (sin commit, pruebas sin confirmar), lo que se guardará en la
memoria (puedes corregirlo) y textos listos para otras áreas (resumen
del cambio, nota de pruebas, avance para jefatura). La próxima sesión
empieza donde te quedaste.

### 🎮 Controles

| Botón | Cada cuánto | Para qué |
|---|---|---|
| `/lf-ayuda` | Cuando quieras | Revisa el estado del proyecto y te dice qué sigue. |
| `/lf-configurar` | **Una vez por proyecto** | Configura LegacyForge en el proyecto. Se repite solo si cambió la versión o los documentos quedaron viejos. |
| *(tu pregunta)* | **Cada requerimiento** | Empieza un requerimiento: no hay comando, solo cuéntalo. Conviene una sesión por requerimiento. |
| `/lf-revisar <zona>` | Cuando quieras | ¿Qué conviene mejorar en esta zona? No cambia nada. |
| `APPLY` · `APPLY con mejora` | Cada cambio propuesto | Autoriza el cambio, escrito en el chat. |
| `/lf-cerrar` | **Al terminar cada requerimiento** | Cierra ese requerimiento: resumen, lo que aprendiste del negocio, pendientes, memoria y textos para otras áreas. |
| `/lf-actualizar` | Cuando sale una versión | Actualiza LegacyForge sin perder tus cambios, con un solo APPLY. |

```text
  una vez por máquina     INSTALAR
          │
  una vez por proyecto    /lf-configurar ─ APPLY
          │
  cada requerimiento   ┌─▶ tu pregunta ─▶ APPLY ─▶ /lf-cerrar ─┐
                       └───────────── siguiente ◀──────────────┘
```

---

## 🧙 La party · 13 agentes

<p align="center">
  <img src="docs/arte/party.svg" alt="Los 13 agentes de LegacyForge" width="960">
</p>

El asistente investiga él mismo; los agentes entran cuando aportan algo
que él leyendo no: cubrir varios proyectos o capas en paralelo, ojos
independientes con dinero, datos o contratos de por medio, o leer una
salida enorme. Todos son de solo lectura y no hablan contigo: hablan
con el asistente. Cada uno devuelve un informe con cinco secciones: **Respuesta, Evidencia, Confianza, No revisado y Para
decidir**.

| Agente | Una instancia por |
|---|---|
| `lf-investigador` | Proyecto, módulo, flujo, hipótesis o decisión con disenso |
| `lf-historiador` | Zona o conjunto de archivos |
| `lf-lector-evidencia` | Salida guardada (log, traza, plan, build) |
| `lf-simulador-caso` | Caso de caja negra |
| `lf-disenador-pruebas` | Cambio o flujo |
| `lf-evaluador-alternativa` | Opción de solución |
| `lf-analista-impacto` | Repositorio o unidad que el cambio toca |
| `lf-critico` | Propuesta o postura cuestionada |
| `lf-verificador` | Archivo o consumidor del cambio |
| `lf-analista-dependencias` | Proyecto o manifiesto |
| `lf-documentador` | Documento (SETUP, ARCHITECTURE, PRODUCT) |
| `lf-redactor` | Texto para otra área |
| `lf-conciliador` | Par de fuentes y periodo |

## 🛡️ Los guardianes · 12 hooks

<p align="center">
  <img src="docs/arte/guardianes.svg" alt="Los 12 hooks de LegacyForge" width="960">
</p>

Se cumplen fuera del modelo: aunque el asistente se equivoque, el hook
bloquea.

| Guardián | Evento | Qué hace |
|---|---|---|
| lf-guard-apply | UserPromptSubmit, PreToolUse | El APPLY vale si el último mensaje es exactamente `APPLY` o `APPLY con mejora`. Sin él, se bloquea crear, editar o borrar archivos del proyecto, también desde la terminal (`sed -i`, `>`, `rm`, `Set-Content`, crear ramas…). |
| lf-guard-agentes | PreToolUse | Un subagente no escribe nunca, aunque haya APPLY. En la terminal solo puede usar comandos de lectura (lista permitida). |
| lf-guard-secretos | PreToolUse, PostToolUse | No deja leer ni editar archivos de secretos ni mostrarlos con un comando. Avisa si una salida trae un posible secreto y lo enmascara en lo que se guarda. |
| lf-guard-git | PreToolUse | Bloquea `push --force`, `reset --hard`, `add -A`/`.`, `commit -a`/`--amend`, `stash`, `clean`, `rebase`, `checkout --`, `restore`, `filter-branch` y el commit en ramas protegidas. Borrar ramas requiere APPLY. No deja agregar a un commit nada de LegacyForge (memoria, documentos, skills, agentes y hooks instalados en el proyecto): es local. |
| lf-guard-produccion | PreToolUse | Bloquea comandos y herramientas (incluidas MCP) que nombran un servidor o base marcados como producción. |
| lf-respaldo | PreToolUse | Antes de cada escritura autorizada, copia el original a `.legacyforge/respaldo/<rama>/` y lo anota en `indice.txt`. |
| lf-formato | PostToolUse | Compara la codificación y el fin de línea con el respaldo y avisa si cambiaron. |
| lf-salidas | PostToolUse y `salida` | Guarda en el expediente las salidas de más de 80 líneas y deja solo la referencia. El registrador `node lf-hooks.mjs salida -- <comando>` guarda la salida completa y devuelve un resumen. |
| lf-informe | SubagentStop | Devuelve al agente un informe al que le falte alguna de las cinco secciones. |
| lf-inicio | SessionStart | Carga la rama, los cambios sin commit, el expediente abierto, la última sesión y las señales de revisión cumplidas. Mantiene en `.git/info/exclude` la sección de LegacyForge y avisa si algo suyo ya está versionado, con el comando para sacarlo. |
| lf-cierre | Stop | Recuerda una vez los archivos propios sin commit y los pendientes de memoria. |
| lf-guard-preguntas | PreToolUse | Las preguntas van en el chat, como texto: respondes en la caja del chat, donde puedes escribir largo, pegar e incluir imágenes. Bloquea el cuadro de preguntas del asistente. Con `"cuadroDePreguntas": true` en `config.json`, lo permite solo para decisiones cerradas. |

## 🎒 Inventario

| Pieza | Cantidad | Dónde |
|---|---|---|
| Núcleo (`lf-asistente`) | 1 | `skills/lf-asistente/` con `references/` y `plantillas/` |
| Skills de trabajo | 40 | `skills/lf-*/` |
| Puntos de entrada | 5 | `/lf-ayuda`, `/lf-configurar`, `/lf-revisar`, `/lf-cerrar`, `/lf-actualizar` |
| Agentes | 13 | `agents/` (Claude Code) y `agents-copilot/` (Copilot), generados por `scripts/agentes.mjs` |
| Hooks | 12 | `hooks/lf-hooks.mjs`, un solo script |
| Plantillas | 10 | `skills/lf-asistente/plantillas/` |
| Almacenes | 2 | memoria y expediente, en `.legacyforge/` del proyecto |

## 💾 Partidas guardadas · configuración

`.legacyforge/config.json`, que se crea con `/lf-configurar`:

```json
{
  "produccion": ["SRV-PROD-01", "FACT_PROD"],
  "ramasProtegidas": "^(main|master|develop|development|trunk)$",
  "cuadroDePreguntas": false,
  "memoria": ".legacyforge"
}
```

| Variable | Efecto |
|---|---|
| `LF_HOOKS_OFF=1` | Desactiva todos los hooks. |
| `LF_HOOKS_DEBUG=1` | Anota cada decisión en `<tmp>/legacyforge/debug.log`. Sirve para ver qué nombres de herramienta usa tu asistente. |
| `LF_HOME` | Pone la memoria fuera del proyecto. |
| `LF_PRODUCCION=a,b` | Agrega nombres de producción a los de `config.json`. |
| `LF_RAMAS_PROTEGIDAS` | Regex de ramas protegidas. Vacío desactiva la comprobación. |

## 🧩 Game over · problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `LegacyForge necesita Node.js 18 o superior` | No hay Node 18+ en la máquina | Instala Node 18+ (https://nodejs.org) y repite. |
| Los hooks fallan con `SyntaxError` o `Unexpected token` | Se instalaron antes de esta versión y usan el `node` del proyecto | Vuelve a correr el instalador: ahora fija el Node más alto. |
| Los hooks dejaron de correr tras cambiar de Node | La ruta guardada ya no existe | Vuelve a correr el instalador. |
| El asistente no conoce `/lf-configurar` | La sesión se abrió antes de instalar | Abre una sesión nueva. |
| No bloquea nada en un proyecto | A nivel de usuario los hooks solo actúan en proyectos preparados | Corre `/lf-configurar` en ese proyecto. |
| Copilot no aplica los hooks | En Copilot van por proyecto | `--harness copilot --scope project --project <ruta>`. |
| Quiero ver qué decide cada hook | — | `LF_HOOKS_DEBUG=1` y revisa `<tmp>/legacyforge/debug.log`. |

---

## 🛠️ Modo desarrollador

```text
skills/                 núcleo, 40 skills y 4 puntos de entrada (formato Agent Skills)
agents/                 13 agentes para Claude Code (generados)
agents-copilot/         los mismos 13 para Copilot (generados)
hooks/                  lf-hooks.mjs, sus pruebas y su configuración por asistente
.claude-plugin/         plugin y marketplace de Claude Code
plugin.json             manifiesto de plugin para Copilot CLI
package.json            permite instalar con npx
install.sh, install.ps1 eligen el Node más alto, descargan el repositorio y corren scripts/instalar.mjs
scripts/                instalador, elección de Node, generador de agentes y verificador
docs/arte/              imágenes pixel art del README y su generador
docs/historial/         análisis y pruebas de las versiones anteriores
```

```
npm test                              # pruebas de los hooks, de la elección de Node, de la actualización y verificación del paquete
node scripts/agentes.mjs              # regenera agents/ y agents-copilot/ (edita aquí, no los .md)
node scripts/verificar.mjs            # nombres, totales, referencias, "Usada por", versiones, presupuesto
node scripts/elegir-node.mjs          # muestra las instalaciones de Node y cuál usarían los hooks
node docs/arte/generar.mjs            # regenera las imágenes del README (toma la versión de VERSION)
claude plugin validate .              # valida el plugin de Claude Code
```

Para publicar una versión: cambia `VERSION`, `package.json`,
`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
`plugin.json` y la versión de las instrucciones de Codex en
`skills/lf-asistente/plantillas/documentos/bloque-instrucciones.md`;
agrega la sección en `CHANGELOG.md`; regenera las imágenes con
`node docs/arte/generar.mjs`; corre `npm test` (avisa si una versión no
cuadra) y crea la etiqueta `vX.Y.Z`.

El verificador comprueba que:

- Hay 1 núcleo, 40 skills, 5 entradas, 13 agentes, 12 hooks y 10 plantillas.
- Cada skill que carga un agente existe y coincide con la línea "Usada por" de la skill.
- Toda mención `lf-…` apunta a una pieza que existe.
- Las descripciones que carga el modelo suman 4,851 caracteres. El tope de referencia es 7,000, por el límite de Codex.

### Lo que hay que confirmar en cada instalación

- Detección de subagentes: `lf-guard-agentes` reconoce un subagente por los campos `agent_id` o `agent_type` del evento, o por una ruta de transcripción bajo `subagents/`. Si tu versión del asistente no manda ninguno, la primera barrera sigue siendo la lista `tools` de cada agente, que no incluye herramientas de escritura. Revísalo con `LF_HOOKS_DEBUG=1`.
- Precarga de skills en agentes: los agentes de Claude Code declaran `skills:`. Instalados como plugin, las skills quedan con prefijo (`legacyforge:lf-comprension`); hay que confirmar que el agente las encuentra con el nombre sin prefijo. En Copilot, el cuerpo del agente le pide cargarlas.
- Nombres de herramientas de Copilot: los agentes usan `read`, `search`, `runCommands` y `fetch`. Confírmalos en tu versión de VS Code.
- Las salidas no se pueden reescribir: un hook no puede cambiar lo que una herramienta integrada ya devolvió. lf-guard-secretos avisa y lf-salidas guarda la copia enmascarada. Para que el modelo nunca vea una salida completa, el asistente usa el registrador `salida`.
- Archivos de secretos en `.gitignore`: `.env` puede no ser visible para la búsqueda del asistente. Aun así, el hook bloquea cualquier lectura directa.

<details>
<summary><b>📼 Qué se rescató del paquete 0.4 y qué se descartó</b></summary>

## Qué se rescató del paquete 0.4 y qué se descartó

| Del paquete 0.4 | Destino en 1.0 |
|---|---|
| `comunicacion.md`: registro según propósito, topes, recorte, preguntas, canal, formato en pantalla, los tres encabezados | Rescatado en `lf-comunicacion` (+ `references/recorte.md`) y `lf-asistente/references/entrega.md` |
| `solucion.md`: la mejor solución, precedentes, no copiar el desorden, ventana opcional, plazo, dimensionar | Rescatado en `lf-solucion`, `lf-refactor`, `lf-alcance` y `lf-oportunidades` (reporte de deuda) |
| `proyecto-de-trabajo.md` | Rescatado en `lf-asistente/references/proyecto.md` |
| `tipos-de-tarea.md` y "el desarrollador es tu copiloto" | Rescatados en `lf-delegacion` y `references/tipos.md`, con la escalera de atasco |
| `punto-focal.md` (las ocho preguntas, precedentes, desorden) | Repartido entre `lf-comprension`, `lf-solucion` y `lf-desorden` |
| `simulacion.md` (técnicas de caja negra, ficha de entornos) | Rescatado en `lf-simulacion`, `lf-entornos` y `lf-plantilla-entornos` |
| lf-change (estados, codificación heredada, respaldo) | Rescatado en `lf-cambio` y `lf-legado`. El respaldo pasa a un hook (`lf-respaldo`). |
| lf-branch, lf-diagnose (escalera de costo), lf-test (prioridad de casos, interrupciones), lf-optimize, lf-memory, lf-propose, lf-debate | Rescatados en `lf-versiones`, `lf-diagnostico`, `lf-pruebas`, `lf-rendimiento`, `lf-memoria`, `lf-oportunidades` y `lf-debate` |
| Plantillas SETUP, ARCHITECTURE y PRODUCT, `exploracion.md`, `conceptos.md`, bloque gestionado de lf-init, lf-help | Rescatados en `plantillas/documentos/`, `lf-documentador`, `/lf-configurar` y `/lf-ayuda` |
| `lf-guard.mjs`: APPLY exacto, secretos, git, ramas protegidas, clasificación de herramientas, parches de Codex, depuración | Rescatado y ampliado en `lf-hooks.mjs`: escritura por terminal, agentes, producción, respaldo, formato, salidas, informe, inicio y cierre |
| Lista de comprobación del crítico, pasos del verificador | Rescatados en `lf-critico` y `lf-verificador` |
| Lanzamiento de ayudantes por umbrales (commits, archivos leídos) | Descartado. Los agentes se lanzan por definición (`lf-orquestacion`). |
| Agentes que escribían borradores, notas o archivos de avance | Descartado. Los agentes no escriben; el asistente guarda en el expediente. |
| Excepciones de lf-guard para SETUP, ARCHITECTURE, PRODUCT, AGENTS y borradores | Descartado. Esos documentos piden APPLY; solo `.legacyforge/` queda exenta. |
| Skills por fase (`lf-analyze`, `lf-diagnose`, `lf-change`…) con su propia orquestación | Descartado. Una skill por habilidad; los flujos viven en `lf-asistente/references/flujos.md`. |
| lf-core, lf-team, lf-delegate (como contenedores) | Descartados como piezas. Su contenido útil quedó en el núcleo, en `lf-orquestacion` y en `lf-delegacion`. |
| lf-setup, lf-architecture y lf-product como skills sueltas | Descartadas. Las reemplaza el Documentador con `/lf-configurar`. |
| Nombres en inglés (`lf-change`, `lf-test`…) | Descartados. Todo en español, como la definición. |
| `.lf-change-respaldo/`, `.lf-borradores/`, `.lf-setup-progreso.md` | Descartados. Todo se guarda en `.legacyforge/`. |

</details>

<p align="center"><img src="docs/arte/separador.svg" alt="" width="960"></p>
<p align="center"><sub>GAME OVER? · <code>/lf-ayuda</code> para continuar · <a href="CHANGELOG.md">registro de cambios</a></sub></p>

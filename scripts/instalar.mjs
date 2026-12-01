#!/usr/bin/env node
// Instalador de LegacyForge para Claude Code, GitHub Copilot y Codex.
//
// Desde el repositorio, sin clonar:
//   curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash
//   irm https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.ps1 | iex
//   npx github:thejoemr/legacy-forge -- --harness claude
// Desde un clon:
//   node scripts/instalar.mjs --harness claude --scope project --project ~/src/facturacion
//
// Actualizar una instalación (la de usuario y la del proyecto, si hay):
//   curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash -s -- --update --dry-run
//   node scripts/instalar.mjs --update --project ~/src/facturacion
//
// node scripts/instalar.mjs --help muestra todas las opciones.
// Siempre quita lo que haya dejado LegacyForge 0.4 en los mismos lugares.
// Al instalar deja un manifiesto local (scripts/actualizacion.mjs) en
// ~/.legacyforge-instalaciones/, nunca dentro del proyecto.
//
// Node de los hooks: se buscan todas las instalaciones de Node de la
// máquina (PATH, nvm, nvm-windows, fnm, volta, asdf, mise, n, nodenv,
// Homebrew, scoop, instalador del sistema), se elige la versión más alta
// que cumpla el mínimo y su ruta absoluta queda en los comandos de los
// hooks. Así no los afecta la versión que fije un proyecto (.nvmrc,
// .node-version, .tool-versions). --node RUTA fuerza un ejecutable.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NODE_MINIMO, elegirNode, versionOf, comandoNode } from './elegir-node.mjs';
import {
  CARPETA, aplicar, borrarManifiesto, compararVersion, comprobar, escribirManifiesto,
  hashesTrasAplicar, instalacionesEn, planear, resumir,
} from './actualizacion.mjs';
import { buscarRestos, comprobarLimpia, describirRestos, hayRestos, limpiar } from './limpieza.mjs';
import { comandoSacar, escribirBloqueCodex, excluirDeGit, quitarBloqueCodex } from './local.mjs';

const PKG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = os.homedir();
const VERSION = fs.readFileSync(path.join(PKG, 'VERSION'), 'utf8').trim();

// Lo que dejó 0.4 y ya no existe en 1.0.
const SKILLS_04 = ['lf-analyze', 'lf-architecture', 'lf-branch', 'lf-change', 'lf-core',
  'lf-delegate', 'lf-diagnose', 'lf-explain', 'lf-help', 'lf-init', 'lf-memory',
  'lf-optimize', 'lf-product', 'lf-propose', 'lf-setup', 'lf-team', 'lf-test'];
const AGENTS_04 = ['lf-explorador', 'lf-simulador', 'lf-escenarios'];
// Skills de 1.0 que cambiaron de nombre: se quitan al instalar y desinstalar.
const SKILLS_RENOMBRADAS = ['lf-iniciar']; // ahora lf-configurar

const SKILLS = fs.readdirSync(path.join(PKG, 'skills')).filter((d) => d.startsWith('lf-'));
const AGENTS = fs.readdirSync(path.join(PKG, 'agents')).map((f) => f.replace(/\.md$/, ''));

const USAGE = `Instalador de LegacyForge ${VERSION}

Opciones:
  --harness LISTA   claude, copilot, codex o all (separados por coma).
                    Sin esta opción se detectan los asistentes instalados.
  --scope ÁMBITO    user (todos tus proyectos, por defecto) o project.
  --project RUTA    Carpeta del proyecto para --scope project y para los
                    hooks de Copilot. Por defecto, la carpeta actual.
  --no-hooks        No instala los hooks (no recomendado: hacen cumplir
                    APPLY, secretos, git y producción fuera del modelo).
  --no-agents       No instala los agentes (el asistente hará cada encargo
                    como una pasada aparte).
  --node RUTA       Node con el que corren los hooks. Sin esta opción se
                    usa el más alto instalado (${NODE_MINIMO} o posterior).
  --uninstall       Quita LegacyForge (1.0 y 0.4) sin tocar nada más.
  --update          Actualiza lo que ya está instalado (a nivel de usuario
                    y en --project), con las mismas opciones con que se
                    instaló. Respalda lo que reemplaza o borra. Con
                    --dry-run solo muestra el plan.
  --conservar-editados
                    Con --update: no reemplaza ni borra los archivos de
                    LegacyForge que cambiaste después de instalar.
  --forzar          Con --update: permite instalar una versión anterior.
  --limpiar         Reinstala de cero: quita todo lo que dejó cualquier
                    versión (0.1 en adelante) en tu HOME y en --project,
                    lo respalda en ~/.legacyforge-instalaciones/respaldos/
                    e instala limpio. Quita también el bloque de
                    AGENTS.md/CLAUDE.md y mueve SETUP, ARCHITECTURE y
                    PRODUCT a .legacyforge/documentos/. Al final comprueba
                    que solo quede la instalación nueva. No toca la memoria.
  --con-restos-de-trabajo
                    Con --limpiar: también los borradores y respaldos de
                    0.x (.lf-borradores/, .lf-change-respaldo/…), al respaldo.
  --dry-run         Muestra lo que haría, sin cambiar nada.
  -h, --help        Esta ayuda.

A nivel de usuario, los hooks solo actúan en proyectos preparados con
/lf-configurar. Con --scope project actúan siempre en ese proyecto.`;

// ---------------------------------------------------------------- opciones

const opt = { harness: [], scope: 'user', project: process.cwd(), hooks: true,
  agents: true, uninstall: false, dryRun: false, node: null, update: false,
  conservar: false, forzar: false, manifiesto: true, limpiar: false, conRestos: false };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const val = () => {
    if (argv[i + 1] === undefined) fail(`falta el valor de ${a}`);
    return argv[++i];
  };
  if (a === '--harness' || a === '-t') opt.harness.push(...val().split(','));
  else if (a === '--scope' || a === '-s') opt.scope = val();
  else if (a === '--project' || a === '-p') opt.project = val();
  else if (a === '--no-hooks') opt.hooks = false;
  else if (a === '--hooks') opt.hooks = true; // compatibilidad con 0.4
  else if (a === '--no-agents') opt.agents = false;
  else if (a === '--node') opt.node = val();
  else if (a.startsWith('--node=')) opt.node = a.slice(7);
  else if (a === '--uninstall') opt.uninstall = true;
  else if (a === '--dry-run') opt.dryRun = true;
  else if (a === '--update') opt.update = true;
  else if (a === '--conservar-editados') opt.conservar = true;
  else if (a === '--forzar') opt.forzar = true;
  else if (a === '--limpiar' || a === '--clean') opt.limpiar = true;
  else if (a === '--con-restos-de-trabajo') opt.conRestos = true;
  else if (a === '--sin-manifiesto') opt.manifiesto = false; // uso interno de --update
  else if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
  else if (a === '--') continue;
  else fail(`opción desconocida: ${a}\n\n${USAGE}`);
}

function fail(m) {
  console.error(`error: ${m}`);
  process.exit(1);
}

if (!['user', 'project'].includes(opt.scope)) fail('--scope debe ser user o project');
if (opt.limpiar && (opt.update || opt.uninstall)) fail('--limpiar no se combina con --update ni --uninstall');
opt.project = path.resolve(opt.project.replace(/^~(?=$|[\\/])/, HOME));
if (!fs.existsSync(opt.project)) fail(`no existe la carpeta del proyecto: ${opt.project}`);

function onPath(cmd) {
  const r = process.platform === 'win32'
    ? spawnSync('where', [cmd], { stdio: 'ignore' })
    : spawnSync('sh', ['-c', `command -v ${cmd}`], { stdio: 'ignore' });
  return r.status === 0;
}

let harness = opt.harness.flatMap((h) => (h === 'all' ? ['claude', 'copilot', 'codex'] : [h]))
  .map((h) => h.trim()).filter(Boolean);
for (const h of harness) {
  if (!['claude', 'copilot', 'codex'].includes(h)) fail(`asistente desconocido: ${h}`);
}
if (!harness.length && !opt.update) {
  if (onPath('claude') || fs.existsSync(path.join(HOME, '.claude'))) harness.push('claude');
  if (onPath('copilot') || onPath('code') || fs.existsSync(path.join(HOME, '.copilot'))) harness.push('copilot');
  if (onPath('codex') || fs.existsSync(path.join(HOME, '.codex'))) harness.push('codex');
  if (!harness.length) fail('no detecté Claude Code, Copilot ni Codex. Indica cuál con --harness claude|copilot|codex|all');
  console.log(`Asistentes detectados: ${harness.join(', ')}`);
}
harness = [...new Set(harness)];

// ------------------------------------------------------------- operaciones

const log = (m) => console.log(m);
function act(desc, fn) {
  if (opt.dryRun) log(`  [dry-run] ${desc}`);
  else fn();
}
function rm(p) {
  if (fs.existsSync(p)) act(`borrar ${p}`, () => fs.rmSync(p, { recursive: true, force: true }));
}
function copyDir(from, to) {
  act(`copiar ${path.relative(PKG, from)} -> ${to}`, () => {
    fs.rmSync(to, { recursive: true, force: true });
    fs.cpSync(from, to, { recursive: true });
  });
}
function copyFile(from, to) {
  act(`copiar ${path.relative(PKG, from)} -> ${to}`, () => {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  });
}
function pruneEmpty(dir) {
  if (opt.dryRun) return;
  try { if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir); } catch { /* no existe */ }
}

function skills(dir) {
  for (const s of [...SKILLS_04, ...SKILLS_RENOMBRADAS]) rm(path.join(dir, s));
  if (opt.uninstall) {
    for (const s of SKILLS) rm(path.join(dir, s));
    pruneEmpty(dir);
    log(`  skills quitadas de ${dir}`);
    return;
  }
  for (const s of SKILLS) copyDir(path.join(PKG, 'skills', s), path.join(dir, s));
  log(`  skills (${SKILLS.length})   -> ${dir}`);
}

function agents(dir, ext, srcDir) {
  for (const a of AGENTS_04) for (const e of ['.md', '.agent.md']) rm(path.join(dir, a + e));
  if (opt.uninstall || !opt.agents) {
    for (const a of AGENTS) rm(path.join(dir, a + ext));
    pruneEmpty(dir);
    if (opt.uninstall) log(`  agentes quitados de ${dir}`);
    return;
  }
  for (const a of AGENTS) copyFile(path.join(PKG, srcDir, `${a}${ext}`), path.join(dir, a + ext));
  log(`  agentes (${AGENTS.length})  -> ${dir}`);
}

// Combina los hooks en un settings.json sin tocar lo demás. Quita las
// entradas de LegacyForge 0.4 (lf-guard.mjs) y las de 1.0 antes de agregar.
function settings(file, command) {
  let cur = {};
  if (fs.existsSync(file)) {
    try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
      log(`  aviso: ${file} no es JSON válido; no lo toco. Agrega los hooks a mano (hooks/settings-claude.json).`);
      return;
    }
  }
  const ours = (e) => /lf-hooks\.mjs|lf-guard\.mjs/.test(JSON.stringify(e));
  const hooks = cur.hooks || {};
  for (const ev of Object.keys(hooks)) {
    hooks[ev] = (hooks[ev] || []).filter((e) => !ours(e));
    if (!hooks[ev].length) delete hooks[ev];
  }
  if (command) {
    const tpl = JSON.parse(fs.readFileSync(path.join(PKG, 'hooks', 'settings-claude.json'), 'utf8'));
    for (const [ev, entries] of Object.entries(tpl.hooks)) {
      const fixed = JSON.parse(JSON.stringify(entries).replaceAll(
        JSON.stringify('node "$CLAUDE_PROJECT_DIR/.claude/hooks/lf-hooks.mjs"').slice(1, -1),
        JSON.stringify(command).slice(1, -1)));
      hooks[ev] = [...(hooks[ev] || []), ...fixed];
    }
  }
  if (Object.keys(hooks).length) cur.hooks = hooks; else delete cur.hooks;
  const backup = respaldoDeSettings(file);
  if (!command && Object.keys(cur).length === 0 && !fs.existsSync(backup)) {
    rm(file); // lo creó LegacyForge y quedó vacío
    return;
  }
  act(`actualizar ${file}`, () => {
    respaldarSettings(file);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(cur, null, 2)}\n`);
  });
}

// La copia del settings.json original del equipo. En el ámbito de
// proyecto vive fuera del proyecto, para que nada de LegacyForge se
// versione; a nivel de usuario, junto al archivo, como siempre.
function respaldoDeSettings(file) {
  if (opt.scope === 'user') return `${file}.antes-de-legacyforge`;
  const slug = `${path.basename(opt.project).replace(/[^\w.-]/g, '_')}-${
    Buffer.from(path.resolve(opt.project)).toString('base64url').slice(-8)}`;
  return path.join(CARPETA, 'respaldos', 'settings-originales', slug, `${path.basename(file)}.antes-de-legacyforge`);
}
function respaldarSettings(file) {
  const backup = respaldoDeSettings(file);
  if (fs.existsSync(file) && !fs.existsSync(backup)) {
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    fs.copyFileSync(file, backup);
  }
}

// El Node de los hooks se elige una vez y se reutiliza para cada asistente.
let hookNode = null;
function nodeDeLosHooks() {
  if (hookNode) return hookNode;
  if (opt.node) {
    const bin = path.resolve(opt.node.replace(/^~(?=$|[\\/])/, HOME));
    const v = versionOf(bin);
    if (!v) fail(`--node: "${bin}" no es un ejecutable de Node que funcione`);
    if (v[0] < NODE_MINIMO) fail(`--node: "${bin}" es Node ${v.join('.')}; los hooks necesitan ${NODE_MINIMO} o superior`);
    hookNode = { path: bin, texto: v.join('.'), origen: 'indicado con --node' };
  } else {
    const { elegido, todos } = elegirNode();
    if (!elegido) {
      const vistas = todos.map((n) => n.texto).join(', ') || 'ninguna';
      fail(`los hooks necesitan Node.js ${NODE_MINIMO} o superior y no encontré ninguno (instalaciones vistas: ${vistas}).\n` +
        `Instala Node ${NODE_MINIMO}+ y vuelve a correr el instalador, o indica uno con --node RUTA.`);
    }
    hookNode = { ...elegido, origen: `el más alto de ${todos.length} instalado(s)` };
  }
  hookNode.cmd = comandoNode(hookNode.path);
  log(`Node para los hooks: ${hookNode.texto} (${hookNode.origen})\n  ${hookNode.path}`);
  return hookNode;
}

// Cambia el "node " inicial de cada comando por el Node elegido.
function conNode(entry, n) {
  if (Array.isArray(entry)) return entry.map((e) => conNode(e, n));
  if (!entry || typeof entry !== 'object') return entry;
  const out = {};
  for (const [k, v] of Object.entries(entry)) out[k] = conNode(v, n);
  if (typeof entry.command === 'string' && /^node\s/.test(entry.command)) {
    const rest = entry.command.replace(/^node\s+/, '');
    out.command = `${n.cmd.command} ${rest}`;
    if (n.cmd.windows) out.windows = `${n.cmd.windows} ${rest}`;
  }
  return out;
}

// ---------------------------------------------------------------- asistentes

function claude() {
  const base = opt.scope === 'user' ? path.join(HOME, '.claude') : path.join(opt.project, '.claude');
  log(`Claude Code (${opt.scope === 'user' ? 'usuario' : 'proyecto'}):`);
  skills(path.join(base, 'skills'));
  agents(path.join(base, 'agents'), '.md', 'agents');
  const hooksDir = path.join(base, 'hooks');
  rm(path.join(hooksDir, 'lf-guard.mjs'));
  rm(path.join(hooksDir, 'lf-hooks-config.mjs'));
  // En el proyecto, los hooks van en settings.local.json (personal, no se
  // versiona); del settings.json del equipo se quitan las entradas viejas.
  const file = path.join(base, opt.scope === 'user' ? 'settings.json' : 'settings.local.json');
  const delEquipo = path.join(base, 'settings.json');
  if (opt.scope === 'project' && fs.existsSync(delEquipo)) {
    const t = fs.readFileSync(delEquipo, 'utf8');
    if (/lf-hooks\.mjs|lf-guard\.mjs/.test(t)) {
      settings(delEquipo, null);
      log(`  hooks quitados del settings.json del equipo (respaldo fuera del proyecto)`);
    }
  }
  if (opt.uninstall || !opt.hooks) {
    rm(path.join(hooksDir, 'lf-hooks.mjs'));
    if (fs.existsSync(file)) settings(file, null);
    pruneEmpty(hooksDir);
    if (opt.uninstall) { pruneEmpty(base); log('  hooks quitados'); }
    return;
  }
  const n = nodeDeLosHooks();
  copyFile(path.join(PKG, 'hooks', 'lf-hooks.mjs'), path.join(hooksDir, 'lf-hooks.mjs'));
  const script = opt.scope === 'user'
    ? `"${path.join(hooksDir, 'lf-hooks.mjs').replace(/\\/g, '/')}" --solo-preparados`
    : '"$CLAUDE_PROJECT_DIR/.claude/hooks/lf-hooks.mjs"';
  const command = `${n.cmd.command} ${script}`;
  settings(file, command);
  log(`  hooks       -> ${file}`);
}

function copilotHooks(project) {
  const dir = path.join(project, '.github', 'hooks');
  rm(path.join(dir, 'lf-guard.mjs'));
  if (opt.uninstall || !opt.hooks) {
    rm(path.join(dir, 'lf-hooks.mjs'));
    rm(path.join(dir, 'legacyforge.json'));
    pruneEmpty(dir);
    pruneEmpty(path.dirname(dir));
    return;
  }
  const n = nodeDeLosHooks();
  copyFile(path.join(PKG, 'hooks', 'lf-hooks.mjs'), path.join(dir, 'lf-hooks.mjs'));
  const tpl = JSON.parse(fs.readFileSync(path.join(PKG, 'hooks', 'copilot-hooks.json'), 'utf8'));
  const file = path.join(dir, 'legacyforge.json');
  act(`escribir ${file}`, () => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(conNode(tpl, n), null, 2)}\n`);
  });
  log(`  hooks       -> ${dir}`);
}

function copilot(sharedDone) {
  log(`GitHub Copilot (${opt.scope === 'user' ? 'usuario' : 'proyecto'}):`);
  if (opt.scope === 'user') {
    if (!sharedDone) skills(path.join(HOME, '.agents', 'skills'));
    agents(path.join(HOME, '.copilot', 'agents'), '.agent.md', 'agents-copilot');
    if (opt.hooks && !opt.uninstall) {
      log('  hooks: en Copilot van por proyecto. Repite con --scope project --project <ruta> en cada proyecto.');
    }
  } else {
    if (!sharedDone) skills(path.join(opt.project, '.agents', 'skills'));
    for (const a of AGENTS_04) rm(path.join(opt.project, '.claude', 'agents', `${a}.md`)); // ubicación de 0.4
    agents(path.join(opt.project, '.github', 'agents'), '.agent.md', 'agents-copilot');
    copilotHooks(opt.project);
    pruneEmpty(path.join(opt.project, '.claude', 'agents'));
    pruneEmpty(path.join(opt.project, '.claude'));
  }
}

function codex(sharedDone) {
  log(`Codex (${opt.scope === 'user' ? 'usuario' : 'proyecto'}):`);
  const dir = opt.scope === 'user' ? path.join(HOME, '.agents', 'skills') : path.join(opt.project, '.agents', 'skills');
  if (!sharedDone) skills(dir);
  else if (!opt.uninstall) log(`  skills      -> ${dir} (compartidas con Copilot)`);
  pruneEmpty(path.dirname(dir));
  // Codex no tiene hooks: sus instrucciones van en su AGENTS.md a nivel de
  // usuario y solo aplican en proyectos preparados. Nunca en el proyecto.
  if (opt.uninstall) {
    if (quitarBloqueCodex({ home: HOME, dryRun: opt.dryRun })) log('  instrucciones quitadas de ~/.codex/AGENTS.md');
  } else {
    const { estado, archivo } = escribirBloqueCodex({ pkg: PKG, home: HOME, dryRun: opt.dryRun });
    log(`  instrucciones -> ${archivo}${estado === 'igual' ? ' (sin cambios)' : ''}`);
    log('  Codex no tiene subagentes ni hooks: el asistente hace cada encargo como una pasada de solo lectura.');
  }
}

// Nada de LegacyForge se versiona en el proyecto: .git/info/exclude.
function excluirDelProyecto(proyecto) {
  const r = excluirDeGit(proyecto, { dryRun: opt.dryRun });
  if (r.sinGit) {
    log('  El proyecto no usa git: excluye tú .legacyforge/ y las carpetas lf- en tu control de versiones.');
    return;
  }
  if (r.cambio) log(`  ${opt.dryRun ? '[dry-run] ' : ''}excluido de git en ${r.archivo} (local, no se versiona)`);
  if (r.versionados.length) {
    log(`  Atención: ${r.versionados.length} archivo(s) de LegacyForge ya están versionados. Para sacarlos`);
    log(`  del repositorio sin borrarlos: ${comandoSacar(r.versionados)} (y el commit).`);
  }
}

// --------------------------------------------------------------------- main

if (opt.update) {
  await actualizar();
  process.exit(process.exitCode || 0);
}
if (opt.dryRun) log('Modo dry-run: no se cambia nada.');
log(opt.uninstall ? 'Desinstalando LegacyForge...'
  : `${opt.limpiar ? 'Reinstalando de cero' : 'Instalando'} LegacyForge ${VERSION}`);
// Antes de copiar nada: si no hay un Node válido para los hooks, se
// detiene aquí y no deja una instalación a medias.
const llevaHooks = opt.hooks && !opt.uninstall &&
  (harness.includes('claude') || (harness.includes('copilot') && opt.scope === 'project'));
if (llevaHooks) nodeDeLosHooks();
let restos = null;
if (opt.limpiar) {
  restos = buscarRestos({ home: HOME, proyecto: opt.project, conRestos: opt.conRestos });
  log('');
  log(opt.dryRun ? 'Se quitaría (de cualquier versión), con respaldo:' : 'Quitando lo que dejó cualquier versión anterior:');
  describirRestos(restos, log);
  if (opt.scope === 'project' && restos.borrar.some((x) => x.ambito === 'usuario')) {
    log('  Atención: también se quita lo instalado a nivel de usuario, que sirve a todos tus');
    log('  proyectos. Si lo usas en otros, reinstala a nivel de usuario (--scope user).');
  }
  if (!opt.dryRun) {
    const l = limpiar(restos);
    if (l.respaldo) log(`  Respaldo: ${l.respaldo}`);
  }
  log('');
  log('Instalación limpia:');
}
let shared = false;
if (harness.includes('claude')) claude();
if (harness.includes('copilot')) { copilot(false); shared = true; }
if (harness.includes('codex')) codex(shared);
if (opt.scope === 'project' && !opt.uninstall) {
  log('Git del proyecto:');
  excluirDelProyecto(opt.project);
}

if (!opt.dryRun && opt.manifiesto) {
  const raiz = opt.scope === 'user' ? HOME : opt.project;
  if (opt.uninstall) borrarManifiesto(opt.scope, raiz);
  else {
    escribirManifiesto({ scope: opt.scope, raiz, version: VERSION, origen: PKG, harness,
      hooks: opt.hooks, agents: opt.agents,
      node: hookNode ? { ...hookNode, forzado: !!opt.node } : null });
  }
}

if (restos && !opt.dryRun) {
  // Una instalación limpia se comprueba, no se supone.
  const c = comprobarLimpia({ home: HOME, proyecto: opt.project, scope: opt.scope, harness, version: VERSION });
  log('');
  if (c.problemas.length) {
    log(`Comprobación: NO quedó limpia (${c.problemas.length}):`);
    for (const p of c.problemas) log(`  × ${p}`);
    process.exitCode = 1;
  } else {
    log('Comprobación: limpia. Lo único de LegacyForge que queda es la instalación nueva.');
  }
  for (const p of c.pendientes) log(`  Pendiente: ${p}`);
}

if (!opt.uninstall) {
  log('');
  log('Listo. Abre una sesión nueva de tu asistente en el proyecto y escribe /lf-ayuda');
  log('(en Codex, $lf-ayuda). La primera vez en un proyecto, /lf-configurar.');
  if (opt.scope === 'user' && opt.hooks) {
    log('Los hooks se activan en cada proyecto cuando lo preparas con /lf-configurar.');
  }
  if (hookNode) log('Si actualizas o desinstalas Node, vuelve a correr el instalador para que los hooks usen el nuevo.');
}

// ------------------------------------------------------------ actualizar

async function actualizar() {
  const encontradas = instalacionesEn({ home: HOME, proyecto: opt.project });
  if (!encontradas.length) {
    fail('no encontré LegacyForge instalado (ni a nivel de usuario ni en el proyecto). ' +
      'Para instalarlo, corre el instalador sin --update.');
  }
  if (opt.harness.length) {
    log('Aviso: --harness no aplica con --update; se actualiza lo que ya está instalado.');
  }
  log(`${opt.dryRun ? 'Plan de actualización' : 'Actualizando'} a LegacyForge ${VERSION}`);
  let problemas = 0;
  for (const inst of encontradas) {
    const donde = inst.scope === 'user' ? `usuario (${HOME})` : `proyecto (${inst.raiz})`;
    log('');
    log(`Ámbito ${donde}: ${inst.version || 'versión desconocida'} → ${VERSION}`);
    log(`  Asistentes: ${inst.harness.join(', ')}${inst.hooks ? '' : ' · sin hooks'}${inst.agents ? '' : ' · sin agentes'}`);
    if (!inst.conManifiesto) {
      log('  Sin manifiesto (instalación anterior a 1.1): no puedo distinguir tus cambios de lo');
      log('  que solo quedó viejo; lo distinto se reemplaza, con respaldo.');
    }
    const viejo = inst.version && compararVersion(VERSION, inst.version) < 0;
    if (viejo) log(`  Aviso: este paquete (${VERSION}) es anterior a lo instalado (${inst.version}).`);

    // El Node de los hooks: el que se forzó al instalar si sigue sirviendo, si no el más alto.
    let node = null;
    const llevaHooks = inst.hooks && (inst.harness.includes('claude') ||
      (inst.harness.includes('copilot') && inst.scope === 'project'));
    if (llevaHooks) {
      const previo = inst.node && inst.node.forzado ? inst.node.path : null;
      const pedido = opt.node || previo;
      const v = pedido ? versionOf(pedido) : null;
      if (pedido && v && v[0] >= NODE_MINIMO) {
        node = { path: pedido, texto: v.join('.'), forzado: true };
      } else {
        if (opt.node) fail(`--node: "${opt.node}" no sirve para los hooks (necesitan Node ${NODE_MINIMO}+)`);
        const { elegido } = elegirNode();
        if (!elegido) fail(`los hooks necesitan Node ${NODE_MINIMO} o superior y no encontré ninguno.`);
        node = { ...elegido, forzado: false };
      }
      const antes = inst.node?.path;
      log(`  Node de los hooks: ${node.texto}${antes && antes !== node.path ? ` (antes ${antes})` : ''}`);
    }

    let plan;
    try {
      plan = planear({ instalador: fileURLToPath(import.meta.url), inst, node });
    } catch (e) { fail(e.message); }
    const r = resumir(plan.acciones);
    log(`  Archivos: ${r.nuevos} nuevos, ${r.actualizados} se actualizan, ${r.sobran} sobran y se borran, ${r.iguales} iguales.`);
    if (r.entran.length) log(`  Entran: ${r.entran.join(', ')}`);
    if (r.salen.length) log(`  Salen: ${r.salen.join(', ')}`);
    if (r.editados.length) {
      log(`  Cambiados por ti después de instalar (${r.editados.length}):`);
      for (const e of r.editados) log(`    ${e}`);
    }
    if (r.sobranEditados.length) {
      log(`  Ya no están en el paquete y son tuyos o los cambiaste (${r.sobranEditados.length}):`);
      for (const e of r.sobranEditados) log(`    ${e}`);
    }
    let hayCambios = plan.acciones.some((x) => x.accion !== 'igual');
    // Lo que no pasa por la comparación de archivos: las instrucciones de
    // Codex (en su AGENTS.md de usuario) y la exclusión de git del proyecto.
    if (inst.harness.includes('codex')) {
      const c = escribirBloqueCodex({ pkg: PKG, home: HOME, dryRun: true });
      if (c.estado !== 'igual') {
        log(`  Instrucciones de Codex (${c.archivo}): ${c.estado === 'nuevo' ? 'se agregan' : 'se actualizan'}`);
        if (!opt.dryRun) escribirBloqueCodex({ pkg: PKG, home: HOME });
      }
    }
    if (inst.scope === 'project') excluirDelProyecto(inst.raiz);
    if (!hayCambios) log('  Nada que actualizar.');

    if (opt.dryRun || !hayCambios) {
      fs.rmSync(plan.tmp, { recursive: true, force: true });
      if (!opt.dryRun && inst.version !== VERSION) {
        escribirManifiesto({ scope: inst.scope, raiz: inst.raiz, version: VERSION, origen: PKG,
          harness: inst.harness, hooks: inst.hooks, agents: inst.agents, node });
      }
      continue;
    }
    if (viejo && !opt.forzar) {
      fs.rmSync(plan.tmp, { recursive: true, force: true });
      fail('no se baja de versión sin --forzar.');
    }
    const hecho = aplicar({ inst, acciones: plan.acciones, conservar: opt.conservar, versionNueva: VERSION });
    const archivos = hashesTrasAplicar(inst, plan.acciones, hecho.conservados);
    const file = escribirManifiesto({ scope: inst.scope, raiz: inst.raiz, version: VERSION, origen: PKG,
      harness: inst.harness, hooks: inst.hooks, agents: inst.agents, node });
    // El manifiesto lleva el hash del paquete para lo conservado.
    const m = JSON.parse(fs.readFileSync(file, 'utf8'));
    m.archivos = archivos;
    fs.writeFileSync(file, `${JSON.stringify(m, null, 2)}\n`);
    const c = comprobar({ inst, acciones: plan.acciones, conservados: hecho.conservados, node });
    fs.rmSync(plan.tmp, { recursive: true, force: true });
    log(`  Hecho: ${hecho.escritos} escritos, ${hecho.borrados} borrados` +
      (hecho.conservados.length ? `, ${hecho.conservados.length} conservados como los tenías` : '') + '.');
    if (hecho.respaldo) log(`  Respaldo: ${hecho.respaldo}`);
    for (const p of c.pruebas) log(`  Hook ${p.rel}: ${p.ok ? 'arranca' : 'NO arranca'}`);
    for (const p of c.problemas) log(`  × ${p}`);
    problemas += c.problemas.length;
  }
  log('');
  if (opt.dryRun) log('Solo es el plan; no se cambió nada. Para aplicarlo, repite sin --dry-run.');
  else if (problemas) {
    log(`Quedaron ${problemas} problema(s). Lo reemplazado está en el respaldo (${CARPETA}/respaldos).`);
    process.exitCode = 1;
  } else log('Listo. Abre una sesión nueva de tu asistente para que cargue lo actualizado.');
}

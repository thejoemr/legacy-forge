// Manifiesto de instalación y actualización de LegacyForge.
// Lo usa scripts/instalar.mjs: escribe el manifiesto al instalar y, con
// --update, calcula y aplica el plan.
//
// Todo lo que este módulo guarda es local de la máquina y nunca entra a
// un repositorio: vive en ~/.legacyforge-instalaciones/
//   usuario.json                  instalación a nivel de usuario
//   proyecto-<carpeta>-<hash>.json instalación con --scope project
//   respaldos/<ámbito>-<de>-a-<a>-<fecha>/   lo que una actualización
//                                 reemplazó o borró, con indice.txt
//
// Cómo se calcula el plan: se instala la versión nueva en una carpeta
// temporal con las mismas opciones (asistentes, ámbito, hooks, agentes,
// Node) y se compara archivo por archivo con lo instalado. Así el plan
// es exactamente lo que haría el instalador, sin repetir su lógica.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

export const CARPETA = path.join(os.homedir(), '.legacyforge-instalaciones');

// ------------------------------------------------------------ utilidades

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const aRel = (p) => p.split(path.sep).join('/');
const aAbs = (raiz, rel) => path.join(raiz, ...rel.split('/'));

export function compararVersion(a, b) {
  const pa = String(a || '0.0.0').split('.').map(Number);
  const pb = String(b || '0.0.0').split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
}

function listar(dir, rel = '') {
  const out = [];
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...listar(path.join(dir, e.name), r));
    else if (e.isFile()) out.push(r);
  }
  return out;
}

// ------------------------------------------- qué es de LegacyForge

// Archivos que pone el instalador bajo la raíz del ámbito (HOME o el
// proyecto). Los generados (configuración de hooks) se regeneran siempre:
// conservan las entradas del equipo, así que no cuentan como "editados".
const GENERADOS = new Set(['.claude/settings.json', '.claude/settings.local.json', '.github/hooks/legacyforge.json']);
const NUESTRO = [
  /^\.claude\/skills\/lf-[^/]+\/.+/,
  /^\.claude\/agents\/lf-[^/]+\.md$/,
  /^\.claude\/hooks\/lf-(hooks|guard|hooks-config)\.mjs$/,
  /^\.agents\/skills\/lf-[^/]+\/.+/,
  /^\.copilot\/agents\/lf-[^/]+\.agent\.md$/,
  /^\.github\/agents\/lf-[^/]+\.agent\.md$/,
  /^\.github\/hooks\/lf-(hooks|guard)\.mjs$/,
];
const BASES = ['.claude/skills', '.claude/agents', '.claude/hooks', '.agents/skills',
  '.copilot/agents', '.github/agents', '.github/hooks'];

export function archivosNuestros(raiz) {
  const out = [];
  for (const b of BASES) {
    for (const r of listar(aAbs(raiz, b))) {
      const rel = `${b}/${r}`;
      if (NUESTRO.some((re) => re.test(rel))) out.push(rel);
    }
  }
  for (const g of GENERADOS) if (fs.existsSync(aAbs(raiz, g))) out.push(g);
  return out.sort();
}

function hashes(raiz) {
  return Object.fromEntries(archivosNuestros(raiz).filter((r) => !GENERADOS.has(r))
    .map((r) => [r, sha(aAbs(raiz, r))]));
}

// ------------------------------------------------------------ manifiesto

function archivoManifiesto(scope, raiz) {
  if (scope === 'user') return path.join(CARPETA, 'usuario.json');
  const slug = path.basename(raiz).replace(/[^\w.-]/g, '_').slice(0, 40) || 'proyecto';
  const h = crypto.createHash('sha1').update(path.resolve(raiz)).digest('hex').slice(0, 8);
  return path.join(CARPETA, `proyecto-${slug}-${h}.json`);
}

export function leerManifiesto(scope, raiz) {
  try { return JSON.parse(fs.readFileSync(archivoManifiesto(scope, raiz), 'utf8')); } catch { return null; }
}

export function escribirManifiesto({ scope, raiz, version, origen, harness, hooks, agents, node }) {
  const file = archivoManifiesto(scope, raiz);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const data = {
    version, fecha: new Date().toISOString(), origen, scope, raiz: path.resolve(raiz),
    harness, hooks, agents,
    node: node ? { path: node.path, version: node.texto, forzado: !!node.forzado } : null,
    archivos: hashes(raiz),
  };
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  return file;
}

export function borrarManifiesto(scope, raiz) {
  fs.rmSync(archivoManifiesto(scope, raiz), { force: true });
}

// Sin manifiesto (instalaciones anteriores a 1.1): se deduce de lo que hay.
function deducir(scope, raiz) {
  const has = (rel) => fs.existsSync(aAbs(raiz, rel));
  const anyAgent = (dir, ext) => listar(aAbs(raiz, dir)).some((f) => /^lf-[^/]+$/.test(f) && f.endsWith(ext));
  const harness = [];
  if (has('.claude/skills/lf-asistente')) harness.push('claude');
  const copilot = scope === 'user'
    ? anyAgent('.copilot/agents', '.agent.md')
    : anyAgent('.github/agents', '.agent.md') || has('.github/hooks/lf-hooks.mjs');
  if (copilot) harness.push('copilot');
  else if (has('.agents/skills/lf-asistente')) harness.push('codex');
  if (!harness.length) return null;
  const conHooks = has('.claude/hooks/lf-hooks.mjs') || (scope === 'project' && has('.github/hooks/lf-hooks.mjs'));
  const llevaHooks = harness.includes('claude') || (harness.includes('copilot') && scope === 'project');
  const conAgentes = anyAgent('.claude/agents', '.md') || copilot;
  const llevaAgentes = harness.includes('claude') || harness.includes('copilot');
  let version = null;
  for (const h of ['.claude/hooks/lf-hooks.mjs', '.github/hooks/lf-hooks.mjs']) {
    try {
      const m = /LegacyForge (\d+\.\d+\.\d+)/.exec(fs.readFileSync(aAbs(raiz, h), 'utf8').slice(0, 300));
      if (m) { version = m[1]; break; }
    } catch { /* no está */ }
  }
  return {
    version, scope, raiz, harness, archivos: null, node: null,
    hooks: llevaHooks ? conHooks : true,
    agents: llevaAgentes ? conAgentes : true,
  };
}

export function instalacionesEn({ home, proyecto }) {
  const out = [];
  const u = leerManifiesto('user', home) || deducir('user', home);
  if (u) out.push({ ...u, scope: 'user', raiz: home, conManifiesto: !!u.archivos });
  if (path.resolve(proyecto) !== path.resolve(home)) {
    const p = leerManifiesto('project', proyecto) || deducir('project', proyecto);
    if (p) out.push({ ...p, scope: 'project', raiz: proyecto, conManifiesto: !!p.archivos });
  }
  return out;
}

// ----------------------------------------------------------------- plan

// Instala la versión nueva en una carpeta temporal con las mismas opciones.
function instalarEnTemporal({ instalador, inst, node }) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-actualizar-'));
  // Los settings se combinan con lo que ya tienen: se parte de los actuales.
  for (const f of ['settings.json', 'settings.local.json']) {
    const actual = aAbs(inst.raiz, `.claude/${f}`);
    if (fs.existsSync(actual)) {
      fs.mkdirSync(path.join(tmp, '.claude'), { recursive: true });
      fs.copyFileSync(actual, path.join(tmp, '.claude', f));
    }
  }
  // Nada de la preparación toca el HOME real (Codex, respaldos, manifiestos).
  const homeFalso = inst.scope === 'user' ? tmp : path.join(tmp, '.lf-home');
  fs.mkdirSync(homeFalso, { recursive: true });
  const args = [instalador, '--harness', inst.harness.join(','), '--scope', inst.scope,
    '--project', inst.scope === 'project' ? tmp : os.tmpdir(), '--sin-manifiesto'];
  if (!inst.hooks) args.push('--no-hooks');
  if (!inst.agents) args.push('--no-agents');
  if (node) args.push('--node', node.path);
  const env = { ...process.env, HOME: homeFalso, USERPROFILE: homeFalso, CODEX_HOME: path.join(homeFalso, '.codex') };
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', env, cwd: tmp });
  if (r.status !== 0) {
    fs.rmSync(tmp, { recursive: true, force: true });
    throw new Error(`no pude preparar la versión nueva:\n${(r.stderr || r.stdout || '').trim()}`);
  }
  fs.rmSync(path.join(tmp, '.claude', 'settings.json.antes-de-legacyforge'), { force: true });
  return tmp;
}

// En el ámbito de usuario, los comandos de los hooks llevan la ruta
// absoluta de la carpeta: se cambia la temporal por la real.
function texto(tmp, rel, raiz) {
  let t = fs.readFileSync(aAbs(tmp, rel), 'utf8');
  for (const [a, b] of [[tmp, raiz], [tmp.replace(/\\/g, '/'), raiz.replace(/\\/g, '/')]]) t = t.split(a).join(b);
  return t;
}

export function planear({ instalador, inst, node }) {
  const tmp = instalarEnTemporal({ instalador, inst, node });
  const nuevos = archivosNuestros(tmp);
  const actuales = archivosNuestros(inst.raiz);
  const anteriores = inst.archivos || null;
  const acciones = [];
  for (const rel of nuevos) {
    const abs = aAbs(inst.raiz, rel);
    const generado = GENERADOS.has(rel);
    const contenido = generado ? texto(tmp, rel, inst.raiz) : null;
    const hNuevo = generado ? null : sha(aAbs(tmp, rel));
    let accion;
    if (!fs.existsSync(abs)) accion = 'nuevo';
    else if (generado) accion = fs.readFileSync(abs, 'utf8') === contenido ? 'igual' : 'actualiza';
    else {
      const hActual = sha(abs);
      if (hActual === hNuevo) accion = 'igual';
      // Con manifiesto se sabe si lo cambió el humano después de instalar.
      else accion = anteriores && anteriores[rel] !== hActual ? 'editado' : 'actualiza';
    }
    acciones.push({ rel, accion, origen: aAbs(tmp, rel), contenido, generado });
  }
  const enNuevo = new Set(nuevos);
  for (const rel of actuales) {
    if (enNuevo.has(rel)) continue;
    // Un generado que ya no existe: solo tenía entradas de LegacyForge.
    if (GENERADOS.has(rel)) { acciones.push({ rel, accion: 'sobra' }); continue; }
    // Con manifiesto, lo que no instaló LegacyForge o cambió después es del humano.
    const suyo = anteriores && anteriores[rel] !== sha(aAbs(inst.raiz, rel));
    acciones.push({ rel, accion: suyo ? 'sobra-editado' : 'sobra' });
  }
  return { tmp, acciones };
}

export function resumir(acciones) {
  const de = (a) => acciones.filter((x) => x.accion === a);
  const pieza = (rel) => (/(?:skills|agents)\/(lf-[^/.]+)/.exec(rel) || [])[1] || null;
  const porPieza = new Map();
  for (const x of acciones) {
    const p = pieza(x.rel);
    if (p) (porPieza.get(p) || porPieza.set(p, []).get(p)).push(x.accion);
  }
  const SALE = ['sobra', 'sobra-editado'];
  return {
    nuevos: de('nuevo').length,
    actualizados: de('actualiza').length,
    iguales: de('igual').length,
    sobran: de('sobra').length,
    editados: de('editado').map((x) => x.rel),
    sobranEditados: de('sobra-editado').map((x) => x.rel),
    entran: [...porPieza].filter(([, a]) => a.every((s) => s === 'nuevo')).map(([p]) => p).sort(),
    salen: [...porPieza].filter(([, a]) => a.every((s) => SALE.includes(s))).map(([p]) => p).sort(),
  };
}

// --------------------------------------------------------------- aplicar

export function aplicar({ inst, acciones, conservar, versionNueva }) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ambito = inst.scope === 'user' ? 'usuario' : `proyecto-${path.basename(inst.raiz)}`;
  const respaldo = path.join(CARPETA, 'respaldos',
    `${ambito}-${inst.version || 'desconocida'}-a-${versionNueva}-${stamp}`);
  let respaldados = 0;
  const respaldar = (rel, motivo) => {
    const abs = aAbs(inst.raiz, rel);
    if (!fs.existsSync(abs)) return;
    const copia = aAbs(respaldo, rel);
    fs.mkdirSync(path.dirname(copia), { recursive: true });
    fs.copyFileSync(abs, copia);
    fs.appendFileSync(path.join(respaldo, 'indice.txt'), `${motivo}\t${rel}\n`);
    respaldados++;
  };
  const escribir = (x) => {
    const abs = aAbs(inst.raiz, x.rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    if (x.generado) fs.writeFileSync(abs, x.contenido);
    else fs.copyFileSync(x.origen, abs);
  };
  const tope = new Set(BASES.map((b) => aAbs(inst.raiz, b)));
  const borrar = (rel) => {
    fs.rmSync(aAbs(inst.raiz, rel), { force: true });
    let dir = path.dirname(aAbs(inst.raiz, rel));
    while (!tope.has(dir) && dir.startsWith(inst.raiz) && fs.existsSync(dir) && !fs.readdirSync(dir).length) {
      fs.rmdirSync(dir);
      dir = path.dirname(dir);
    }
  };
  const hecho = { escritos: 0, borrados: 0, conservados: [] };
  for (const x of acciones) {
    if (x.accion === 'nuevo') { escribir(x); hecho.escritos++; }
    else if (x.accion === 'actualiza') { respaldar(x.rel, 'reemplazado'); escribir(x); hecho.escritos++; }
    else if (x.accion === 'editado') {
      if (conservar) hecho.conservados.push(x.rel);
      else { respaldar(x.rel, 'reemplazado (tenía cambios tuyos)'); escribir(x); hecho.escritos++; }
    } else if (x.accion === 'sobra') { respaldar(x.rel, 'borrado (ya no está en el paquete)'); borrar(x.rel); hecho.borrados++; }
    else if (x.accion === 'sobra-editado') {
      if (conservar) hecho.conservados.push(x.rel);
      else { respaldar(x.rel, 'borrado (tenía cambios tuyos)'); borrar(x.rel); hecho.borrados++; }
    }
  }
  return { ...hecho, respaldo: respaldados ? respaldo : null };
}

// Lo que el manifiesto guarda como "de LegacyForge": lo conservado queda
// con el hash del paquete, así sigue contando como cambio del humano.
export function hashesTrasAplicar(inst, acciones, conservados) {
  const out = hashes(inst.raiz);
  for (const x of acciones) {
    if (!conservados.includes(x.rel)) continue;
    if (x.accion === 'editado') out[x.rel] = sha(x.origen);
    else delete out[x.rel];
  }
  return out;
}

export function comprobar({ inst, acciones, conservados, node }) {
  const problemas = [];
  for (const x of acciones) {
    if (conservados.includes(x.rel)) continue;
    const abs = aAbs(inst.raiz, x.rel);
    if (['sobra', 'sobra-editado'].includes(x.accion)) {
      if (fs.existsSync(abs)) problemas.push(`${x.rel} no se borró`);
    } else if (!fs.existsSync(abs)) problemas.push(`${x.rel} no quedó`);
    else if (x.generado ? fs.readFileSync(abs, 'utf8') !== x.contenido : sha(abs) !== sha(x.origen)) {
      problemas.push(`${x.rel} no quedó igual al paquete`);
    }
  }
  const pruebas = [];
  for (const rel of ['.claude/hooks/lf-hooks.mjs', '.github/hooks/lf-hooks.mjs']) {
    const abs = aAbs(inst.raiz, rel);
    if (!fs.existsSync(abs)) continue;
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-prueba-hook-'));
    const r = spawnSync(node?.path || process.execPath, [abs], {
      input: JSON.stringify({ hook_event_name: 'SessionStart', cwd, session_id: 'lf-actualizar' }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: cwd, LF_HOOKS_OFF: '' }, encoding: 'utf8', timeout: 15000,
    });
    fs.rmSync(cwd, { recursive: true, force: true });
    const ok = r.status === 0 && /LegacyForge/.test(r.stdout || '');
    pruebas.push({ rel, ok });
    if (!ok) problemas.push(`el hook ${rel} no arranca: ${(r.stderr || r.error?.message || `código ${r.status}`).trim().slice(0, 200)}`);
  }
  return { problemas, pruebas };
}

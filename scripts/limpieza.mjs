// Reinstalación de cero: quitar todo lo que dejó cualquier versión de
// LegacyForge y comprobar que lo único que queda es la instalación nueva.
// Lo usa scripts/instalar.mjs con --limpiar.
//
// Qué quita (con respaldo en ~/.legacyforge-instalaciones/respaldos/limpieza-<fecha>/):
// - En el HOME y en el proyecto: todo lo que se llame lf-* o legacyforge*
//   dentro de skills, agents, hooks, commands, prompts, instructions y
//   chatmodes de .claude, .agents, .github, .copilot y .codex.
// - Las entradas de hooks de LegacyForge en settings.json y
//   settings.local.json (las del equipo se quedan).
// - El bloque de LegacyForge en el AGENTS.md de Codex a nivel de usuario.
// - En el proyecto: el bloque de AGENTS.md, CLAUDE.md y
//   .github/copilot-instructions.md; las copias settings*.antes-de-legacyforge
//   y *.lf-bak; los manifiestos.
// - Con conRestos: los restos de trabajo de 0.x (.lf-borradores/…).
// Qué mueve: SETUP, ARCHITECTURE y PRODUCT generados en la raíz pasan a
// .legacyforge/documentos/ (lo del equipo fuera de las marcas se queda).
// Qué no toca: la memoria (.legacyforge/) ni nada que no sea de LegacyForge.
// El plugin de Claude Code solo se reporta: se quita con /plugin.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { CARPETA, borrarManifiesto, leerManifiesto } from './actualizacion.mjs';
import { agentsDeCodex, esDeLegacyForge, quitarBloqueCodex } from './local.mjs';

const BASES = ['.claude', '.agents', '.github', '.copilot', '.codex'];
const SUBS = ['skills', 'agents', 'hooks', 'commands', 'prompts', 'instructions', 'chatmodes'];
const NOMBRE = /^lf-|legacy-?forge/i;
const NUESTRO_HOOK = /lf-hooks\.mjs|lf-guard\.mjs/;
const SETTINGS = ['settings.json', 'settings.local.json'];
const BLOQUE = /<!-- legacyforge:inicio[^>]*-->[\s\S]*?<!-- legacyforge:fin -->\r?\n?/g;
const DOCS = { 'SETUP.md': 'lf-setup', 'ARCHITECTURE.md': 'lf-architecture', 'PRODUCT.md': 'lf-product' };
const DE_TRABAJO = ['.lf-change-respaldo', '.lf-borradores', '.lf-setup-progreso.md'];

const hijos = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };
const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const aRel = (raiz, abs) => path.relative(raiz, abs).split(path.sep).join('/');

function raices(home, proyecto) {
  const out = [{ raiz: home, ambito: 'usuario' }];
  if (path.resolve(proyecto) !== path.resolve(home)) out.push({ raiz: proyecto, ambito: 'proyecto' });
  return out;
}

// Todo lo lf-* o legacyforge* en las carpetas de los asistentes.
function barrer(raiz) {
  const out = [];
  const visitar = (dir, nivel) => {
    for (const e of hijos(dir)) {
      const abs = path.join(dir, e.name);
      if (NOMBRE.test(e.name)) out.push(aRel(raiz, abs));
      else if (e.isDirectory() && nivel < 3) visitar(abs, nivel + 1);
    }
  };
  for (const b of BASES) for (const s of SUBS) visitar(path.join(raiz, b, s), 1);
  return out.sort();
}

function entradasNuestras(file) {
  const t = leer(file);
  if (t === null) return [];
  try {
    const j = JSON.parse(t);
    return Object.values(j.hooks || {}).flat().filter((e) => NUESTRO_HOOK.test(JSON.stringify(e)));
  } catch { return []; }
}

function lfDirDe(proyecto) {
  return process.env.LF_HOME ? path.resolve(process.env.LF_HOME) : path.join(proyecto, '.legacyforge');
}

function plugins(home) {
  const out = [];
  const visitar = (dir, nivel) => {
    for (const e of hijos(dir)) {
      if (/legacy-?forge/i.test(e.name)) out.push(path.join(dir, e.name));
      else if (e.isDirectory() && nivel < 3) visitar(path.join(dir, e.name), nivel + 1);
    }
  };
  visitar(path.join(home, '.claude', 'plugins'), 0);
  return out;
}

// ---------------------------------------------------------------- buscar

export function buscarRestos({ home, proyecto, conRestos = false }) {
  const r = { borrar: [], settings: [], bloques: [], documentos: [], copias: [], deTrabajo: [],
    codex: null, plugins: plugins(home), memoria: false, conRestos, home, proyecto };
  for (const { raiz, ambito } of raices(home, proyecto)) {
    for (const rel of barrer(raiz)) r.borrar.push({ raiz, ambito, rel });
    for (const f of SETTINGS) {
      const n = entradasNuestras(path.join(raiz, '.claude', f)).length;
      if (n) r.settings.push({ raiz, ambito, rel: `.claude/${f}`, entradas: n });
    }
  }
  if (path.resolve(proyecto) !== path.resolve(home)) {
    const p = proyecto;
    for (const f of ['AGENTS.md', 'CLAUDE.md', '.github/copilot-instructions.md']) {
      const t = leer(path.join(p, ...f.split('/')));
      const m = t && /legacyforge:inicio\s*v?([\d.]*)/.exec(t);
      if (m) r.bloques.push({ rel: f, version: m[1] || 'sin versión' });
    }
    for (const [doc, marca] of Object.entries(DOCS)) {
      if ((leer(path.join(p, doc)) || '').includes(`<!-- ${marca}:inicio`)) r.documentos.push(doc);
    }
    for (const e of hijos(path.join(p, '.claude'))) {
      if (/\.antes-de-legacyforge$|\.lf-bak$/.test(e.name)) r.copias.push(`.claude/${e.name}`);
    }
    for (const rel of DE_TRABAJO) if (fs.existsSync(path.join(p, rel))) r.deTrabajo.push(rel);
    for (const e of hijos(p)) if (e.isFile() && e.name.endsWith('.lf-bak')) r.deTrabajo.push(e.name);
    r.memoria = fs.existsSync(path.join(p, '.legacyforge'));
  }
  if ((leer(agentsDeCodex(home)) || '').includes('legacyforge:inicio')) r.codex = agentsDeCodex(home);
  return r;
}

export function hayRestos(r) {
  return r.borrar.length + r.settings.length + r.bloques.length + r.documentos.length +
    r.copias.length + (r.codex ? 1 : 0) + (r.conRestos ? r.deTrabajo.length : 0) > 0;
}

export function describirRestos(r, log) {
  if (!hayRestos(r)) log('  No encontré restos de LegacyForge.');
  for (const ambito of ['usuario', 'proyecto']) {
    const de = r.borrar.filter((x) => x.ambito === ambito);
    const st = r.settings.filter((x) => x.ambito === ambito);
    if (!de.length && !st.length) continue;
    log(`  ${ambito === 'usuario' ? 'Usuario' : 'Proyecto'} (${(de[0] || st[0]).raiz}):`);
    const porBase = new Map();
    for (const x of de) {
      const partes = x.rel.split('/');
      const base = partes.slice(0, -1).join('/');
      (porBase.get(base) || porBase.set(base, []).get(base)).push(partes.at(-1));
    }
    for (const [base, nombres] of porBase) log(`    ${base}: ${nombres.join(', ')}`);
    for (const s of st) {
      log(`    ${s.rel}: ${s.entradas} entrada(s) de hooks de LegacyForge (lo demás se queda; ` +
        'si no queda nada, el archivo se borra)');
    }
  }
  if (r.codex) log(`  Instrucciones de Codex: el bloque de LegacyForge en ${r.codex}`);
  for (const b of r.bloques) log(`  ${b.rel}: el bloque de LegacyForge ${b.version} (lo demás del archivo se queda)`);
  if (r.documentos.length) log(`  ${r.documentos.join(', ')}: se mueven a ${lfDirDe(r.proyecto)}/documentos/`);
  if (r.copias.length) log(`  Copias de settings dentro del proyecto: ${r.copias.join(', ')}`);
  if (r.deTrabajo.length) {
    log(r.conRestos
      ? `  Restos de trabajo de 0.x (al respaldo): ${r.deTrabajo.join(', ')}`
      : `  Restos de trabajo de 0.x que se quedan (pueden tener algo tuyo): ${r.deTrabajo.join(', ')}`);
  }
  if (r.plugins.length) {
    log('  Plugin de Claude Code (no lo quita el instalador): en Claude Code,');
    log('    /plugin uninstall legacyforge@legacy-forge y /plugin uninstall legacyforge-guard@legacy-forge');
  }
  if (r.memoria) log('  La memoria (.legacyforge/) se queda como está.');
}

// ---------------------------------------------------------------- limpiar

export function limpiar(r) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const respaldo = path.join(CARPETA, 'respaldos', `limpieza-${stamp}`);
  let n = 0;
  const copiar = (raiz, ambito, rel) => {
    const desde = path.join(raiz, ...rel.split('/'));
    if (!fs.existsSync(desde)) return;
    const hacia = path.join(respaldo, ambito, ...rel.split('/'));
    fs.mkdirSync(path.dirname(hacia), { recursive: true });
    fs.cpSync(desde, hacia, { recursive: true });
    fs.appendFileSync(path.join(respaldo, 'indice.txt'), `${ambito}\t${raiz}\t${rel}\n`);
    n++;
  };
  const quitar = (raiz, ambito, rel) => {
    copiar(raiz, ambito, rel);
    const abs = path.join(raiz, ...rel.split('/'));
    fs.rmSync(abs, { recursive: true, force: true });
    const dir = path.dirname(abs);
    try { if (dir !== raiz && !fs.readdirSync(dir).length) fs.rmdirSync(dir); } catch { /* ya no existe */ }
  };
  const { home, proyecto } = r;
  const P = path.resolve(proyecto) !== path.resolve(home);

  for (const x of r.borrar) quitar(x.raiz, x.ambito, x.rel);
  for (const s of r.settings) {
    copiar(s.raiz, s.ambito, s.rel);
    const abs = path.join(s.raiz, ...s.rel.split('/'));
    const j = JSON.parse(fs.readFileSync(abs, 'utf8'));
    for (const [ev, lista] of Object.entries(j.hooks || {})) {
      const queda = lista.filter((e) => !NUESTRO_HOOK.test(JSON.stringify(e)));
      if (queda.length) j.hooks[ev] = queda; else delete j.hooks[ev];
    }
    if (j.hooks && !Object.keys(j.hooks).length) delete j.hooks;
    if (Object.keys(j).length) fs.writeFileSync(abs, `${JSON.stringify(j, null, 2)}\n`);
    else fs.rmSync(abs);
  }
  if (r.codex) {
    copiar(path.dirname(r.codex), 'codex', path.basename(r.codex));
    quitarBloqueCodex({ home });
  }
  if (P) {
    for (const b of r.bloques) {
      copiar(proyecto, 'proyecto', b.rel);
      const abs = path.join(proyecto, ...b.rel.split('/'));
      const resto = fs.readFileSync(abs, 'utf8').replace(BLOQUE, '').replace(/\n{3,}/g, '\n\n');
      if (resto.trim()) fs.writeFileSync(abs, resto.replace(/\s*$/, '\n'));
      else fs.rmSync(abs);
    }
    // CLAUDE.md que solo importaba AGENTS.md, si AGENTS.md ya no existe.
    const claude = path.join(proyecto, 'CLAUDE.md');
    if (!fs.existsSync(path.join(proyecto, 'AGENTS.md')) && (leer(claude) || '').trim() === '@AGENTS.md') {
      quitar(proyecto, 'proyecto', 'CLAUDE.md');
    }
    const docs = path.join(lfDirDe(proyecto), 'documentos');
    for (const doc of r.documentos) {
      copiar(proyecto, 'proyecto', doc);
      const abs = path.join(proyecto, doc);
      const t = fs.readFileSync(abs, 'utf8');
      const marca = DOCS[doc];
      const re = new RegExp(`<!-- ${marca}:inicio -->[\\s\\S]*?<!-- ${marca}:fin -->\\r?\\n?`);
      const bloque = (re.exec(t) || [t])[0];
      const fuera = t.replace(re, '').trim();
      fs.mkdirSync(docs, { recursive: true });
      const destino = fs.existsSync(path.join(docs, doc)) ? path.join(docs, doc.replace('.md', '-anterior.md')) : path.join(docs, doc);
      fs.writeFileSync(destino, `${bloque.trim()}\n`);
      if (fuera) fs.writeFileSync(abs, `${fuera}\n`); else fs.rmSync(abs);
    }
    for (const c of r.copias) quitar(proyecto, 'proyecto', c);
    if (r.conRestos) for (const t of r.deTrabajo) quitar(proyecto, 'proyecto', t);
    // Carpetas de asistentes que quedaron vacías en el proyecto (las creó
    // LegacyForge): de abajo hacia arriba, solo si no queda nada.
    const vaciar = (dir) => {
      for (const e of hijos(dir)) if (e.isDirectory()) vaciar(path.join(dir, e.name));
      try { if (!fs.readdirSync(dir).length) fs.rmdirSync(dir); } catch { /* no existe */ }
    };
    for (const b of BASES) if (fs.existsSync(path.join(proyecto, b))) vaciar(path.join(proyecto, b));
  }
  borrarManifiesto('user', home);
  if (P) borrarManifiesto('project', proyecto);
  return { respaldo: n ? respaldo : null, cuantos: n };
}

// -------------------------------------------------------------- comprobar

// Después de instalar: lo único de LegacyForge que queda es exactamente
// lo que se acaba de instalar, con sus huellas.
export function comprobarLimpia({ home, proyecto, scope, harness, version }) {
  const problemas = [];
  const pendientes = [];
  const raizInst = scope === 'user' ? home : proyecto;
  const m = leerManifiesto(scope, raizInst);
  if (!m || m.version !== version) problemas.push('no quedó el manifiesto de la instalación nueva');
  const esperado = m?.archivos || {};
  for (const { raiz, ambito } of raices(home, proyecto)) {
    const mia = path.resolve(raiz) === path.resolve(raizInst);
    for (const rel of barrer(raiz)) {
      const abs = path.join(raiz, ...rel.split('/'));
      const archivos = fs.statSync(abs).isDirectory()
        ? fs.readdirSync(abs, { recursive: true }).map((f) => `${rel}/${String(f).split(path.sep).join('/')}`)
          .filter((f) => fs.statSync(path.join(raiz, ...f.split('/'))).isFile())
        : [rel];
      for (const f of archivos) {
        if (mia && f === '.github/hooks/legacyforge.json') continue; // se genera
        if (!mia || !esperado[f]) problemas.push(`${ambito}: ${f} no es de la instalación nueva`);
        else if (esperado[f] !== sha(path.join(raiz, ...f.split('/')))) problemas.push(`${ambito}: ${f} no quedó igual al paquete`);
      }
    }
    for (const f of SETTINGS) {
      const nuestras = entradasNuestras(path.join(raiz, '.claude', f));
      if (nuestras.some((e) => /lf-guard/.test(JSON.stringify(e)))) problemas.push(`${ambito}: .claude/${f} aún llama a lf-guard.mjs`);
      const va = mia && harness.includes('claude') &&
        ((scope === 'user' && f === 'settings.json') || (scope === 'project' && f === 'settings.local.json'));
      if (!va && nuestras.length) problemas.push(`${ambito}: .claude/${f} tiene hooks de LegacyForge que no van ahí`);
    }
  }
  for (const rel of Object.keys(esperado)) {
    if (!fs.existsSync(path.join(raizInst, ...rel.split('/')))) problemas.push(`falta ${rel} de la instalación nueva`);
  }
  const codex = leer(agentsDeCodex(home)) || '';
  const bloques = (codex.match(/legacyforge:inicio/g) || []).length;
  if (harness.includes('codex')) {
    if (bloques !== 1 || !codex.includes(`legacyforge:inicio v${version}`)) {
      problemas.push(`el AGENTS.md de Codex no tiene un solo bloque v${version}`);
    }
  } else if (bloques) problemas.push('el AGENTS.md de Codex tiene un bloque de LegacyForge y Codex no se instaló');
  if (path.resolve(proyecto) !== path.resolve(home)) {
    for (const f of ['AGENTS.md', 'CLAUDE.md', '.github/copilot-instructions.md']) {
      if ((leer(path.join(proyecto, ...f.split('/'))) || '').includes('legacyforge:inicio')) {
        problemas.push(`${f} aún tiene el bloque de LegacyForge`);
      }
    }
    for (const [doc, marca] of Object.entries(DOCS)) {
      if ((leer(path.join(proyecto, doc)) || '').includes(`<!-- ${marca}:inicio`)) problemas.push(`${doc} sigue en la raíz del proyecto`);
    }
    for (const e of hijos(path.join(proyecto, '.claude'))) {
      if (/\.antes-de-legacyforge$|\.lf-bak$/.test(e.name)) problemas.push(`.claude/${e.name} sigue en el proyecto`);
    }
    for (const rel of DE_TRABAJO) {
      if (fs.existsSync(path.join(proyecto, rel))) pendientes.push(`${rel}: restos de trabajo de 0.x que elegiste conservar`);
    }
    const g = spawnSync('git', ['ls-files', '-z', '--', '.legacyforge', '.claude', '.agents', '.github'],
      { cwd: proyecto, encoding: 'utf8' });
    const versionados = g.status === 0 ? g.stdout.split('\0').filter(Boolean).filter(esDeLegacyForge) : [];
    if (versionados.length) {
      pendientes.push(`${versionados.length} archivo(s) de LegacyForge siguen versionados en el repositorio ` +
        '(se sacan con git rm --cached y un commit)');
    }
  }
  for (const p of plugins(home)) pendientes.push(`plugin de Claude Code en ${p}: quítalo con /plugin uninstall`);
  return { problemas, pendientes };
}

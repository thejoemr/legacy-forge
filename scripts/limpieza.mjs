// Limpieza de LegacyForge, de cualquier versión, para reinstalar de cero.
// Lo usa scripts/instalar.mjs con --limpiar.
//
// Busca en el HOME y en el proyecto todo lo que alguna versión dejó en
// las carpetas de los asistentes (0.1 a la actual), lo respalda en
// ~/.legacyforge-instalaciones/respaldos/limpieza-<fecha>/ y lo quita.
// No toca la memoria (.legacyforge/), los documentos ni AGENTS.md: los
// restos que pueden tener trabajo del humano (borradores, respaldos de
// 0.x) solo se reportan, para que el asistente le pregunte.

import fs from 'node:fs';
import path from 'node:path';
import { CARPETA, borrarManifiesto } from './actualizacion.mjs';

const SKILLS = ['.claude/skills', '.agents/skills', '.github/skills', '.copilot/skills', '.codex/skills'];
const AGENTES = ['.claude/agents', '.github/agents', '.copilot/agents', '.codex/agents'];
const HOOKS = ['.claude/hooks', '.github/hooks'];
const NUESTRO_HOOK = /lf-hooks\.mjs|lf-guard\.mjs/;
// Restos de trabajo de 0.x en el proyecto: pueden tener algo del humano.
const DE_TRABAJO = ['.lf-change-respaldo', '.lf-borradores', '.lf-setup-progreso.md', '.claude/settings.json.lf-bak'];

const hijos = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };

function raices(home, proyecto) {
  const out = [{ raiz: home, ambito: 'usuario' }];
  if (path.resolve(proyecto) !== path.resolve(home)) out.push({ raiz: proyecto, ambito: 'proyecto' });
  return out;
}

export function buscarRestos({ home, proyecto }) {
  const r = { borrar: [], settings: [], deTrabajo: [], bloques: [], plugins: [], memoria: [] };
  for (const { raiz, ambito } of raices(home, proyecto)) {
    const add = (rel, tipo) => r.borrar.push({ raiz, ambito, rel, tipo });
    for (const b of SKILLS) {
      for (const e of hijos(path.join(raiz, b))) if (e.isDirectory() && e.name.startsWith('lf-')) add(`${b}/${e.name}`, 'skill');
    }
    for (const b of AGENTES) {
      for (const e of hijos(path.join(raiz, b))) {
        if (e.isFile() && /^lf-.+\.md$/.test(e.name)) add(`${b}/${e.name}`, 'agente');
      }
    }
    for (const b of HOOKS) {
      for (const e of hijos(path.join(raiz, b))) {
        if (e.isFile() && (/^lf-.+\.m?js$/.test(e.name) || (b === '.github/hooks' && e.name === 'legacyforge.json'))) {
          add(`${b}/${e.name}`, 'hook');
        }
      }
    }
    const settings = path.join(raiz, '.claude', 'settings.json');
    if (fs.existsSync(settings)) {
      try {
        const s = JSON.parse(fs.readFileSync(settings, 'utf8'));
        const n = Object.values(s.hooks || {}).flat().filter((e) => NUESTRO_HOOK.test(JSON.stringify(e))).length;
        if (n) r.settings.push({ raiz, ambito, abs: settings, entradas: n });
      } catch { /* settings.json ilegible: no se toca */ }
    }
    if (ambito === 'proyecto') {
      for (const rel of DE_TRABAJO) if (fs.existsSync(path.join(raiz, ...rel.split('/')))) r.deTrabajo.push(rel);
      for (const f of ['AGENTS.md', 'CLAUDE.md', '.github/copilot-instructions.md']) {
        try {
          const m = /legacyforge:inicio\s*v?([\d.]*)/.exec(fs.readFileSync(path.join(raiz, f), 'utf8'));
          if (m) r.bloques.push({ archivo: f, version: m[1] || 'sin versión' });
        } catch { /* no existe */ }
      }
      if (fs.existsSync(path.join(raiz, '.legacyforge'))) r.memoria.push('.legacyforge/');
    }
  }
  // Plugins de Claude Code (0.4.1): solo se reportan; se quitan con /plugin.
  const plugins = path.join(home, '.claude', 'plugins');
  const visitar = (dir, nivel) => {
    for (const e of hijos(dir)) {
      if (/legacy-?forge/i.test(e.name)) r.plugins.push(path.join(dir, e.name));
      else if (e.isDirectory() && nivel < 3) visitar(path.join(dir, e.name), nivel + 1);
    }
  };
  visitar(plugins, 0);
  return r;
}

export function hayRestos(r) {
  return r.borrar.length + r.settings.length > 0;
}

export function describirRestos(r, log) {
  if (!hayRestos(r)) log('  No encontré restos de LegacyForge en las carpetas de los asistentes.');
  for (const ambito of ['usuario', 'proyecto']) {
    const de = r.borrar.filter((x) => x.ambito === ambito);
    const st = r.settings.filter((x) => x.ambito === ambito);
    if (!de.length && !st.length) continue;
    const raiz = (de[0] || st[0]).raiz;
    log(`  ${ambito === 'usuario' ? 'Usuario' : 'Proyecto'} (${raiz}):`);
    const porBase = new Map();
    for (const x of de) {
      const base = x.rel.split('/').slice(0, 2).join('/');
      (porBase.get(base) || porBase.set(base, []).get(base)).push(x.rel.split('/').pop());
    }
    for (const [base, nombres] of porBase) log(`    ${base}: ${nombres.join(', ')}`);
    for (const s of st) log(`    .claude/settings.json: ${s.entradas} entrada(s) de hooks de LegacyForge (las del equipo se quedan)`);
  }
}

export function avisosDeRestos(r, log) {
  if (r.plugins.length) {
    log('  Plugin de Claude Code instalado (no lo quita el instalador): en Claude Code,');
    log('  /plugin uninstall legacyforge@legacy-forge y /plugin uninstall legacyforge-guard@legacy-forge');
  }
  if (r.deTrabajo.length) {
    log(`  Restos de trabajo de 0.x en el proyecto (no se tocan; pueden tener algo tuyo): ${r.deTrabajo.join(', ')}`);
  }
  for (const b of r.bloques) {
    log(`  ${b.archivo} tiene el bloque de LegacyForge ${b.version}: /lf-configurar lo regenera.`);
  }
  if (r.memoria.length) log('  La memoria (.legacyforge/) se queda como está.');
}

export function limpiar(r, { home, proyecto, stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) }) {
  const respaldo = path.join(CARPETA, 'respaldos', `limpieza-${stamp}`);
  let n = 0;
  const copiar = (raiz, ambito, rel) => {
    const desde = path.join(raiz, ...rel.split('/'));
    const hacia = path.join(respaldo, ambito, ...rel.split('/'));
    fs.mkdirSync(path.dirname(hacia), { recursive: true });
    fs.cpSync(desde, hacia, { recursive: true });
    fs.appendFileSync(path.join(respaldo, 'indice.txt'), `${ambito}\t${raiz}\t${rel}\n`);
    n++;
  };
  for (const x of r.borrar) {
    copiar(x.raiz, x.ambito, x.rel);
    fs.rmSync(path.join(x.raiz, ...x.rel.split('/')), { recursive: true, force: true });
  }
  for (const s of r.settings) {
    copiar(s.raiz, s.ambito, '.claude/settings.json');
    const j = JSON.parse(fs.readFileSync(s.abs, 'utf8'));
    for (const [ev, lista] of Object.entries(j.hooks || {})) {
      const queda = lista.filter((e) => !NUESTRO_HOOK.test(JSON.stringify(e)));
      if (queda.length) j.hooks[ev] = queda;
      else delete j.hooks[ev];
    }
    if (j.hooks && !Object.keys(j.hooks).length) delete j.hooks;
    fs.writeFileSync(s.abs, `${JSON.stringify(j, null, 2)}\n`);
  }
  // Carpetas que quedaron vacías (skills, agents, hooks), no más arriba.
  for (const x of r.borrar) {
    const dir = path.dirname(path.join(x.raiz, ...x.rel.split('/')));
    try { if (!fs.readdirSync(dir).length) fs.rmdirSync(dir); } catch { /* ya no existe */ }
  }
  borrarManifiesto('user', home);
  if (path.resolve(proyecto) !== path.resolve(home)) borrarManifiesto('project', proyecto);
  return { respaldo: n ? respaldo : null, cuantos: n };
}

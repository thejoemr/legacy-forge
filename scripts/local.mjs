// Nada de LegacyForge se versiona en un proyecto.
//
// Lo que LegacyForge deja dentro de un proyecto (memoria, documentos,
// instalación por proyecto) se excluye en .git/info/exclude, que es local
// y tampoco se versiona. Las instrucciones para Codex van en su archivo a
// nivel de usuario (~/.codex/AGENTS.md o $CODEX_HOME/AGENTS.md), nunca en
// el AGENTS.md del proyecto.
//
// La misma lista de patrones vive en hooks/lf-hooks.mjs (LOCALES); el
// verificador comprueba que coincidan.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const LOCALES = [
  '.legacyforge/',
  '.claude/skills/lf-*/',
  '.claude/agents/lf-*.md',
  '.claude/hooks/lf-hooks.mjs',
  '.claude/settings.local.json',
  '.claude/settings*.antes-de-legacyforge',
  '.agents/skills/lf-*/',
  '.github/agents/lf-*.agent.md',
  '.github/hooks/lf-hooks.mjs',
  '.github/hooks/legacyforge.json',
];
const INICIO = '# >>> LegacyForge: local, nunca se versiona';
const FIN = '# <<< LegacyForge';

// Ruta de un archivo versionado que es de LegacyForge.
export function esDeLegacyForge(rel) {
  const r = rel.replace(/\\/g, '/').replace(/^\.\//, '');
  return /^\.legacyforge(\/|$)/.test(r) ||
    /^\.(claude|agents)\/skills\/lf-[^/]+(\/|$)/.test(r) ||
    /^\.claude\/agents\/lf-[^/]+\.md$/.test(r) ||
    /^\.claude\/hooks\/lf-hooks\.mjs$/.test(r) ||
    /^\.claude\/settings(\.local)?\.json\.antes-de-legacyforge$/.test(r) ||
    /^\.claude\/settings\.local\.json$/.test(r) ||
    /^\.github\/agents\/lf-[^/]+\.agent\.md$/.test(r) ||
    /^\.github\/hooks\/(lf-hooks\.mjs|legacyforge\.json)$/.test(r);
}

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 10000 });
  return r.status === 0 ? r.stdout : null;
}

// Escribe (o deja al día) la sección de LegacyForge en .git/info/exclude.
// Devuelve { sinGit, cambio, archivo, versionados }.
export function excluirDeGit(proyecto, { dryRun = false } = {}) {
  if (git(['rev-parse', '--git-dir'], proyecto) === null) return { sinGit: true, cambio: false, versionados: [] };
  const archivo = path.resolve(proyecto, git(['rev-parse', '--git-path', 'info/exclude'], proyecto).trim());
  const actual = fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : '';
  const seccion = `${INICIO}\n${LOCALES.join('\n')}\n${FIN}\n`;
  const i = actual.indexOf(INICIO);
  const j = i >= 0 ? actual.indexOf(FIN, i) : -1;
  const nuevo = i >= 0 && j >= 0
    ? `${actual.slice(0, i)}${seccion}${actual.slice(j + FIN.length).replace(/^\r?\n/, '')}`
    : `${actual}${actual && !actual.endsWith('\n') ? '\n' : ''}${seccion}`;
  const cambio = nuevo !== actual;
  if (cambio && !dryRun) {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    fs.writeFileSync(archivo, nuevo);
  }
  const lista = git(['ls-files', '-z', '--', '.legacyforge', '.claude', '.agents', '.github'], proyecto) || '';
  const versionados = lista.split('\0').filter(Boolean).filter(esDeLegacyForge);
  return { sinGit: false, cambio, archivo, versionados };
}

export function quitarExclusion(proyecto) {
  if (git(['rev-parse', '--git-dir'], proyecto) === null) return;
  const archivo = path.resolve(proyecto, git(['rev-parse', '--git-path', 'info/exclude'], proyecto).trim());
  if (!fs.existsSync(archivo)) return;
  const actual = fs.readFileSync(archivo, 'utf8');
  const i = actual.indexOf(INICIO);
  const j = i >= 0 ? actual.indexOf(FIN, i) : -1;
  if (i < 0 || j < 0) return;
  fs.writeFileSync(archivo, actual.slice(0, i) + actual.slice(j + FIN.length).replace(/^\r?\n/, ''));
}

// Comando para sacar del repositorio lo que ya se versionó, sin borrarlo.
export function comandoSacar(versionados) {
  const raices = [...new Set(versionados.map((f) => {
    const m = /^(\.legacyforge|\.(?:claude|agents)\/skills\/lf-[^/]+)/.exec(f);
    return m ? m[1] : f;
  }))];
  return `git rm -r --cached ${raices.map((r) => `"${r}"`).join(' ')}`;
}

// ------------------------------------------------ instrucciones de Codex

const B_INICIO = /<!-- legacyforge:inicio[^>]*-->/;
const B_FIN = '<!-- legacyforge:fin -->';

export function agentsDeCodex(home = os.homedir()) {
  const base = process.env.CODEX_HOME ? path.resolve(process.env.CODEX_HOME) : path.join(home, '.codex');
  return path.join(base, 'AGENTS.md');
}

function sinBloque(texto) {
  const m = B_INICIO.exec(texto);
  if (!m) return texto;
  const j = texto.indexOf(B_FIN, m.index);
  if (j < 0) return texto;
  return (texto.slice(0, m.index) + texto.slice(j + B_FIN.length).replace(/^\r?\n/, '')).replace(/\n{3,}$/, '\n\n');
}

// Pone el bloque de instrucciones de LegacyForge en el AGENTS.md de Codex
// a nivel de usuario. Devuelve 'nuevo' | 'actualiza' | 'igual'.
export function escribirBloqueCodex({ pkg, home, dryRun = false }) {
  const archivo = agentsDeCodex(home);
  const bloque = fs.readFileSync(path.join(pkg, 'skills', 'lf-asistente', 'plantillas', 'documentos',
    'bloque-instrucciones.md'), 'utf8').trim();
  const actual = fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : null;
  const base = actual === null ? '' : sinBloque(actual).replace(/\s*$/, '');
  const nuevo = `${base ? `${base}\n\n` : ''}${bloque}\n`;
  const estado = actual === null ? 'nuevo' : actual === nuevo ? 'igual' : 'actualiza';
  if (estado !== 'igual' && !dryRun) {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    fs.writeFileSync(archivo, nuevo);
  }
  return { estado, archivo };
}

export function quitarBloqueCodex({ home, dryRun = false }) {
  const archivo = agentsDeCodex(home);
  if (!fs.existsSync(archivo)) return false;
  const actual = fs.readFileSync(archivo, 'utf8');
  const resto = sinBloque(actual);
  if (resto === actual) return false;
  if (!dryRun) {
    if (resto.trim()) fs.writeFileSync(archivo, resto.replace(/\s*$/, '\n'));
    else fs.rmSync(archivo);
  }
  return true;
}

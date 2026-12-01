// Pruebas de la reinstalación de cero (scripts/instalar.mjs --limpiar).
// Uso: node scripts/test/limpiar.test.mjs
// Arma en un HOME y un proyecto temporales lo que dejaban las versiones
// 0.x (skills, agentes, lf-guard, plugin, borradores, bloque viejo) más
// una instalación 1.x, y reinstala de cero con el paquete real.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERSION = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
let pass = 0;
const failures = [];
function t(name, cond, detail = '') {
  if (cond) pass++;
  else failures.push(`${name}${detail ? `: ${String(detail).slice(0, 600)}` : ''}`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-limpiar-test-'));
const HOME = path.join(tmp, 'home');
const PROY = path.join(tmp, 'proyecto');
const h = (...p) => path.join(HOME, ...p);
const p = (...x) => path.join(PROY, ...x);
const put = (file, text = 'x\n') => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const existe = (f) => fs.existsSync(f);

// HOME: 0.4.1 instalada a nivel de usuario, con hooks y plugin.
put(h('.claude', 'skills', 'lf-core', 'SKILL.md'));
put(h('.claude', 'skills', 'lf-help', 'SKILL.md'));
put(h('.claude', 'skills', 'mi-skill', 'SKILL.md'), 'mía\n');
put(h('.claude', 'agents', 'lf-explorador.md'));
put(h('.claude', 'agents', 'mi-agente.md'), 'mío\n');
put(h('.claude', 'hooks', 'lf-guard.mjs'));
put(h('.claude', 'hooks', 'lf-hooks-config.mjs'));
put(h('.claude', 'settings.json'), JSON.stringify({
  permissions: { allow: ['Bash(ls)'] },
  hooks: {
    PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: `node "${h('.claude', 'hooks', 'lf-guard.mjs')}"` }] }],
    Stop: [{ hooks: [{ type: 'command', command: 'echo equipo' }] }],
  },
}));
put(h('.agents', 'skills', 'lf-init', 'SKILL.md'));
put(h('.copilot', 'agents', 'lf-simulador.agent.md'));
put(h('.claude', 'plugins', 'marketplaces', 'legacy-forge', 'README.md'));

// Proyecto: 0.x copiada a mano y hooks de Copilot.
put(p('.github', 'skills', 'lf-diagnose', 'SKILL.md'));
put(p('.claude', 'skills', 'lf-asistente', 'SKILL.md'), 'de 1.0\n');
put(p('.claude', 'agents', 'lf-escenarios.md'));
put(p('.github', 'hooks', 'lf-guard.mjs'));
put(p('.github', 'hooks', 'legacyforge.json'), '{}');
put(p('.github', 'hooks', 'otro-hook.json'), '{}');
put(p('.lf-borradores', 'nota.md'), 'borrador del humano\n');
put(p('.legacyforge', 'memoria', 'negocio.md'), 'memoria\n');
put(p('AGENTS.md'), '# Equipo\n\n<!-- legacyforge:inicio v0.4.2 -->\nviejo\n<!-- legacyforge:fin -->\n');

const env = { ...process.env, HOME, USERPROFILE: HOME };
const run = (args) => spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'instalar.mjs'), ...args],
  { encoding: 'utf8', env, cwd: tmp });

// Plan: no cambia nada.
let r = run(['--limpiar', '--dry-run', '--harness', 'claude,codex', '--project', PROY]);
const plan = r.stdout + r.stderr;
t('plan sin errores', r.status === 0, plan);
t('plan: skills de 0.4 en el HOME', /\.claude\/skills: .*lf-core.*lf-help/.test(plan), plan);
t('plan: skills copiadas en el proyecto', /\.github\/skills: lf-diagnose/.test(plan), plan);
t('plan: hooks viejos', /lf-guard\.mjs/.test(plan) && /legacyforge\.json/.test(plan), plan);
t('plan: entradas de settings', /settings\.json: 1 entrada/.test(plan), plan);
t('plan: no nombra lo ajeno', !/mi-skill|mi-agente|otro-hook/.test(plan), plan);
t('plan: avisa del plugin', /\/plugin uninstall legacyforge/.test(plan), plan);
t('plan: avisa de los borradores', /\.lf-borradores/.test(plan), plan);
t('plan: avisa del bloque viejo', /AGENTS\.md tiene el bloque de LegacyForge 0\.4\.2/.test(plan), plan);
t('plan no escribe', existe(h('.claude', 'skills', 'lf-core')) && existe(p('.github', 'skills', 'lf-diagnose')));

// Reinstalar de cero a nivel de usuario.
r = run(['--limpiar', '--harness', 'claude,codex', '--project', PROY]);
const out = r.stdout + r.stderr;
t('limpia e instala sin errores', r.status === 0, out);
t('quita skills viejas del HOME', !existe(h('.claude', 'skills', 'lf-core')) && !existe(h('.agents', 'skills', 'lf-init')));
t('quita agentes viejos', !existe(h('.claude', 'agents', 'lf-explorador.md')) && !existe(h('.copilot', 'agents', 'lf-simulador.agent.md')));
t('quita hooks viejos', !existe(h('.claude', 'hooks', 'lf-guard.mjs')) && !existe(h('.claude', 'hooks', 'lf-hooks-config.mjs')));
t('quita lo del proyecto', !existe(p('.github', 'skills', 'lf-diagnose')) && !existe(p('.claude', 'skills', 'lf-asistente')) &&
  !existe(p('.claude', 'agents', 'lf-escenarios.md')) && !existe(p('.github', 'hooks', 'lf-guard.mjs')) &&
  !existe(p('.github', 'hooks', 'legacyforge.json')));
t('instala la versión nueva', existe(h('.claude', 'skills', 'lf-asistente', 'SKILL.md')) &&
  existe(h('.claude', 'skills', 'lf-actualizar', 'SKILL.md')) && existe(h('.claude', 'hooks', 'lf-hooks.mjs')) &&
  existe(h('.agents', 'skills', 'lf-asistente', 'SKILL.md')));
t('respeta lo ajeno', fs.readFileSync(h('.claude', 'skills', 'mi-skill', 'SKILL.md'), 'utf8') === 'mía\n' &&
  existe(h('.claude', 'agents', 'mi-agente.md')) && existe(p('.github', 'hooks', 'otro-hook.json')));
t('no toca memoria, borradores ni AGENTS.md', existe(p('.legacyforge', 'memoria', 'negocio.md')) &&
  existe(p('.lf-borradores', 'nota.md')) && /v0\.4\.2/.test(fs.readFileSync(p('AGENTS.md'), 'utf8')));
const s = JSON.parse(fs.readFileSync(h('.claude', 'settings.json'), 'utf8'));
const hooksTxt = JSON.stringify(s.hooks);
t('settings: sin lf-guard', !/lf-guard/.test(hooksTxt), hooksTxt);
t('settings: con los hooks nuevos', /lf-hooks\.mjs/.test(hooksTxt), hooksTxt);
t('settings: conserva lo del equipo', /echo equipo/.test(hooksTxt) && s.permissions.allow[0] === 'Bash(ls)');
const resp = path.join(HOME, '.legacyforge-instalaciones', 'respaldos');
const limpieza = existe(resp) && fs.readdirSync(resp).find((d) => d.startsWith('limpieza-'));
t('respaldo de lo quitado', !!limpieza && existe(path.join(resp, limpieza, 'usuario', '.claude', 'skills', 'lf-core', 'SKILL.md')) &&
  existe(path.join(resp, limpieza, 'proyecto', '.github', 'skills', 'lf-diagnose', 'SKILL.md')), limpieza);
t('manifiesto nuevo', JSON.parse(fs.readFileSync(path.join(HOME, '.legacyforge-instalaciones', 'usuario.json'), 'utf8')).version === VERSION);
t('después: actualizar no encuentra nada que hacer', /Nada que actualizar/.test(run(['--update', '--dry-run', '--project', PROY]).stdout));

// Combinaciones que no tienen sentido.
r = run(['--limpiar', '--update']);
t('--limpiar con --update falla', r.status !== 0 && /no se combina/.test(r.stderr));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`limpiar: ${pass} pruebas pasan, ${failures.length} fallan`);
for (const x of failures) console.log(`× ${x}`);
process.exit(failures.length ? 1 : 0);

// Pruebas de la reinstalación de cero (scripts/instalar.mjs --limpiar).
// Uso: node scripts/test/limpiar.test.mjs
// Arma en un HOME y un proyecto temporales lo que dejaban las versiones
// 0.x y 1.x (skills, agentes, comandos, lf-guard, plugin, bloques,
// documentos, copias de settings, borradores), reinstala de cero con el
// paquete real y comprueba que no quede nada más que la instalación nueva.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERSION = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
let pass = 0;
const failures = [];
function t(name, cond, detail = '') {
  if (cond) pass++;
  else failures.push(`${name}${detail ? `: ${String(detail).slice(0, 800)}` : ''}`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-limpiar-test-'));
const HOME = path.join(tmp, 'home');
const PROY = path.join(tmp, 'proyecto');
const h = (...p) => path.join(HOME, ...p);
const p = (...x) => path.join(PROY, ...x);
const put = (file, text = 'x\n') => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const existe = (f) => fs.existsSync(f);
const leer = (f) => fs.readFileSync(f, 'utf8');

// HOME: 0.4.1 a nivel de usuario, con hooks, plugin y Codex.
put(h('.claude', 'skills', 'lf-core', 'SKILL.md'));
put(h('.claude', 'skills', 'lf-help', 'SKILL.md'));
put(h('.claude', 'skills', 'mi-skill', 'SKILL.md'), 'mía\n');
put(h('.claude', 'agents', 'lf-explorador.md'));
put(h('.claude', 'agents', 'mi-agente.md'), 'mío\n');
put(h('.claude', 'commands', 'lf-analyze.md'));
put(h('.claude', 'commands', 'mi-comando.md'), 'mío\n');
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
put(h('.codex', 'AGENTS.md'), '# Mis reglas\n\n<!-- legacyforge:inicio v0.9.0 -->\nviejo\n<!-- legacyforge:fin -->\n');

// Proyecto: 0.x copiada a mano, 1.0 por proyecto y lo que generaba /lf-configurar.
execSync('git init -q', { cwd: fs.mkdirSync(PROY, { recursive: true }) || PROY });
put(p('.github', 'skills', 'lf-diagnose', 'SKILL.md'));
put(p('.github', 'prompts', 'lf-help.prompt.md'));
put(p('.claude', 'skills', 'lf-asistente', 'SKILL.md'), 'de 1.0\n');
put(p('.claude', 'agents', 'lf-escenarios.md'));
put(p('.claude', 'settings.json.antes-de-legacyforge'), '{}');
put(p('.claude', 'settings.json.lf-bak'), '{}');
put(p('.github', 'hooks', 'lf-guard.mjs'));
put(p('.github', 'hooks', 'legacyforge.json'), '{}');
put(p('.github', 'hooks', 'otro-hook.json'), '{}');
put(p('.lf-borradores', 'nota.md'), 'borrador del humano\n');
put(p('.legacyforge', 'memoria', 'negocio.md'), 'memoria\n');
put(p('AGENTS.md'), '# Equipo\n\nReglas del equipo.\n\n<!-- legacyforge:inicio v0.4.2 -->\nviejo\n<!-- legacyforge:fin -->\n');
put(p('CLAUDE.md'), '@AGENTS.md\n');
put(p('SETUP.md'), '<!-- lf-setup:inicio -->\n# Cómo correrlo\n<!-- lf-setup:fin -->\n');
put(p('PRODUCT.md'), 'Notas del equipo.\n\n<!-- lf-product:inicio -->\n# Producto\n<!-- lf-product:fin -->\n');
put(p('README.md'), 'del equipo\n');

const env = { ...process.env, HOME, USERPROFILE: HOME, CODEX_HOME: '' };
delete env.CODEX_HOME;
const run = (args) => spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'instalar.mjs'), ...args],
  { encoding: 'utf8', env, cwd: tmp });

// ------------------------------------------------------------------ plan
let r = run(['--limpiar', '--dry-run', '--harness', 'claude,codex', '--project', PROY]);
const plan = r.stdout + r.stderr;
t('plan sin errores', r.status === 0, plan);
t('plan: skills de 0.4 en el HOME', /\.claude\/skills: .*lf-core.*lf-help/.test(plan), plan);
t('plan: comandos viejos', /\.claude\/commands: lf-analyze\.md/.test(plan), plan);
t('plan: prompts y skills del proyecto', /\.github\/prompts: lf-help\.prompt\.md/.test(plan) && /\.github\/skills: lf-diagnose/.test(plan), plan);
t('plan: hooks viejos', /lf-guard\.mjs/.test(plan) && /legacyforge\.json/.test(plan), plan);
t('plan: entradas de settings', /\.claude\/settings\.json: 1 entrada/.test(plan), plan);
t('plan: bloque de Codex', /Instrucciones de Codex/.test(plan), plan);
t('plan: bloque de AGENTS.md', /AGENTS\.md: el bloque de LegacyForge 0\.4\.2/.test(plan), plan);
t('plan: documentos', /SETUP\.md, PRODUCT\.md: se mueven/.test(plan), plan);
t('plan: copias de settings', /settings\.json\.antes-de-legacyforge/.test(plan) && /settings\.json\.lf-bak/.test(plan), plan);
t('plan: borradores se quedan', /Restos de trabajo de 0\.x que se quedan/.test(plan), plan);
t('plan: plugin', /\/plugin uninstall legacyforge/.test(plan), plan);
t('plan: no nombra lo ajeno', !/mi-skill|mi-agente|mi-comando|otro-hook|README/.test(plan), plan);
t('plan no escribe', existe(h('.claude', 'skills', 'lf-core')) && /legacyforge:inicio/.test(leer(p('AGENTS.md'))));

// ------------------------------------------------- reinstalar de usuario
r = run(['--limpiar', '--harness', 'claude,codex', '--project', PROY]);
const out = r.stdout + r.stderr;
t('limpia e instala sin errores', r.status === 0, out);
t('comprobación: limpia', /Comprobación: limpia/.test(out), out);
t('pendientes: plugin y borradores', /Pendiente: plugin de Claude Code/.test(out) && /Pendiente: \.lf-borradores/.test(out), out);
t('quita lo viejo del HOME', !existe(h('.claude', 'skills', 'lf-core')) && !existe(h('.agents', 'skills', 'lf-init')) &&
  !existe(h('.claude', 'agents', 'lf-explorador.md')) && !existe(h('.copilot', 'agents', 'lf-simulador.agent.md')) &&
  !existe(h('.claude', 'commands', 'lf-analyze.md')) && !existe(h('.claude', 'hooks', 'lf-guard.mjs')));
t('quita lo viejo del proyecto', !existe(p('.github', 'skills', 'lf-diagnose')) && !existe(p('.github', 'prompts', 'lf-help.prompt.md')) &&
  !existe(p('.claude', 'skills', 'lf-asistente')) && !existe(p('.claude', 'agents', 'lf-escenarios.md')) &&
  !existe(p('.github', 'hooks', 'lf-guard.mjs')) && !existe(p('.github', 'hooks', 'legacyforge.json')) &&
  !existe(p('.claude', 'settings.json.antes-de-legacyforge')) && !existe(p('.claude', 'settings.json.lf-bak')));
t('instala la versión nueva', existe(h('.claude', 'skills', 'lf-asistente', 'SKILL.md')) &&
  existe(h('.claude', 'hooks', 'lf-hooks.mjs')) && existe(h('.agents', 'skills', 'lf-asistente', 'SKILL.md')));
t('no deja carpetas vacías en el proyecto', !existe(p('.claude')) && !existe(p('.agents')) && existe(p('.github', 'hooks', 'otro-hook.json')));
t('respeta lo ajeno', leer(h('.claude', 'skills', 'mi-skill', 'SKILL.md')) === 'mía\n' &&
  existe(h('.claude', 'agents', 'mi-agente.md')) && existe(h('.claude', 'commands', 'mi-comando.md')) &&
  existe(p('.github', 'hooks', 'otro-hook.json')) && leer(p('README.md')) === 'del equipo\n');
t('AGENTS.md: sin bloque, con lo del equipo', !/legacyforge/.test(leer(p('AGENTS.md'))) && /Reglas del equipo/.test(leer(p('AGENTS.md'))));
t('CLAUDE.md se queda (AGENTS.md sigue)', existe(p('CLAUDE.md')));
t('documentos a .legacyforge/documentos', existe(p('.legacyforge', 'documentos', 'SETUP.md')) &&
  existe(p('.legacyforge', 'documentos', 'PRODUCT.md')) && !existe(p('SETUP.md')) &&
  leer(p('PRODUCT.md')).trim() === 'Notas del equipo.' && /# Producto/.test(leer(p('.legacyforge', 'documentos', 'PRODUCT.md'))));
t('no toca memoria ni borradores', existe(p('.legacyforge', 'memoria', 'negocio.md')) && existe(p('.lf-borradores', 'nota.md')));
const codex = leer(h('.codex', 'AGENTS.md'));
t('Codex: un solo bloque, nuevo, y lo suyo', (codex.match(/legacyforge:inicio/g) || []).length === 1 &&
  codex.includes(`legacyforge:inicio v${VERSION}`) && codex.includes('# Mis reglas'), codex);
const s = JSON.parse(leer(h('.claude', 'settings.json')));
const hooksTxt = JSON.stringify(s.hooks);
t('settings: sin lf-guard, con lf-hooks, con lo del equipo', !/lf-guard/.test(hooksTxt) && /lf-hooks\.mjs/.test(hooksTxt) &&
  /echo equipo/.test(hooksTxt) && s.permissions.allow[0] === 'Bash(ls)', hooksTxt);
const resp = path.join(HOME, '.legacyforge-instalaciones', 'respaldos');
const limpieza = existe(resp) && fs.readdirSync(resp).find((d) => d.startsWith('limpieza-'));
t('respaldo de lo quitado', !!limpieza && existe(path.join(resp, limpieza, 'usuario', '.claude', 'skills', 'lf-core', 'SKILL.md')) &&
  existe(path.join(resp, limpieza, 'proyecto', 'AGENTS.md')) && existe(path.join(resp, limpieza, 'proyecto', 'SETUP.md')), limpieza);
t('después: actualizar no encuentra nada que hacer', /Nada que actualizar/.test(run(['--update', '--dry-run', '--project', PROY]).stdout));

// La comprobación detecta un intruso.
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
const { comprobarLimpia } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'limpieza.mjs')).href);
put(h('.claude', 'skills', 'lf-intruso', 'SKILL.md'));
put(p('.github', 'agents', 'lf-viejo.agent.md'));
const c = comprobarLimpia({ home: HOME, proyecto: PROY, scope: 'user', harness: ['claude', 'codex'], version: VERSION });
t('comprobación: detecta intrusos', c.problemas.some((x) => /lf-intruso/.test(x)) && c.problemas.some((x) => /lf-viejo/.test(x)), c.problemas);
fs.appendFileSync(h('.claude', 'skills', 'lf-asistente', 'SKILL.md'), '\nmodificado\n');
const c2 = comprobarLimpia({ home: HOME, proyecto: PROY, scope: 'user', harness: ['claude', 'codex'], version: VERSION });
t('comprobación: detecta un archivo distinto al paquete', c2.problemas.some((x) => /lf-asistente\/SKILL\.md no quedó igual/.test(x)), c2.problemas);

// Con restos de trabajo: al respaldo.
r = run(['--limpiar', '--con-restos-de-trabajo', '--harness', 'claude,codex', '--project', PROY]);
t('limpia de nuevo, con restos de trabajo', r.status === 0 && /Comprobación: limpia/.test(r.stdout), r.stdout + r.stderr);
t('restos de trabajo al respaldo', !existe(p('.lf-borradores')) && !/Pendiente: \.lf-borradores/.test(r.stdout));

// ----------------------------------------------- reinstalar por proyecto
put(p('.claude', 'skills', 'lf-core', 'SKILL.md'));
put(p('.claude', 'settings.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'node .claude/hooks/lf-guard.mjs' }] }] }, model: 'x' }));
execSync('git add -f .claude/skills/lf-core/SKILL.md && git -c user.email=a@b -c user.name=a commit -qm viejo', { cwd: PROY });
r = run(['--limpiar', '--harness', 'claude', '--scope', 'project', '--project', PROY]);
const o2 = r.stdout + r.stderr;
t('proyecto: limpia sin errores', r.status === 0 && /Comprobación: limpia/.test(o2), o2);
t('proyecto: hooks en settings.local.json', /lf-hooks\.mjs/.test(leer(p('.claude', 'settings.local.json'))));
t('proyecto: settings.json del equipo sin LegacyForge', !/lf-/.test(leer(p('.claude', 'settings.json'))) &&
  JSON.parse(leer(p('.claude', 'settings.json'))).model === 'x');
t('proyecto: sin hooks de LegacyForge a nivel de usuario', !/lf-hooks|lf-guard/.test(JSON.stringify(JSON.parse(leer(h('.claude', 'settings.json'))).hooks || {})));
const exclude = leer(p('.git', 'info', 'exclude'));
t('proyecto: excluido de git', exclude.includes('.claude/skills/lf-*/') && exclude.includes('.legacyforge/') &&
  exclude.includes('.claude/settings.local.json'), exclude);
t('proyecto: avisa de lo versionado', /git rm -r --cached/.test(o2) && /siguen versionados/.test(o2), o2);
const status = execSync('git status --porcelain --untracked-files=all', { cwd: PROY, encoding: 'utf8' });
t('proyecto: git no ve nada nuevo de LegacyForge', !/^\?\?.*(lf-|legacyforge|settings\.local)/m.test(status), status);

// Combinaciones que no tienen sentido.
r = run(['--limpiar', '--update']);
t('--limpiar con --update falla', r.status !== 0 && /no se combina/.test(r.stderr));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`limpiar: ${pass} pruebas pasan, ${failures.length} fallan`);
for (const x of failures) console.log(`× ${x}`);
process.exit(failures.length ? 1 : 0);

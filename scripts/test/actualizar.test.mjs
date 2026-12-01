// Pruebas de la actualización (scripts/instalar.mjs --update).
// Uso: node scripts/test/actualizar.test.mjs
// Arma una versión "anterior" del paquete (copia con una skill de más, una
// skill distinta y otra versión), la instala en un HOME y un proyecto
// temporales y actualiza con el paquete real.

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
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-act-test-'));
const HOME = path.join(tmp, 'home');
const PROY = path.join(tmp, 'proyecto');
const VIEJO = path.join(tmp, 'paquete-viejo');
fs.mkdirSync(path.join(HOME, '.claude'), { recursive: true });
fs.mkdirSync(PROY);
fs.writeFileSync(path.join(HOME, '.claude', 'settings.json'),
  JSON.stringify({ permissions: { allow: ['Bash(ls)'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo equipo' }] }] } }));

// Paquete anterior: otra versión, una skill que después desaparece y una
// skill con otro contenido.
for (const d of ['VERSION', 'skills', 'agents', 'agents-copilot', 'hooks', 'scripts']) {
  fs.cpSync(path.join(ROOT, d), path.join(VIEJO, d), { recursive: true });
}
fs.writeFileSync(path.join(VIEJO, 'VERSION'), '1.0.0\n');
fs.mkdirSync(path.join(VIEJO, 'skills', 'lf-que-se-va'));
fs.writeFileSync(path.join(VIEJO, 'skills', 'lf-que-se-va', 'SKILL.md'), '---\nname: lf-que-se-va\n---\n');
fs.appendFileSync(path.join(VIEJO, 'skills', 'lf-negocio', 'SKILL.md'), '\nversión anterior\n');

const env = { ...process.env, HOME, USERPROFILE: HOME };
const run = (pkg, args) => spawnSync(process.execPath, [path.join(pkg, 'scripts', 'instalar.mjs'), ...args],
  { encoding: 'utf8', env, cwd: tmp });
const f = (...p) => path.join(HOME, ...p);
const leer = (p) => fs.readFileSync(p, 'utf8');

// Instalación anterior: usuario (Claude y Codex) y proyecto (Copilot).
let r = run(VIEJO, ['--harness', 'claude,codex']);
t('instala la versión anterior (usuario)', r.status === 0, r.stderr);
r = run(VIEJO, ['--harness', 'copilot', '--scope', 'project', '--project', PROY]);
t('instala la versión anterior (proyecto)', r.status === 0, r.stderr);
const manifiestos = path.join(HOME, '.legacyforge-instalaciones');
t('el manifiesto vive en el HOME', fs.existsSync(path.join(manifiestos, 'usuario.json')));
t('el proyecto no recibe archivos locales',
  !fs.existsSync(path.join(PROY, '.legacyforge')) && !fs.readdirSync(PROY).some((x) => /instalacion/.test(x)));

// El humano cambia dos archivos después de instalar.
fs.appendFileSync(f('.claude', 'skills', 'lf-ayuda', 'SKILL.md'), '\n// mío\n');
fs.appendFileSync(f('.claude', 'skills', 'lf-que-se-va', 'SKILL.md'), '\n// mío\n');

// Plan: no escribe nada.
const antes = leer(f('.claude', 'skills', 'lf-negocio', 'SKILL.md'));
r = run(ROOT, ['--update', '--dry-run', '--project', PROY]);
t('plan sin errores', r.status === 0, r.stderr);
t('plan: versión', r.stdout.includes(`1.0.0 → ${VERSION}`), r.stdout);
t('plan: lo editado', /Cambiados por ti[\s\S]*lf-ayuda\/SKILL\.md/.test(r.stdout), r.stdout);
t('plan: lo que sobra y es suyo', /tuyos o los cambiaste[\s\S]*lf-que-se-va/.test(r.stdout), r.stdout);
t('plan: dos ámbitos', /Ámbito usuario/.test(r.stdout) && /Ámbito proyecto/.test(r.stdout));
t('plan no escribe', leer(f('.claude', 'skills', 'lf-negocio', 'SKILL.md')) === antes);

// Aplicar conservando lo editado.
r = run(ROOT, ['--update', '--conservar-editados', '--project', PROY]);
t('aplica sin errores', r.status === 0, r.stdout + r.stderr);
t('actualiza lo no editado', leer(f('.claude', 'skills', 'lf-negocio', 'SKILL.md'))
  === leer(path.join(ROOT, 'skills', 'lf-negocio', 'SKILL.md')));
t('actualiza en el proyecto', leer(path.join(PROY, '.agents', 'skills', 'lf-negocio', 'SKILL.md'))
  === leer(path.join(ROOT, 'skills', 'lf-negocio', 'SKILL.md')));
t('conserva lo editado', /\/\/ mío/.test(leer(f('.claude', 'skills', 'lf-ayuda', 'SKILL.md'))));
t('conserva lo que sobra y es suyo', fs.existsSync(f('.claude', 'skills', 'lf-que-se-va', 'SKILL.md')));
t('borra lo que sobra sin cambios', !fs.existsSync(f('.agents', 'skills', 'lf-que-se-va')));
const s = JSON.parse(leer(f('.claude', 'settings.json')));
t('settings: conserva lo del equipo', s.permissions.allow[0] === 'Bash(ls)' &&
  JSON.stringify(s.hooks.Stop).includes('echo equipo'));
t('settings: hooks con la ruta real', JSON.stringify(s.hooks).includes(HOME.replace(/\\/g, '/')) &&
  !JSON.stringify(s.hooks).includes('lf-actualizar-'));
t('el hook arranca', /Hook \.claude\/hooks\/lf-hooks\.mjs: arranca/.test(r.stdout), r.stdout);
const resp = path.join(manifiestos, 'respaldos');
t('respaldo en el HOME', fs.existsSync(resp) && fs.readdirSync(resp).length >= 1);
t('manifiesto con la versión nueva',
  JSON.parse(leer(path.join(manifiestos, 'usuario.json'))).version === VERSION);

// Segunda corrida: solo quedan los conservados.
r = run(ROOT, ['--update', '--dry-run', '--project', PROY]);
t('segunda corrida: nada nuevo ni que actualizar', /0 nuevos, 0 se actualizan, 0 sobran/.test(r.stdout), r.stdout);
t('segunda corrida: lo conservado sigue marcado', /lf-ayuda\/SKILL\.md/.test(r.stdout) && /lf-que-se-va/.test(r.stdout));

// Reemplazar lo editado: queda en el respaldo.
r = run(ROOT, ['--update', '--project', PROY]);
t('reemplaza lo editado', r.status === 0 && !/\/\/ mío/.test(leer(f('.claude', 'skills', 'lf-ayuda', 'SKILL.md'))), r.stdout);
t('borra lo que sobraba', !fs.existsSync(f('.claude', 'skills', 'lf-que-se-va')));
const indices = fs.readdirSync(resp).map((d) => leer(path.join(resp, d, 'indice.txt'))).join('');
t('el respaldo dice qué tenía cambios tuyos', /tenía cambios tuyos\)\t\.claude\/skills\/lf-ayuda\/SKILL\.md/.test(indices), indices);

// Paquete anterior a lo instalado: se detiene sin --forzar.
fs.appendFileSync(path.join(VIEJO, 'skills', 'lf-ayuda', 'SKILL.md'), '\nx\n');
r = run(VIEJO, ['--update']);
t('no baja de versión sin --forzar', r.status !== 0 && /--forzar/.test(r.stderr + r.stdout), r.stdout + r.stderr);

// Sin instalación.
r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'instalar.mjs'), '--update'],
  { encoding: 'utf8', env: { ...process.env, HOME: path.join(tmp, 'vacio'), USERPROFILE: path.join(tmp, 'vacio') }, cwd: tmp });
t('sin instalación: lo dice', r.status !== 0 && /no encontré LegacyForge/.test(r.stderr), r.stderr);

// Desinstalar quita el manifiesto.
r = run(ROOT, ['--uninstall', '--harness', 'claude,codex']);
t('desinstalar quita el manifiesto', r.status === 0 && !fs.existsSync(path.join(manifiestos, 'usuario.json')), r.stderr);

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`actualizar: ${pass} pruebas pasan, ${failures.length} fallan`);
for (const x of failures) console.log(`× ${x}`);
process.exit(failures.length ? 1 : 0);

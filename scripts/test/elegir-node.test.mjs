// Pruebas de scripts/elegir-node.mjs y de cómo el instalador escribe el
// Node de los hooks. Uso: node scripts/test/elegir-node.test.mjs
// Crea instalaciones de Node falsas (scripts que responden la versión) en
// una carpeta temporal que hace de HOME. En Windows solo prueba el formato.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { elegirNode, comandoNode, compare } from '../elegir-node.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let pass = 0;
const failures = [];
function t(name, cond, detail = '') {
  if (cond) pass++;
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

// ------------------------------------------------------------ formato
t('compare', compare([20, 1, 0], [18, 9, 9]) > 0 && compare([22, 0, 1], [22, 0, 1]) === 0);
t('ruta simple sin comillas', comandoNode('/usr/bin/node', { platform: 'linux' }).command === '/usr/bin/node');
t('ruta con espacio entre comillas',
  comandoNode('/opt/mi node/bin/node', { platform: 'linux' }).command === "'/opt/mi node/bin/node'");
const win = comandoNode('C:\\nodejs\\node.exe', { platform: 'win32' });
t('windows: barras normales', win.command === 'C:/nodejs/node.exe' && !win.windows, JSON.stringify(win));

if (process.platform !== 'win32') {
  // ------------------------------------------------------- detección
  const H = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-node-'));
  const fake = (rel, version) => {
    const p = path.join(H, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, `#!/bin/sh\necho ${version}\n`);
    fs.chmodSync(p, 0o755);
    return p;
  };
  fake('.nvm/versions/node/v8.17.0/bin/node', '8.17.0');
  fake('.nvm/versions/node/v16.20.2/bin/node', '16.20.2');
  fake('.nvm/versions/node/v99.1.0/bin/node', '99.1.0');
  fake('.local/share/fnm/node-versions/v99.0.5/installation/bin/node', '99.0.5');
  fake('.volta/tools/image/node/99.0.9/bin/node', '99.0.9');
  fake('.asdf/shims/node', '120.0.0'); // un shim: se descarta
  fake('roto/node', 'no soy node');
  const env = { PATH: `${path.join(H, '.asdf', 'shims')}:${path.join(H, 'roto')}`, HOME: H };

  const r = elegirNode({ env, home: H });
  t('elige la versión más alta', r.elegido?.texto === '99.1.0', r.elegido?.texto);
  t('ordena de mayor a menor', r.todos.every((n, i, a) => i === 0 || compare(a[i - 1].version, n.version) >= 0));
  t('encuentra nvm, fnm y volta', ['99.0.5', '99.0.9', '16.20.2', '8.17.0'].every((v) => r.todos.some((n) => n.texto === v)));
  t('descarta shims', !r.todos.some((n) => n.texto === '120.0.0'));
  t('descarta lo que no es node', !r.todos.some((n) => /roto/.test(n.path)));
  t('sin ninguna válida, null', elegirNode({ env, home: H, minimo: 200 }).elegido === null);

  // ------------------------------------------------------- instalador
  const P = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-proj-'));
  fs.writeFileSync(path.join(P, '.nvmrc'), '8\n');
  const run = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'instalar.mjs'), ...args],
    { encoding: 'utf8', env: { ...process.env, HOME: H, USERPROFILE: H } });

  const ok = run('--harness', 'claude,copilot', '--scope', 'project', '--project', P, '--node', process.execPath);
  t('instala con --node', ok.status === 0, ok.stderr);
  const settings = JSON.parse(fs.readFileSync(path.join(P, '.claude', 'settings.local.json'), 'utf8'));
  const cmd = settings.hooks.SessionStart[0].hooks[0].command;
  t('claude: ruta absoluta', cmd.startsWith(comandoNode(path.resolve(process.execPath)).command), cmd);
  const cop = JSON.parse(fs.readFileSync(path.join(P, '.github', 'hooks', 'legacyforge.json'), 'utf8'));
  t('copilot: ruta absoluta', cop.hooks.PreToolUse[0].command.startsWith(comandoNode(path.resolve(process.execPath)).command));
  t('copilot: conserva timeout', cop.hooks.PreToolUse[0].timeout === 10);

  const hook = spawnSync('sh', ['-c', cmd], {
    input: JSON.stringify({ hook_event_name: 'SessionStart', cwd: P }), encoding: 'utf8',
    cwd: P, env: { ...process.env, CLAUDE_PROJECT_DIR: P },
  });
  t('el comando escrito ejecuta el hook', hook.status === 0 && /LegacyForge/.test(hook.stdout), hook.stderr);

  const old = run('--harness', 'claude', '--scope', 'project', '--project', P,
    '--node', path.join(H, '.nvm/versions/node/v16.20.2/bin/node'));
  t('rechaza --node viejo', old.status === 1 && /16\.20\.2/.test(old.stderr), old.stderr);
  const P2 = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-proj-'));
  const bad = run('--harness', 'claude', '--scope', 'project', '--project', P2, '--node', '/no/existe');
  t('--node inválido no copia nada', bad.status === 1 && !fs.existsSync(path.join(P2, '.claude')));

  const again = run('--harness', 'claude', '--scope', 'project', '--project', P, '--node', process.execPath);
  const s2 = JSON.parse(fs.readFileSync(path.join(P, '.claude', 'settings.local.json'), 'utf8'));
  t('reinstalar no duplica', again.status === 0 && s2.hooks.SessionStart.length === 1);
}

console.log(`${pass} pasan, ${failures.length} fallan`);
for (const f of failures) console.log(`  × ${f}`);
process.exit(failures.length ? 1 : 0);

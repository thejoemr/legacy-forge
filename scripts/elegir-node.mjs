// Elige el Node con el que corren los hooks de LegacyForge.
//
// Los hooks no deben depender del `node` que esté en el PATH: en un
// proyecto legado, nvm, fnm, volta, asdf o mise cambian a la versión que
// fija el proyecto (.nvmrc, .node-version, .tool-versions, "volta" en
// package.json), muchas veces Node 8 o 10, y lf-hooks.mjs necesita
// Node 18 o posterior. Por eso el instalador busca todas las
// instalaciones de Node de la máquina, se queda con la versión más alta
// que cumpla el mínimo y escribe su ruta absoluta en los hooks.
//
// Uso directo, para ver qué encontró:
//   node scripts/elegir-node.mjs [--json]

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const NODE_MINIMO = 18;

const WIN = process.platform === 'win32';
const EXE = WIN ? 'node.exe' : 'node';

function subdirs(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() || e.isSymbolicLink())
      .map((e) => path.join(dir, e.name));
  } catch { return []; }
}

// Carpetas donde los gestores de versiones guardan cada Node instalado.
// `bin` es la ruta del ejecutable dentro de cada carpeta de versión.
function versionStores(env, home) {
  const xdg = env.XDG_DATA_HOME || path.join(home, '.local', 'share');
  const appdata = env.APPDATA || path.join(home, 'AppData', 'Roaming');
  const local = env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  const unixBin = ['bin', 'node'];
  const stores = [
    // nvm
    { dir: path.join(env.NVM_DIR || path.join(home, '.nvm'), 'versions', 'node'), bin: unixBin },
    // nvm-windows
    { dir: env.NVM_HOME || path.join(appdata, 'nvm'), bin: ['node.exe'] },
    // fnm
    ...[env.FNM_DIR, path.join(xdg, 'fnm'), path.join(home, '.fnm'),
      path.join(home, 'Library', 'Application Support', 'fnm'), path.join(appdata, 'fnm')]
      .filter(Boolean)
      .map((d) => ({ dir: path.join(d, 'node-versions'),
        bin: WIN ? ['installation', 'node.exe'] : ['installation', 'bin', 'node'] })),
    // volta
    { dir: path.join(env.VOLTA_HOME || (WIN ? path.join(local, 'Volta') : path.join(home, '.volta')),
      'tools', 'image', 'node'), bin: WIN ? ['node.exe'] : unixBin },
    // asdf
    { dir: path.join(env.ASDF_DATA_DIR || path.join(home, '.asdf'), 'installs', 'nodejs'), bin: unixBin },
    // mise
    { dir: path.join(env.MISE_DATA_DIR || path.join(xdg, 'mise'), 'installs', 'node'),
      bin: WIN ? ['node.exe'] : unixBin },
    // n
    { dir: path.join(env.N_PREFIX || '/usr/local', 'n', 'versions', 'node'), bin: unixBin },
    // nodenv
    { dir: path.join(env.NODENV_ROOT || path.join(home, '.nodenv'), 'versions'), bin: unixBin },
    // nodebrew
    { dir: path.join(home, '.nodebrew', 'node'), bin: unixBin },
    // Homebrew (node, node@20, node@22…)
    ...['/opt/homebrew/opt', '/usr/local/opt', '/home/linuxbrew/.linuxbrew/opt']
      .map((d) => ({ dir: d, bin: unixBin, only: /^node(@\d+)?$/ })),
    // scoop
    { dir: path.join(env.SCOOP || path.join(home, 'scoop'), 'apps'), bin: ['current', 'node.exe'],
      only: /^nodejs(-lts)?$/ },
  ];
  return stores;
}

// Ejecutables sueltos: el que corre el instalador, los del PATH y los
// lugares habituales de un instalador del sistema.
function fixedCandidates(env) {
  const out = [process.execPath];
  const sep = WIN ? ';' : ':';
  for (const d of String(env.PATH || env.Path || '').split(sep)) {
    if (d) out.push(path.join(d.replace(/^"|"$/g, ''), EXE));
  }
  if (WIN) {
    for (const pf of [env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432]) {
      if (pf) out.push(path.join(pf, 'nodejs', 'node.exe'));
    }
    if (env.NVM_SYMLINK) out.push(path.join(env.NVM_SYMLINK, 'node.exe'));
  } else {
    out.push('/usr/local/bin/node', '/usr/bin/node', '/opt/homebrew/bin/node', '/snap/bin/node');
  }
  return out;
}

// Un shim decide la versión según la carpeta en la que corre; justo lo
// que hay que evitar. Se descartan después de resolver los enlaces.
function isShim(real) {
  const p = real.replace(/\\/g, '/');
  if (/\/(shims|\.volta\/bin|Volta\/bin|fnm_multishells)\//i.test(p)) return true;
  const base = path.basename(p).toLowerCase();
  return base !== 'node' && base !== 'node.exe' && !/^node(js)?(-v?\d+)?(\.exe)?$/.test(base);
}

export function versionOf(bin) {
  const env = { ...process.env };
  delete env.NODE_OPTIONS; // que una opción del usuario no rompa la consulta
  const r = spawnSync(bin, ['-p', 'process.versions.node'], {
    encoding: 'utf8', timeout: 5000, windowsHide: true, env, cwd: os.tmpdir(),
  });
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(String(r.stdout || '').trim());
  return r.status === 0 && m ? m.slice(1).map(Number) : null;
}

export function compare(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

// Todas las instalaciones de Node que se pueden ejecutar, sin repetir,
// de la versión más alta a la más baja.
export function buscarNodes({ env = process.env, home = os.homedir(), extra = [] } = {}) {
  const raw = [...extra, ...fixedCandidates(env)];
  for (const s of versionStores(env, home)) {
    for (const d of subdirs(s.dir)) {
      if (s.only && !s.only.test(path.basename(d))) continue;
      raw.push(path.join(d, ...s.bin));
    }
  }
  const seen = new Set();
  const found = [];
  for (const p of raw) {
    let real;
    try {
      if (!fs.statSync(p).isFile()) continue;
      real = fs.realpathSync(p);
    } catch { continue; }
    const key = WIN ? real.toLowerCase() : real;
    if (seen.has(key) || isShim(real)) continue;
    seen.add(key);
    const version = versionOf(real);
    if (version) found.push({ path: real, version, texto: version.join('.') });
  }
  return found.sort((a, b) => compare(b.version, a.version));
}

// La versión más alta disponible que cumple el mínimo, o null.
export function elegirNode({ minimo = NODE_MINIMO, ...opts } = {}) {
  const todos = buscarNodes(opts);
  const elegido = todos.find((n) => n.version[0] >= minimo) || null;
  return { elegido, todos };
}

// Cómo escribir la ruta en el comando de un hook. Sin comillas siempre
// que se pueda: así el mismo texto sirve en bash, sh, cmd y PowerShell
// (PowerShell no ejecuta una ruta entre comillas sin `&`).
function shortWinPath(p) {
  const r = spawnSync('cmd.exe', ['/d', '/c', `for %I in ("${p}") do @echo %~sI`], {
    encoding: 'utf8', timeout: 5000, windowsHide: true,
  });
  const s = String(r.stdout || '').trim();
  return r.status === 0 && s && !/\s/.test(s) ? s : null;
}

export function comandoNode(bin, { platform = process.platform } = {}) {
  if (platform === 'win32') {
    let p = bin;
    if (/\s/.test(p)) p = shortWinPath(p) || p;
    p = p.replace(/\\/g, '/'); // Claude Code usa Git Bash en Windows
    return /\s/.test(p) ? { command: `"${p}"`, windows: `& "${p}"` } : { command: p };
  }
  if (/^[\w./+@-]+$/.test(bin)) return { command: bin };
  return { command: `'${bin.replace(/'/g, `'\\''`)}'` };
}

// ------------------------------------------------------------ uso directo

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { elegido, todos } = elegirNode();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ minimo: NODE_MINIMO, elegido, todos }, null, 2));
  } else {
    console.log(`Instalaciones de Node encontradas (mínimo para los hooks: ${NODE_MINIMO}):`);
    for (const n of todos) {
      const mark = n === elegido ? '→' : n.version[0] < NODE_MINIMO ? '×' : ' ';
      console.log(`  ${mark} ${n.texto.padEnd(10)} ${n.path}`);
    }
    if (!todos.length) console.log('  (ninguna)');
    console.log(elegido
      ? `Los hooks usarán Node ${elegido.texto}.`
      : `Ninguna cumple el mínimo: instala Node ${NODE_MINIMO} o posterior.`);
  }
  process.exit(elegido ? 0 : 1);
}

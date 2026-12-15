// Generate mount-relative URLs for the entire native module graph, including lazy imports.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root));
const modules = readdirSync(new URL('js/', root), { recursive: true })
  .map(path => 'js/' + path.replaceAll('\\', '/')).filter(path => path.endsWith('.mjs')).sort();
const assets = ['favicon.svg', 'styles.css', 'data/dealers.runtime.json', ...modules];
const hash = createHash('sha256');
for (const path of assets) {
  if (!/^[a-z0-9./-]+$/.test(path)) throw Error('Unexpected runtime filename');
  hash.update(path).update('\0').update(createHash('sha256').update(read(path)).digest());
}
const version = '?v=' + hash.digest('hex').slice(0, 24);
const imports = Object.fromEntries(modules.map(path => ['./' + path, './' + path + version]));
const shell = new URL('index.html', root);
const original = readFileSync(shell, 'utf8');
const block = `  <script type="importmap">
${JSON.stringify({ imports }, null, 2)}
  </script>
  <script type="module" src="./js/app.mjs${version}"></script>`;
const next = original
  .replace(/  <script type="importmap">[\s\S]*?<\/script>\n  <script type="module" src="[^"]+"><\/script>/, block)
  .replace(/href="\.\/(styles\.css|favicon\.svg)(?:\?v=[a-f0-9]+)?"/g, `href="./$1${version}"`);
if (![block, 'styles.css' + version, 'favicon.svg' + version].every(text => next.includes(text))) {
  throw Error('Unexpected shell asset tags');
}
const args = process.argv.slice(2);
if (!args.length) writeFileSync(shell, next);
else if (args.length !== 1 || args[0] !== '--check') throw Error('Usage: node tools/version-assets.mjs [--check]');
else if (original !== next) throw Error('Stale asset URLs. Run node tools/version-assets.mjs');
console.log('Versioned ' + modules.length + ' modules, stylesheet and icon.');

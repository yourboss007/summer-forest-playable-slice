import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist-standalone');
const outFile = path.join(root, 'summer-forest-test-play.html');
const docsFile = path.join(root, 'docs', 'summer-forest-test-play.html');
const faviconPath = path.join(root, 'public', 'favicon.svg');

const build = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', 'build', '--config', 'vite.standalone.config.js'],
  { cwd: root, stdio: 'inherit' }
);
if (build.status !== 0) process.exit(build.status ?? 1);

const htmlPath = fs.existsSync(path.join(distDir, 'index.html'))
  ? path.join(distDir, 'index.html')
  : fs.readdirSync(distDir).map((name) => path.join(distDir, name)).find((file) => file.endsWith('.html'));

if (!htmlPath) {
  console.error('Standalone build did not produce an HTML file.');
  process.exit(1);
}

let html = fs.readFileSync(htmlPath, 'utf8');
const favicon = fs.readFileSync(faviconPath, 'utf8');
const faviconHref = `data:image/svg+xml,${encodeURIComponent(favicon)}`;

html = html.replace(/<link[^>]*rel=["']icon["'][^>]*>/i, `<link rel="icon" href="${faviconHref}" />`);

const scriptMatch = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i);
if (!scriptMatch || scriptMatch[1].trim().length < 1000) {
  console.error('Standalone HTML is missing the inlined game script.');
  process.exit(1);
}

const inlinedJs = scriptMatch[1];
const canUseClassicScript = !/^\s*(import|export)\b/m.test(inlinedJs) && !/\bimport\s*\(/.test(inlinedJs);
html = html.replace(/<script\b([^>]*)>/gi, (full, attrs) => {
  let cleaned = attrs.replace(/\s*crossorigin(?:=["'][^"']*["'])?/i, '').replace(/\s*nomodule/i, '');
  if (canUseClassicScript) cleaned = cleaned.replace(/\s*type=["']module["']/i, '');
  return `<script${cleaned}>`;
});

if (/<script[^>]*\bsrc=/i.test(html) || /<link[^>]*rel=["']stylesheet["'][^>]*href=/i.test(html)) {
  console.error('Standalone HTML still references external script or stylesheet files.');
  process.exit(1);
}
if (canUseClassicScript && /type=["']module["']/i.test(html)) {
  console.error('Standalone HTML still contains a module script tag.');
  process.exit(1);
}
if (!html.includes('getGamepads')) {
  console.error('Standalone HTML is missing Gamepad API support.');
  process.exit(1);
}
if (!canUseClassicScript) {
  console.warn('Inlined script still uses module syntax; leaving type=module and verifying file:// directly.');
}

const scriptBlock = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/i);
if (!scriptBlock) {
  console.error('Standalone HTML lost its script tag during rewrite.');
  process.exit(1);
}
html = html.replace(scriptBlock[0], '');
html = html.replace(/<\/body>/i, () => `    ${scriptBlock[0]}\n  </body>`);

const finalScript = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i);
if (!finalScript) {
  console.error('Standalone HTML is missing its script after rewrite.');
  process.exit(1);
}
try {
  // Classic file:// scripts must parse as plain JavaScript.
  // eslint-disable-next-line no-new-func
  new Function(finalScript[1]);
} catch (err) {
  console.error('Standalone script failed to parse:', err.message);
  process.exit(1);
}

fs.writeFileSync(outFile, html);
fs.writeFileSync(docsFile, html);
console.log(`Wrote ${outFile} (${fs.statSync(outFile).size} bytes)`);
console.log(`Wrote ${docsFile} (${fs.statSync(docsFile).size} bytes)`);

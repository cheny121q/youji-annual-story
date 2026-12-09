import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const output = process.env.NEXT_STATIC_OUTPUT || 'out';
const revisions = {};
// Static hosting has no early response hints. Discover the hydration scripts
// before the poster/gallery preloads so WebKit can start the page while images
// are downloading. Keep this build-derived: chunk names and base paths vary.
const entryPath = path.join(output, 'index.html');
let entry = await readFile(entryPath, 'utf8');
const scripts = new Set();
entry = entry.replace(/<link\b[^>]*rel="preload"[^>]*as="script"[^>]*>/g, tag => {
  const source = tag.match(/\bhref="([^"]+)"/);
  if (source) scripts.add(source[1]);
  return '';
});
entry = entry.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g, (tag, source) => {
  if (tag.includes('noModule') || tag.includes('nomodule')) return tag;
  scripts.add(source);
  return tag.replace(/\sfetchPriority="[^"]*"/gi, '').replace('>', ' fetchpriority="high">');
});
const hints = [...scripts].map(source => `<link rel="preload" as="script" fetchpriority="high" href="${source}"/>`).join('');
entry = entry.replace(/(<head>\s*<meta\b[^>]*charset=[^>]*>)/i, `$1${hints}`);
await writeFile(entryPath, entry);
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(filename);
    else if (entry.name !== 'sw.js' && !entry.name.endsWith('.map')) {
      const relative = path.relative(output, filename).split(path.sep).join('/');
      revisions[relative] = createHash('sha256').update(await readFile(filename)).digest('hex').slice(0, 16);
    }
  }
}
await walk(output);
const version = createHash('sha256').update(JSON.stringify(revisions)).digest('hex').slice(0, 16);
const template = await readFile('scripts/service-worker.js', 'utf8');
await writeFile(path.join(output, 'sw.js'), `const BUILD_VERSION=${JSON.stringify(version)};\nconst REVISIONS=${JSON.stringify(revisions)};\n${template}`);
console.log(`Generated resource cache ${version} for ${Object.keys(revisions).length} files.`);

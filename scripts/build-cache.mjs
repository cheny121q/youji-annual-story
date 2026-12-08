import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const output = process.env.NEXT_STATIC_OUTPUT || 'out';
const revisions = {};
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

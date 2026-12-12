import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(process.argv[2] ?? path.join(root, 'dist'));
const publicBase = 'https://public-assets.shrepy.com';
const assetRoots = ['images', 'components', 'css', 'js', 'fonts'];
const imageExtensions = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.png', '.svg', '.webp', '.bmp']);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = [];
  for (const entry of entries) {
    if (entry.name === '.gitkeep' || entry.name.startsWith('.')) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) paths.push(...await walk(absolute));
    else if (entry.isFile()) paths.push(absolute);
  }
  return paths;
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'CNAME'), path.join(output, 'CNAME'));
const assets = [];
for (const folder of assetRoots) {
  const source = path.join(root, folder);
  try {
    if (!(await stat(source)).isDirectory()) continue;
    await cp(source, path.join(output, folder), { recursive: true });
    for (const absolute of await walk(source)) {
      const relativePath = path.relative(root, absolute).split(path.sep).join('/');
      assets.push({
        path: relativePath,
        url: `${publicBase}/${relativePath.split('/').map(encodeURIComponent).join('/')}`,
        type: path.extname(relativePath).slice(1).toLowerCase() || 'file',
        preview: imageExtensions.has(path.extname(relativePath).toLowerCase()),
      });
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
assets.sort((a, b) => a.path.localeCompare(b.path));

await writeFile(path.join(output, 'routes.json'), `${JSON.stringify(assets)}\n`);
await cp(path.join(root, 'catalog', 'catalog.css'), path.join(output, 'catalog.css'));
await cp(path.join(root, 'catalog', 'catalog.js'), path.join(output, 'catalog.js'));
await writeFile(path.join(output, 'index.html'), await readFile(path.join(root, 'catalog', 'index.html')));
console.log(`Built ${assets.length} assets into ${output}`);

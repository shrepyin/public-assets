import { cp, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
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

await writeFile(path.join(output, 'routes.json'), `${JSON.stringify(assets, null, 2)}\n`);
await writeFile(path.join(output, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f6f7f9"><title>Public Assets</title>
  <style>
    :root{font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;color:#17202b;background:#f6f7f9}*{box-sizing:border-box}body{margin:0}header{padding:48px max(24px,calc((100vw - 1160px)/2)) 28px;background:#fff;border-bottom:1px solid #e5e9ef}h1{font-size:clamp(28px,5vw,42px);line-height:1.1;margin:0 0 8px;letter-spacing:-.04em}header p{margin:0;color:#657181}.wrap{max-width:1160px;margin:auto;padding:24px}.toolbar{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px}.toolbar input,.toolbar select{font:inherit;padding:10px 12px;border:1px solid #dce2e9;border-radius:9px;background:#fff}.toolbar input{flex:1;min-width:220px}.count{color:#657181;margin:0 0 14px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.card{min-width:0;background:#fff;border:1px solid #e5e9ef;border-radius:12px;overflow:hidden}.preview{height:150px;background:#f0f3f6;display:grid;place-items:center;padding:12px}.preview img{max-width:100%;max-height:100%;object-fit:contain}.filemark{font-size:13px;font-weight:700;color:#7a8795;background:#e5eaf0;padding:7px 10px;border-radius:7px;text-transform:uppercase}.details{padding:13px}.name{font-weight:650;overflow-wrap:anywhere}.url{display:block;font:12px/1.4 ui-monospace,monospace;color:#647185;overflow-wrap:anywhere;margin:7px 0 10px}.actions{display:flex;gap:8px}.actions a,.actions button{font:inherit;font-size:13px;text-decoration:none;border:1px solid #dce2e9;background:#fff;color:#253348;border-radius:7px;padding:6px 9px;cursor:pointer}.actions a:hover,.actions button:hover{background:#f2f5f8}.empty{color:#657181;padding:28px 0}@media(max-width:520px){header{padding:32px 20px 22px}.wrap{padding:18px}}
  </style>
</head>
<body>
  <header><h1>Public Assets</h1><p>Browse files, preview images, and copy their public URLs.</p></header>
  <main class="wrap"><div class="toolbar"><input id="search" type="search" placeholder="Search files…" aria-label="Search files"><select id="type" aria-label="Filter by folder"><option value="">All folders</option></select></div><p class="count" id="count">Loading assets…</p><section class="grid" id="grid" aria-live="polite"></section></main>
  <script>
    const grid=document.querySelector('#grid'), search=document.querySelector('#search'), type=document.querySelector('#type'), count=document.querySelector('#count');let assets=[];
    const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function render(){const q=search.value.trim().toLowerCase(), folder=type.value;const shown=assets.filter(a=>(!q||a.path.toLowerCase().includes(q))&&(!folder||a.path.startsWith(folder+'/')));count.textContent=shown.length+' of '+assets.length+' files';grid.innerHTML=shown.length?shown.map(a=>'<article class="card"><div class="preview">'+(a.preview?'<img loading="lazy" src="/'+a.path.split('/').map(encodeURIComponent).join('/')+'" alt="Preview of '+esc(a.path)+'">':'<span class="filemark">'+esc(a.type)+'</span>')+'</div><div class="details"><div class="name">'+esc(a.path)+'</div><a class="url" href="'+esc(a.url)+'" target="_blank" rel="noopener">'+esc(a.url)+'</a><div class="actions"><a href="'+esc(a.url)+'" target="_blank" rel="noopener">Open</a><button type="button" data-copy="'+esc(a.url)+'">Copy URL</button></div></div></article>').join(''):'<p class="empty">No matching files.</p>';}
    fetch('/routes.json').then(r=>{if(!r.ok)throw Error('Could not load routes.json');return r.json()}).then(data=>{assets=data;[...new Set(assets.map(a=>a.path.split('/')[0]))].sort().forEach(f=>{const o=document.createElement('option');o.value=f;o.textContent=f;type.append(o)});render()}).catch(()=>count.textContent='Could not load the asset list.');
    search.addEventListener('input',render);type.addEventListener('change',render);grid.addEventListener('click',async e=>{const button=e.target.closest('[data-copy]');if(button){await navigator.clipboard.writeText(button.dataset.copy);button.textContent='Copied';setTimeout(()=>button.textContent='Copy URL',1200)}});
  </script>
</body>
</html>
`);
console.log(`Built ${assets.length} assets into ${output}`);

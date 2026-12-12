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
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f9fb">
  <meta name="description" content="Browse, preview, and copy URLs for the public asset library.">
  <title>Asset Library</title>
  <style>
    :root{color-scheme:light;--ink:#17212b;--muted:#697583;--line:#e7eaee;--paper:#fff;--canvas:#f8f9fb;--accent:#315fce;font:15px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--canvas);color:var(--ink)}
    *{box-sizing:border-box}body{margin:0;min-height:100vh}.topbar{height:64px;background:var(--paper);border-bottom:1px solid var(--line);display:flex;align-items:center}.topbar-inner{width:min(1100px,calc(100% - 48px));margin:auto;display:flex;align-items:center;justify-content:space-between}.brand{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700;letter-spacing:-.02em}.brand-icon{width:29px;height:29px;border-radius:9px;background:#edf2ff;color:var(--accent);display:grid;place-items:center}.brand-icon svg{width:16px;height:16px}.domain{color:var(--muted);font-size:13px;text-decoration:none}.domain:hover{color:var(--ink)}
    main{width:min(1100px,calc(100% - 48px));margin:0 auto;padding:56px 0 80px}.intro{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:30px}h1{font-size:clamp(32px,5vw,46px);line-height:1.08;letter-spacing:-.055em;margin:0 0 10px;font-weight:680}.intro p{margin:0;color:var(--muted);font-size:15px}.total{flex:none;border:1px solid var(--line);background:var(--paper);border-radius:10px;padding:9px 13px;color:var(--muted);font-size:13px}.total strong{color:var(--ink);font-size:15px;margin-right:4px}
    .controls{display:flex;gap:10px;margin-bottom:17px}.searchbox{position:relative;flex:1}.searchbox svg{position:absolute;width:17px;height:17px;left:13px;top:50%;transform:translateY(-50%);color:#8b95a1;pointer-events:none}.controls input,.controls select{height:44px;border:1px solid #dfe3e8;border-radius:9px;background:var(--paper);font:inherit;color:var(--ink);outline:none}.controls input{width:100%;padding:0 14px 0 40px}.controls select{padding:0 34px 0 13px;min-width:150px}.controls input:focus,.controls select:focus{border-color:#94ace8;box-shadow:0 0 0 3px #315fce15}.summary{min-height:22px;margin:0 0 13px;color:var(--muted);font-size:13px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:16px}.card{min-width:0;border:1px solid var(--line);background:var(--paper);border-radius:12px;overflow:hidden;transition:box-shadow .18s ease,border-color .18s ease,transform .18s ease}.card:hover{border-color:#d4dbe5;box-shadow:0 8px 24px #1c2a3c0d;transform:translateY(-2px)}.preview{height:174px;background:#f4f6f8;border-bottom:1px solid var(--line);display:grid;place-items:center;padding:20px;position:relative}.preview img{width:100%;height:100%;object-fit:contain}.filemark{width:44px;height:52px;display:grid;place-items:center;border:1px solid #e0e5eb;border-radius:7px;background:#fff;color:#748091;font:700 10px/1 ui-monospace,monospace;text-transform:uppercase;box-shadow:0 2px 4px #18253608}.details{padding:13px 14px 14px}.name{font-size:13px;font-weight:620;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:6px}.url{display:block;font:11px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;color:#7a8592;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none;margin-bottom:13px}.url:hover{color:var(--accent)}.actions{display:flex;align-items:center;justify-content:space-between;gap:8px}.kind{color:#84909d;font-size:11px;text-transform:uppercase;letter-spacing:.04em}.buttons{display:flex;gap:7px}.buttons a,.buttons button{height:31px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #e1e5eb;border-radius:7px;background:#fff;color:#465260;text-decoration:none;font:600 11px system-ui,sans-serif;cursor:pointer}.buttons button{background:#f8f9fb}.buttons a:hover,.buttons button:hover{border-color:#cbd3df;background:#f3f5f8}.buttons button.copied{color:#22734b;border-color:#b9dfca;background:#f1faf4}.empty{grid-column:1/-1;min-height:220px;background:#fff;border:1px dashed #dce1e8;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;color:var(--muted)}.empty-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#f2f4f7;color:#8792a0;margin-bottom:12px}.empty strong{color:var(--ink);font-size:14px;margin-bottom:3px}.empty span{font-size:13px}.footer{border-top:1px solid var(--line);padding:18px 24px;text-align:center;color:#8993a0;font-size:12px}
    @media(max-width:600px){.topbar-inner,main{width:calc(100% - 36px)}main{padding:38px 0 56px}.intro{align-items:flex-start;flex-direction:column;gap:15px;margin-bottom:23px}.controls{flex-direction:column}.controls select{width:100%}.grid{grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:12px}.preview{height:160px}.domain{font-size:12px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important}}
  </style>
</head>
<body>
  <header class="topbar"><div class="topbar-inner"><div class="brand"><span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg></span>Public Assets</div><a class="domain" href="https://public-assets.shrepy.com">public-assets.shrepy.com ↗</a></div></header>
  <main><section class="intro"><div><h1>Asset library</h1><p>Browse files, preview images, and copy a public URL.</p></div><div class="total" id="total"><strong>—</strong> assets</div></section>
    <div class="controls"><label class="searchbox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/></svg><input id="search" type="search" placeholder="Search by file name or path" aria-label="Search assets"></label><select id="folder" aria-label="Filter by folder"><option value="">All folders</option></select></div>
    <p class="summary" id="summary" aria-live="polite">Loading assets…</p><section class="grid" id="grid" aria-label="Assets"></section>
  </main><footer class="footer">Public files served from public-assets.shrepy.com</footer>
  <script>
    const grid=document.querySelector('#grid'),search=document.querySelector('#search'),folder=document.querySelector('#folder'),summary=document.querySelector('#summary'),total=document.querySelector('#total');let assets=[];
    const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function render(){const q=search.value.trim().toLowerCase(),group=folder.value,shown=assets.filter(a=>(!q||a.path.toLowerCase().includes(q))&&(!group||a.path.startsWith(group+'/')));summary.textContent=shown.length===assets.length?shown.length+' '+(shown.length===1?'asset':'assets'):shown.length+' of '+assets.length+' assets';const empty=assets.length?'<strong>No assets found</strong><span>Try another search or choose a different folder.</span>':'<strong>Your library is ready</strong><span>Add files to images, components, css, js, or fonts and they will appear here.</span>';grid.innerHTML=shown.length?shown.map(a=>'<article class="card"><div class="preview">'+(a.preview?'<img loading="lazy" src="/'+a.path.split('/').map(encodeURIComponent).join('/')+'" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="filemark" hidden>'+esc(a.type)+'</span>':'<span class="filemark">'+esc(a.type)+'</span>')+'</div><div class="details"><div class="name" title="'+esc(a.path)+'">'+esc(a.path)+'</div><a class="url" href="'+esc(a.url)+'" target="_blank" rel="noopener" title="'+esc(a.url)+'">'+esc(a.url)+'</a><div class="actions"><span class="kind">'+esc(a.type)+' file</span><div class="buttons"><a href="'+esc(a.url)+'" target="_blank" rel="noopener">Open</a><button type="button" data-copy="'+esc(a.url)+'">Copy URL</button></div></div></div></article>').join(''):'<div class="empty"><span class="empty-icon" aria-hidden="true">⌕</span>'+empty+'</div>';}
    fetch('/routes.json').then(r=>{if(!r.ok)throw Error('Could not load routes.json');return r.json()}).then(data=>{assets=data;total.innerHTML='<strong>'+assets.length+'</strong> '+(assets.length===1?'asset':'assets');[...new Set(assets.map(a=>a.path.split('/')[0]))].sort().forEach(f=>{const o=document.createElement('option');o.value=f;o.textContent=f;folder.append(o)});render()}).catch(()=>{summary.textContent='The asset list could not be loaded.';grid.innerHTML='<div class="empty"><strong>Unable to load assets</strong><span>Please refresh the page and try again.</span></div>';total.innerHTML='<strong>—</strong> assets'});
    search.addEventListener('input',render);folder.addEventListener('change',render);grid.addEventListener('click',async e=>{const button=e.target.closest('[data-copy]');if(!button)return;try{await navigator.clipboard.writeText(button.dataset.copy);button.textContent='Copied';button.classList.add('copied');setTimeout(()=>{button.textContent='Copy URL';button.classList.remove('copied')},1300)}catch{button.textContent='Copy unavailable';setTimeout(()=>button.textContent='Copy URL',1300)}});
  </script>
</body>
</html>
`);
console.log(`Built ${assets.length} assets into ${output}`);

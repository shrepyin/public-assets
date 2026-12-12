const grid = document.querySelector('#grid');
const search = document.querySelector('#search');
const folder = document.querySelector('#folder');
const status = document.querySelector('#status');
const count = document.querySelector('#count');
let assets = [];

const escapeHtml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function render() {
  const query = search.value.trim().toLowerCase();
  const selectedFolder = folder.value;
  const visible = assets.filter(asset =>
    (!query || asset.path.toLowerCase().includes(query)) &&
    (!selectedFolder || asset.path.startsWith(`${selectedFolder}/`))
  );

  status.textContent = visible.length === assets.length
    ? `${visible.length} ${visible.length === 1 ? 'asset' : 'assets'}`
    : `${visible.length} of ${assets.length} assets`;

  if (!visible.length) {
    const empty = assets.length
      ? '<strong>No matching assets</strong><span>Try another search or folder.</span>'
      : '<strong>Your library is ready</strong><span>Add files to images, components, css, js, or fonts.</span>';
    grid.innerHTML = `<div class="empty">${empty}</div>`;
    return;
  }

  grid.innerHTML = visible.map(asset => {
    const preview = asset.preview
      ? `<img loading="lazy" decoding="async" src="/${asset.path.split('/').map(encodeURIComponent).join('/')}" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="filemark" hidden>${escapeHtml(asset.type)}</span>`
      : `<span class="filemark">${escapeHtml(asset.type)}</span>`;
    return `<article class="card"><div class="preview">${preview}</div><div class="info"><div class="name" title="${escapeHtml(asset.path)}">${escapeHtml(asset.path)}</div><a class="url" href="${escapeHtml(asset.url)}" title="${escapeHtml(asset.url)}" target="_blank" rel="noopener">${escapeHtml(asset.url)}</a><div class="actions"><span class="kind">${escapeHtml(asset.type)}</span><div class="buttons"><a href="${escapeHtml(asset.url)}" target="_blank" rel="noopener">Open</a><button type="button" data-copy="${escapeHtml(asset.url)}">Copy URL</button></div></div></div></article>`;
  }).join('');
}

fetch('/routes.json')
  .then(response => {
    if (!response.ok) throw new Error('Asset list unavailable');
    return response.json();
  })
  .then(data => {
    assets = data;
    count.innerHTML = `<strong>${assets.length}</strong> ${assets.length === 1 ? 'asset' : 'assets'}`;
    [...new Set(assets.map(asset => asset.path.split('/')[0]))].sort().forEach(name => {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      folder.append(option);
    });
    render();
  })
  .catch(() => {
    status.textContent = 'Could not load the asset list.';
    grid.innerHTML = '<div class="empty"><strong>Asset list unavailable</strong><span>Refresh the page and try again.</span></div>';
  });

search.addEventListener('input', render);
folder.addEventListener('change', render);
grid.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
    button.classList.add('copied');
    setTimeout(() => {
      button.textContent = 'Copy URL';
      button.classList.remove('copied');
    }, 1200);
  } catch {
    button.textContent = 'Copy unavailable';
    setTimeout(() => { button.textContent = 'Copy URL'; }, 1200);
  }
});

try {
  const projeto = new URLSearchParams(location.search).get('projeto');
  if (!projeto) throw Error('Informe ?projeto=projects/<nome>');
  const url = '/' + projeto.replaceAll('\\','/').split('/').map(encodeURIComponent).join('/') + '/storyboard.json';
  const r = await fetch(url, {cache:'no-store'});
  if (!r.ok) throw Error(`Storyboard não encontrado (${r.status})`);
  const sb = await r.json();
  if (sb.motor === 'stickman') await import('./stickman-player.js');
  else await import('./player.js');
} catch(e) { window.__erro = e.message; console.error(e); const d=document.createElement('div'); d.style.cssText='position:fixed;top:0;color:white;background:#800;padding:12px;z-index:100'; d.textContent=e.message; document.body.append(d); }

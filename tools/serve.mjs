// Servidor estático mínimo (sem dependências). Uso: npm run preview
// Também é importado pelo render (tools/render.mjs) com startServer(0) para usar uma porta livre.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.mp4': 'video/mp4', '.flac': 'audio/flac',
};
const midias = new Set(['.mp3', '.wav', '.mp4', '.flac']);

function intervaloDeBytes(range, tamanho) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!m || !tamanho || (!m[1] && !m[2])) return null;
  if (!m[1]) {
    const sufixo = Number(m[2]);
    return sufixo > 0 ? { start: Math.max(0, tamanho - sufixo), end: tamanho - 1 } : null;
  }
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), tamanho - 1) : tamanho - 1;
  return start <= end ? { start, end } : null;
}

function servirMidia(req, res, arquivo, headers) {
  fs.stat(arquivo, (erro, stat) => {
    if (erro || !stat.isFile()) { res.writeHead(404).end('not found'); return; }
    const tamanho = stat.size;
    const range = req.headers.range;
    const intervalo = range && intervaloDeBytes(range, tamanho);
    headers['Accept-Ranges'] = 'bytes';
    if (range && !intervalo) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${tamanho}` }).end();
      return;
    }
    if (intervalo) {
      const { start, end } = intervalo;
      headers['Content-Range'] = `bytes ${start}-${end}/${tamanho}`;
      headers['Content-Length'] = end - start + 1;
    } else {
      headers['Content-Length'] = tamanho;
    }
    res.writeHead(intervalo ? 206 : 200, headers);
    if (req.method === 'HEAD') { res.end(); return; }
    const arquivoStream = fs.createReadStream(arquivo, intervalo || undefined);
    arquivoStream.on('error', (e) => res.destroy(e));
    res.on('close', () => arquivoStream.destroy());
    arquivoStream.pipe(res);
  });
}

function permitido(arquivo) {
  const relativo = path.relative(root, arquivo);
  if (path.isAbsolute(relativo) || relativo === '..' || relativo.startsWith(`..${path.sep}`)) return false;
  return !relativo.split(path.sep).some((parte) => {
    const nome = (process.platform === 'win32' ? parte.replace(/[. ]+$/, '') : parte).toLowerCase();
    return nome === '.voz' || (nome !== '.env.example' && /^\.env(?:\.|$)/.test(nome));
  });
}

export function startServer(port = 5173, host = 'localhost') {
  const server = http.createServer((req, res) => {
    let rel;
    try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
    catch { res.writeHead(400).end('bad request'); return; }
    if (rel.includes('\0')) { res.writeHead(400).end('bad request'); return; }
    // Redireciona (em vez de servir direto) para que os caminhos relativos da página (./main.js) funcionem.
    if (rel === '/' || rel === '/preview') { res.writeHead(302, { Location: '/preview/index.html' }).end(); return; }
    const file = path.join(root, rel);
    if (!permitido(file)) { res.writeHead(403).end('forbidden'); return; }
    fs.realpath(file, (err, real) => {
      if (err) { res.writeHead(404).end('not found'); return; }
      if (!permitido(real)) { res.writeHead(403).end('forbidden'); return; }
      const extensao = path.extname(file).toLowerCase();
      const headers = { 'Content-Type': types[extensao] || 'application/octet-stream', 'Cache-Control': 'no-store' };
      if (midias.has(extensao)) { servirMidia(req, res, real, headers); return; }
      fs.readFile(real, (erroLeitura, data) => {
        if (erroLeitura) { res.writeHead(404).end('not found'); return; }
        res.writeHead(200, headers);
        res.end(data);
      });
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve({ server, port: server.address().port }));
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 5173;
  startServer(port)
    .then(({ port: p }) => console.log(`Preview em http://localhost:${p}`))
    .catch((e) => { console.error(e.code === 'EADDRINUSE' ? `A porta ${port} já está em uso (talvez o preview já esteja aberto).` : e.message); process.exit(1); });
}

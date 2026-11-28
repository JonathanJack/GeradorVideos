import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from '../tools/serve.mjs';

test('prévia é local, serve a página e bloqueia nomes de credenciais', async (t) => {
  const { server, port } = await startServer(0);
  t.after(() => new Promise((resolve) => server.close(resolve)));

  assert.ok(['127.0.0.1', '::1'].includes(server.address().address));
  const base = `http://localhost:${port}`;
  const raiz = await fetch(`${base}/`, { redirect: 'manual' });
  assert.equal(raiz.status, 302);
  assert.equal(raiz.headers.get('location'), '/preview/index.html');
  await raiz.text();

  const pagina = await fetch(`${base}/preview/index.html`);
  assert.equal(pagina.status, 200);
  assert.match(pagina.headers.get('content-type'), /^text\/html/);
  await pagina.text();

  for (const [url, status] of [['/.ENV.auditoria-sintetica', 403], ['/%E0%A4%A', 400], ['/teste%00', 400]]) {
    const resposta = await fetch(`${base}${url}`);
    assert.equal(resposta.status, status);
    await resposta.text();
  }
});

test('prévia entrega trechos da faixa para permitir buscar no áudio', async (t) => {
  const { server, port } = await startServer(0);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://localhost:${port}/projects/exemplo-casa/narracao.wav`;
  const inicio = await fetch(url, { headers: { Range: 'bytes=0-11' } });
  assert.equal(inicio.status, 206);
  assert.equal(inicio.headers.get('accept-ranges'), 'bytes');
  assert.match(inicio.headers.get('content-range'), /^bytes 0-11\/\d+$/);
  const wav = Buffer.from(await inicio.arrayBuffer());
  assert.equal(wav.length, 12);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8), 'WAVE');

  const cabecalho = await fetch(url, { method: 'HEAD' });
  const tamanho = Number(cabecalho.headers.get('content-length'));
  assert.equal(cabecalho.status, 200);
  assert.ok(tamanho > 12);
  assert.equal((await cabecalho.arrayBuffer()).byteLength, 0);
  const fim = await fetch(url, { headers: { Range: 'bytes=-12' } });
  assert.equal(fim.status, 206);
  assert.equal(fim.headers.get('content-range'), `bytes ${tamanho - 12}-${tamanho - 1}/${tamanho}`);
  assert.equal((await fim.arrayBuffer()).byteLength, 12);

  const fora = await fetch(url, { headers: { Range: `bytes=${tamanho}-` } });
  assert.equal(fora.status, 416);
  assert.equal(fora.headers.get('content-range'), `bytes */${tamanho}`);
  await fora.arrayBuffer();
});

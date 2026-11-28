import assert from 'node:assert/strict';
import test from 'node:test';
import puppeteer from 'puppeteer-core';
import { acharNavegador } from '../tools/navegador.mjs';
import { startServer } from '../tools/serve.mjs';

const W = 160;
const H = 284;
const projeto = 'projects/_câmera # %';
const arquivoPalavras = 'palavras # teste.json';
const arquivoAudio = 'áudio # teste.wav';
const cena = (inicio, fim, cor) => ({
  inicio,
  fim,
  objetos: [{ id: 'alvo', asset: 'forma', params: { tamanho: [2, 2, 2], cor } }],
  camera: { tipo: 'enquadrar', alvo: 'alvo', plano: 'medio', angulo: 5, elevacao: 1 },
});
const primeira = cena(0, 2, '#ef412b');
primeira.objetos[0].anim = { pos: [[0.35, [0, 0, 0]], [0.75, [3, 0, 0]]] };
primeira.elementos = [{ tipo: 'icone', icone: 'v', ancora: 'alvo' }];
Object.assign(primeira.camera, { movimento: 'aproximar', janela: [1, 1.6] });
const segunda = { ...cena(2, 4, '#2276ed'), transicao: { tipo: 'dissolver', duracao: 0.6 } };
const terceira = { ...cena(4, 6, '#f1b827'), transicao: 'varrer' };
const storyboard = {
  formato: { largura: W, altura: H, fps: 30 },
  duracao: 6,
  qualidade: 'basica',
  ambiente: { fundo: 'campo', decoracao: false, nuvens: false },
  audio: arquivoAudio,
  palavras: arquivoPalavras,
  legendas: { modo: 'palavra' },
  cenas: [primeira, segunda, terceira],
};
const palavras = [{ palavra: 'antes', inicio: 1.85, fim: 2 }, { palavra: 'depois', inicio: 2, fim: 2.16 }];

function wavSilencioso() {
  const dados = 16000; // Um segundo de PCM mono, 16 bits, 8 kHz.
  const wav = Buffer.alloc(44 + dados);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dados, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dados, 40);
  return wav;
}

async function servirProjeto(page, roteiro = storyboard) {
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const p = decodeURIComponent(new URL(request.url()).pathname);
    if (p === `/${projeto}/${arquivoAudio}`) {
      const wav = wavSilencioso();
      const inicio = /^bytes=(\d+)-$/.exec(request.headers().range || '');
      if (!inicio) return request.respond({ contentType: 'audio/wav', headers: { 'accept-ranges': 'bytes' }, body: wav });
      return request.respond({
        status: 206,
        contentType: 'audio/wav',
        headers: { 'accept-ranges': 'bytes', 'content-range': `bytes ${inicio[1]}-${wav.length - 1}/${wav.length}` },
        body: wav.subarray(Number(inicio[1])),
      });
    }
    const corpo = p === `/${projeto}/storyboard.json` ? roteiro : p === `/${projeto}/${arquivoPalavras}` ? palavras : null;
    return corpo ? request.respond({ contentType: 'application/json', body: JSON.stringify(corpo) }) : request.continue();
  });
}

async function amostrarPixels(page, screenshot) {
  return page.evaluate(async (png) => {
    const tela = document.getElementById('tela');
    const saida = document.querySelector('#transicao-saida canvas');
    const final = new Image();
    final.src = `data:image/png;base64,${png}`;
    await final.decode();
    const pixels = (fonte) => {
      const canvas = document.createElement('canvas');
      canvas.width = tela.width;
      canvas.height = tela.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(fonte, 0, 0);
      return [0.28, 0.36, 0.64, 0.72].flatMap((x) => [0.43, 0.47, 0.53, 0.57].map((y) => (
        Array.from(ctx.getImageData(Math.floor(x * tela.width), Math.floor(y * tela.height), 1, 1).data).slice(0, 3)
      )));
    };
    return { saida: pixels(saida), entrada: pixels(tela), composto: pixels(final) };
  }, screenshot);
}

test('player renderiza câmera, dissolução e varredura com tempos absolutos', { timeout: 60000 }, async (t) => {
  const executavel = acharNavegador();
  assert.ok(executavel, 'Chrome, Edge, Brave ou CHROME_PATH necessário para validar o player.');
  const { server, port } = await startServer(0);
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: executavel,
      headless: true,
      args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
      defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await servirProjeto(page);
    const busca = new URLSearchParams({ projeto, render: '1' });
    await page.goto(`http://localhost:${port}/engine/player.html?${busca}`);
    await page.waitForFunction('window.__pronto || window.__erro');
    assert.equal(await page.evaluate(() => window.__erro), undefined);

    const quadro = async (tempo) => {
      await page.evaluate((segundo) => window.renderAt(segundo), tempo);
      return page.screenshot({ encoding: 'base64', type: 'png' });
    };

    await t.test('segue anim.pos e respeita a janela do movimento', async () => {
      const posicaoMarcador = (tempo) => page.evaluate((segundo) => {
        window.renderAt(segundo);
        return Number.parseFloat(document.querySelector('#elementos .elemento').style.left);
      }, tempo);
      for (const tempo of [0.35, 0.6, 0.8]) assert.ok(Math.abs(await posicaoMarcador(tempo) - W / 2) < 0.1);
      assert.equal(await quadro(0.85), await quadro(0.99), 'câmera se movimentou antes da janela');
      assert.notEqual(await quadro(1), await quadro(1.6), 'aproximação não mudou o quadro');
      assert.equal(await quadro(1.6), await quadro(1.68), 'câmera continuou a aproximação após a janela');
    });

    await t.test('travelling relativo acompanha a posição do alvo sem alterar sua escala', async () => {
      const pagina = await browser.newPage();
      try {
        const roteiro = {
          formato: { largura: W, altura: H, fps: 30 }, duracao: 2, qualidade: 'basica',
          ambiente: { fundo: 'campo', decoracao: false, nuvens: false }, legendas: { ativo: false },
          cenas: [{ inicio: 0, fim: 2,
            objetos: [{ id: 'alvo', asset: 'forma', params: { tamanho: [1, 2, 1] }, anim: { pos: [[0, [0, 0, 0]], [2, [4, 0, 0]]] } }],
            elementos: [{ tipo: 'icone', icone: 'v', ancora: 'alvo', alturaRel: 0 }, { tipo: 'icone', icone: 'v', ancora: 'alvo', alturaRel: 1 }],
            camera: { tipo: 'travelling', referencia: 'alvo', de: { pos: [0, 3, 10], olha: 'alvo' }, para: { pos: [0, 3, 10], olha: 'alvo' } },
          }],
        };
        await servirProjeto(pagina, roteiro);
        await pagina.goto(`http://localhost:${port}/engine/player.html?${new URLSearchParams({ projeto, render: '1' })}`);
        await pagina.waitForFunction('window.__pronto || window.__erro');
        assert.equal(await pagina.evaluate(() => window.__erro), undefined);
        const dist = tempo => pagina.evaluate(t => {
          window.renderAt(t);
          const e = [...document.querySelectorAll('#elementos .elemento')];
          return Math.abs(parseFloat(e[0].style.top) - parseFloat(e[1].style.top));
        }, tempo);
        assert.ok(Math.abs(await dist(.1) - await dist(1.9)) < .1, 'a escala aparente mudou durante o acompanhamento');
      } finally { await pagina.close(); }
    });

    await t.test('horário noturno muda a iluminação e retorna ao dia ao buscar para trás', async () => {
      const pagina = await browser.newPage();
      try {
        const roteiro = {
          formato: { largura: W, altura: H, fps: 30 }, duracao: 2, qualidade: 'basica',
          ambiente: { fundo: 'campo', decoracao: false }, legendas: { ativo: false },
          cenas: [cena(0, 1, '#ef412b'), { ...cena(1, 2, '#ef412b'), ambiente: { horario: 'noite' } }],
        };
        await servirProjeto(pagina, roteiro);
        await pagina.goto(`http://localhost:${port}/engine/player.html?${new URLSearchParams({ projeto, render: '1' })}`);
        await pagina.waitForFunction('window.__pronto || window.__erro');
        const quadro = async t => { await pagina.evaluate(x => window.renderAt(x), t); return pagina.screenshot({ encoding: 'base64', type: 'png' }); };
        const dia = await quadro(.5), noite = await quadro(1.5), diaDeNovo = await quadro(.5);
        assert.notEqual(dia, noite);
        assert.equal(dia, diaDeNovo);
      } finally { await pagina.close(); }
    });

    await t.test('travelling relativo acompanha personagem e veículo em movimento', async () => {
      for (const kind of ['personagem', 'veiculo']) {
        const pagina = await browser.newPage();
        try {
          const mov = [{ de: 0, ate: 2, para: [4, 0], ...(kind === 'personagem' ? { clip: 'walk' } : {}) }];
          const entry = kind === 'personagem'
            ? { id: 'alvo', preset: 'construtor', pos: [0, 0], movimentos: mov }
            : { id: 'alvo', asset: 'carro_sedan', pos: [0, 0], movimentos: mov };
          const roteiro = {
            formato: { largura: W, altura: H, fps: 30 }, duracao: 2, qualidade: 'basica',
            ambiente: { fundo: 'campo', decoracao: false, nuvens: false }, legendas: { ativo: false },
            cenas: [{ inicio: 0, fim: 2, objetos: kind === 'veiculo' ? [entry] : [], personagens: kind === 'personagem' ? [entry] : [],
              elementos: [{ tipo: 'icone', icone: 'v', ancora: 'alvo', alturaRel: 0 }, { tipo: 'icone', icone: 'v', ancora: 'alvo', alturaRel: 1 }],
              camera: { tipo: 'travelling', referencia: 'alvo', de: { pos: [0, 3, 10], olha: 'alvo' }, para: { pos: [0, 3, 10], olha: 'alvo' } },
            }],
          };
          await servirProjeto(pagina, roteiro);
          await pagina.goto(`http://localhost:${port}/engine/player.html?${new URLSearchParams({ projeto, render: '1' })}`);
          await pagina.waitForFunction('window.__pronto || window.__erro');
          assert.equal(await pagina.evaluate(() => window.__erro), undefined);
          const dist = tempo => pagina.evaluate(t => {
            window.renderAt(t);
            const e = [...document.querySelectorAll('#elementos .elemento')];
            return Math.abs(parseFloat(e[0].style.top) - parseFloat(e[1].style.top));
          }, tempo);
          assert.ok(Math.abs(await dist(.1) - await dist(1.9)) < .1, `${kind} mudou de escala no acompanhamento`);
        } finally { await pagina.close(); }
      }
    });

    await t.test('compõe dois quadros na dissolução e preserva a legenda no corte', async () => {
      await quadro(1.95);
      assert.equal(await page.$eval('#legenda', (el) => el.textContent.trim()), 'antes');
      const quadroCentral = await quadro(2);
      assert.equal(await page.$eval('#legenda', (el) => el.textContent.trim()), 'depois');
      const { saida, entrada, composto } = await amostrarPixels(page, quadroCentral);
      let diferentes = 0;
      for (const [i, pixel] of composto.entries()) for (const [canal, valor] of pixel.entries()) {
        const de = saida[i][canal];
        const para = entrada[i][canal];
        if (Math.abs(de - para) < 20) continue;
        diferentes++;
        assert.ok(Math.abs(valor - (de + para) / 2) <= 3, `mistura fora do esperado no pixel ${i}, canal ${canal}`);
      }
      assert.ok(diferentes >= 10, 'os quadros de origem não diferiram o suficiente');
      await quadro(2.4);
      assert.ok(await page.$eval('#transicao-saida', (el) => el.hidden));
      assert.equal(await quadro(2), quadroCentral, 'buscar para trás alterou o quadro da dissolução');
    });

    await t.test('revela o plano de entrada à esquerda e mantém o de saída à direita', async () => {
      const { saida, entrada, composto } = await amostrarPixels(page, await quadro(4));
      for (const [i, pixel] of composto.entries()) {
        assert.deepEqual(pixel, (i < 8 ? entrada : saida)[i]);
      }
      assert.notDeepEqual(entrada, saida);
      await quadro(4.25);
      assert.ok(await page.$eval('#transicao-saida', (el) => el.hidden));
    });

    await t.test('prévia usa o tempo da faixa e continua quando termina o áudio', async () => {
      const previa = await browser.newPage();
      try {
        await previa.bringToFront();
        await servirProjeto(previa);
        await previa.evaluateOnNewDocument(() => {
          window.Audio = class extends window.Audio {
            constructor(src) {
              super(src);
              window.faixaTeste = this;
            }
          };
        });
        await previa.goto(`http://localhost:${port}/engine/player.html?${new URLSearchParams({ projeto })}`);
        await previa.waitForFunction('window.__pronto && window.faixaTeste.readyState >= 2');
        await previa.click('#tocar');
        await previa.waitForFunction('window.faixaTeste.currentTime > 0.05');
        await previa.evaluate(() => { window.faixaTeste.pause(); window.faixaTeste.currentTime = 0.42; });
        await previa.waitForFunction(`window.__erro || Number(document.getElementById('linha').value) === 70`, { timeout: 5000 }).catch(async (e) => {
          const estado = await previa.evaluate(() => ({ faixa: window.faixaTeste.currentTime, linha: document.getElementById('linha').value, botao: document.getElementById('tocar').textContent, visibilidade: document.visibilityState, erro: window.__erro }));
          throw new Error(`Prévia não acompanhou a faixa: ${JSON.stringify(estado)}`, { cause: e });
        });
        assert.equal(await previa.evaluate(() => window.__erro), undefined);
        await new Promise((resolve) => setTimeout(resolve, 200));
        assert.equal(await previa.$eval('#linha', (el) => Number(el.value)), 70);
        await previa.click('#tocar');
        await previa.click('#tocar');
        await previa.waitForFunction(`window.faixaTeste.ended && Number(document.getElementById('linha').value) > 185`);
        assert.equal(await previa.evaluate(() => window.__erro), undefined);
      } finally {
        await previa.close();
      }
    });
  } finally {
    try { await browser?.close(); }
    finally { await new Promise((resolve) => server.close(resolve)); }
  }
});

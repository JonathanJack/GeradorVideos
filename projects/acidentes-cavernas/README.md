# Documentário: acidentes em cavernas

Copie apenas os PNGs numerados dos ZIPs para `projects/floyd-collins/assets/geradas`, `projects/neil-moss/assets/geradas` e `projects/tham-luang/assets/geradas`. Preserve Nutty Putty. Não use os ZIPs antigos incompletos.

Os três roteiros estão escritos e os planos vinculados aos parágrafos. Não há narração nova no Git. O alinhamento exato acontece depois de gerar a voz. Alguns PNGs não foram selecionados por representarem cenas historicamente incorretas (Floyd 007; Tham 003, 008 e 012). As outras ilustrações são aproximações artísticas, não documentação.

Para baixar fontes reais: `node tools/stickman-documentos.mjs projects/floyd-collins` (repita para neil-moss e tham-luang). Depois rode `node tools/cavernas-validar.mjs`. Se uma cena documental não tiver imagem, corrija antes de gerar.

Após autorização para gastar créditos, gere as três vozes com tools/voz.mjs, que alinha automaticamente. Se necessário, alinhe Nutty Putty com tools/stickman-cenas-alinhar.mjs. Em seguida `node tools/cavernas-montar.mjs`, `npm run preview`, abra `http://localhost:5173/engine/player.html?projeto=projects/acidentes-cavernas`. O montador preserva as vozes, e só ajusta moderadamente o tempo de áudio/visual caso a duração bruta fique fora de 10:30–10:50. Requer FFmpeg. Se a diferença for grande, ele interrompe em vez de distorcer a voz.

Render: `node tools/render.mjs projects/acidentes-cavernas`.

## Aberturas cinematográficas

Com os quatro áudios principais prontos, rode `node tools/cavernas-aberturas.mjs` (usa a voz de cada capítulo e reaproveita as aberturas já válidas). Depois rode `node tools/cavernas-montar.mjs` e `npm run preview`. Há uma pausa de meio segundo entre capítulos, preservada mesmo se a velocidade dos áudios principais for ajustada. Os créditos das ilustrações ficam na documentação/descrição, não na tela.

Se uma cena ficar sem mídia, o player usa outra ilustração aprovada do mesmo capítulo, priorizando imagens ainda não utilizadas e cenas próximas. Não inclui os PNGs excluídos historicamente. Se todas as imagens de um capítulo estiverem ausentes ou ilegíveis, a montagem/player interrompe com diagnóstico, em vez de produzir um vídeo com telas de erro.

Exportação HD a 30 FPS: `node tools/render.mjs projects/acidentes-cavernas --720p`. Captura e codificação diretamente em 1280×720, sem reduzir FPS. Sem a opção, permanece a resolução original.

## Renderização rápida (recomendada para este documentário)

`node tools/render-rapido.mjs projects/acidentes-cavernas --720p --saida documentario.mp4`

Prepara as ilustrações, fotos, títulos e cartões uma vez no navegador, reutilizando a mesma seleção de mídia do player; FFmpeg gera zoom, fades, vídeo e áudio sem capturas por quadro. Usa 30 FPS e 720p por padrão. Para testar os primeiros 20 segundos, acrescente `--ate 20 --saida teste-rapido.mp4` (apenas uma opção --saida). Aceita `--fps 24` ou `--1080p`. O renderizador anterior permanece para vídeos 3D. Requer Chrome/Edge, FFmpeg e FFprobe; não utiliza ElevenLabs. Não há garantia de tempo em hardware específico.

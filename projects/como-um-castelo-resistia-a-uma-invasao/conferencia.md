# Conferência — Como um castelo resistia a uma invasão?

## Narração e sincronismo

ElevenLabs, voz **Jonas — Dynamic, Lively, Friendly**, ID exato `wTABSOIKENuRDeLiHYDF`, modelo `eleven_multilingual_v2`. Não houve substituição de voz. A configuração do pack ficou com esse ID.

São 153 palavras e 28 frases. As sete partes foram sintetizadas pelo gerador de voz existente do pack e montadas em janelas contínuas de 0–4, 4–15, 15–24, 24–28, 28–47, 47–52 e 52–60 segundos. Pequenos ajustes locais de ritmo preservam o tom; os tempos das palavras foram ajustados junto com o áudio. A cobertura dos tempos é de cem por cento.

Gancho, conclusão e pergunta final foram comparados com os textos solicitados e coincidem exatamente. A conclusão começa em 52,000 segundos durante o teste da defesa; a pergunta vai de 57,423 a 59,601 segundos no plano final. Isso permite manter a leitura clara e as pausas curtas sem concentrar todas as frases finais em apenas quatro segundos.

O WAV final tem sessenta segundos, 44.100 Hz, mono. Normalização de volume em duas passagens: −16,06 LUFS integrados e pico verdadeiro de −1,49 dBTP antes da codificação AAC. O áudio foi integralmente decodificado e os textos e tempos foram conferidos de forma independente. A revisão de áudio nesta sessão foi técnica, sem escuta subjetiva pelo agente.

A chave foi lida apenas do `.env` e usada na autenticação da ElevenLabs. Não foi exibida nem copiada para outro arquivo. O gerador conferiu que o conteúdo do `.env` permaneceu idêntico antes e depois da produção da voz.

## Storyboard e revisão visual

Dezesseis cenas, sessenta segundos, 1080 × 1920, trinta quadros por segundo. Sequência: castelo inicial → construção baixa e vulnerável → invasão → retorno visível → fosso, ponte, muralhas, torres e arqueiros → mesmo ataque bloqueado → tropa se afasta.

Os quatro títulos são exatamente os autorizados. Não há legendas automáticas, setas, rótulos adicionais ou pergunta escrita na tela. A pergunta final é falada e aparece no comentário fixado em `postagem.md`.

Foram gerados e examinados dois quadros por cena, em três rodadas. A revisão corrigiu o enquadramento da tropa e da torre de cerco, o empilhamento de fiadas, o reaparecimento indevido de paredes, o fechamento lateral do portão e a profundidade do fosso. As mesmas duas escadas, a torre de cerco e o aríete aparecem nos dois ataques. Os arqueiros permanecem até o final.

O fosso tem lacunas reais entre formas de terreno, barrancos e lâmina de água abaixo do nível do chão. A ponte gira sobre uma dobradiça por rotação nativa, em vez de deslizar. O retorno mostra tropas e equipamentos retrocedendo, escadas abaixando, o portão se recompondo e as fiadas desaparecendo em ordem inversa.

A prévia de sessenta segundos foi concluída em 540 × 960, 24 fps, H.264 com AAC. Quadros extraídos em 24,42, 25,79 e 27,58 segundos confirmam o retorno; quadros em 49,71, 50,71 e 51,79 segundos confirmam a ponte passando de aberta a erguida. A sequência está em `render/checagem-movimento.png`.

O validador do pack terminou com zero erros. Os avisos de contagem de objetos decorrem da composição medieval com formas do catálogo. O aviso sobre a pergunta final escrita foi mantido por causa da restrição explícita aos quatro títulos. Cada cena tem pelo menos dois tipos de animação conforme o validador; a revisão visual também conferiu deslocamento, transformação, fluxo ou reação nas cenas.

## Recursos e fontes

Castelo, torre de cerco, escadas, aríete, guindaste de madeira, ponte e arcos são composições de `forma` e `tubo`; personagens, carrinhos, vegetação, materiais e fluxos vêm do catálogo. Não houve alterações em `engine/` ou `assets/`, criação de motor ou renderização 3D fora do pack. O recurso defeituoso `anim.pos` foi evitado.

É uma demonstração hipotética, com construção e retorno acelerados. As fontes e as ressalvas históricas estão em `fontes.md` e `ideia.md`, incluindo a existência de fossos secos e os limites de qualquer defesa. Nenhuma batalha específica é representada.

A capa foi capturada em 50,7 segundos, em 1080 × 1920, com o título autorizado “Agora tente passar”; foi aberta e conferida. O texto de postagem está pronto em `postagem.md`.

## Exportação concluída

`render/video.mp4`: H.264, 1080 × 1920, 30 fps, 1.800 quadros, 60,000 segundos, áudio AAC mono a 44.100 Hz, 44.868.504 bytes. A decodificação integral de vídeo e áudio pelo FFmpeg terminou sem erros. Os dados estão em `render/verificacao-final.json`.

O quadro de 58,5 segundos extraído do MP4 final foi aberto e conferido: castelo completo, fosso com água, ponte erguida, arqueiros no alto e tropa se retirando. Não há legenda automática ou texto adicional. Os requisitos de formato, continuidade, voz e textos foram conferidos em `checagem-requisitos.json`.

Entregas: `render/video.mp4`, `render/previa.mp4`, `render/capa.png` e `postagem.md`.

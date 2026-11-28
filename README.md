# Gerador de vídeos 3D · Sobrevivência em casa

Abra o Codex em `G:\Ia\Gerador videos`. Para iniciar, envie **Leia PROMPT.md e AGENTE.md. Faça um episódio de 50 segundos sobre [tema], em modo automático.** Ao enviar um roteiro pronto, cole-o depois dessa frase. Para acompanhar uma sinopse antes de produzir, peça o modo com aprovação.

## Instalação e arquivos

O pack requer Node.js 22.12.0 ou mais recente, FFmpeg com `ffprobe` e Chrome, Edge ou Brave. Rode `npm install` na pasta do gerador na primeira instalação. O provedor de voz principal é ElevenLabs, com a chave no arquivo local `.env`, conforme `.env.example`. Kokoro e Whisper são uma opção local para perfis que precisam gerar voz sem usar a API.

| Arquivo ou pasta | Uso |
|---|---|
| PROMPT.md | Pedido reutilizável e direção do canal. Define voz, escrita, ritmo, enquadramento e revisão. |
| AGENTE.md | Procedimento de produção que o agente deve consultar na pasta do pack. |
| AGENTS.md e .agents/skills/ | Regras de manutenção e habilidades locais de direção e validação audiovisual para Codex. |
| tools/voz.mjs e docs/voz.md | Geração de voz e tempos das palavras. Consulte o perfil e o provedor ativo com `node tools/voz.mjs status`. |
| docs/storyboard.md e docs/processos.md | Estrutura do storyboard.json e maneiras de representar processos com animação. |
| docs/auditoria.md | Diagnóstico do gerador, referências oficiais consultadas e escopo das verificações. |
| assets/, catalog/ e preview/ | Personagens, movimentos, objetos e prévia do catálogo. Interiores podem exigir composição com os itens disponíveis. |
| engine/ e tools/render.mjs | Avaliação do storyboard ao longo do tempo e renderização dos quadros e do MP4. |
| projects/exemplo-casa/ e projects/exemplo-asfalto/ | Projetos completos para consultar estrutura, narração e cenas. |

## Fluxo de um episódio

1. **Roteiro.** Defina o que a pessoa percebe no primeiro quadro e como o último plano responde à pergunta. O canal usa como referência a progressão da casa contra tsunami: o resultado de uma tentativa dá motivo à próxima.
2. **Voz.** Gere a locução com a voz do canal indicada no PROMPT.md. Em produção com agente, autorize o uso de créditos antes de gerar. Guarde o áudio junto dos tempos e reutilize essa tomada ao ajustar câmera, efeitos ou geometria.
3. **Storyboard.** Posicione cada momento importante em relação à palavra falada. Use [o formato do storyboard](docs/storyboard.md) para associar frases a cenas, escolher movimentos de câmera e transições, ou programar música e efeitos em arquivos separados.
4. **Revisão.** Valide o storyboard, confira os quadros e examine o mecanismo principal no MP4. Compare o primeiro e o último teste pelo mesmo ângulo quando o público precisar perceber uma diferença pequena.
5. **Entrega.** Salve os arquivos de cada episódio em sua pasta. A duração real acompanha a locução. O pack também prevê capa e texto de postagem.

## Comandos do pack

Execute na raiz da pasta. Substitua <nome> pela pasta real do projeto.

```bash
npm install
npm run preview
npm run novo -- "Título do vídeo"
npm run validar -- projects/<nome>
npm run render -- projects/<nome> --quadros
npm run render -- projects/<nome>
npm run render -- projects/<nome> --legendas
npm run check
npm test
npm run test:video
npm run empacotar
```

A prévia do catálogo fica em `http://localhost:5173`. Para voz local, use `npm run voz -- diagnostico` e consulte a [configuração de Kokoro e Whisper](docs/voz.md). `npm run test:video` usa mídia local para testar a exportação. `--legendas` grava também um SRT ao lado do MP4.

## Quando o vídeo ficar arrastado

| Sintoma no MP4 | Como localizar a causa | Primeiro ajuste |
|---|---|---|
| A voz soa como leitura, mesmo sem pausas longas | Ouça dois trechos da locução isolada. A ênfase muda entre o erro e a descoberta? | Reescreva a virada como fala espontânea. Se a voz continuar plana, compare um trecho curto com outra configuração expressiva suportada pelo modelo. |
| A narração parece recomeçar a cada corte | Compare o fim e o início das palavras na faixa de voz com as trocas de plano. A chuva pode mascarar a pausa na faixa mixada. | Mantenha uma locução contínua e deixe a frase atravessar o corte. |
| Há movimento na tela, mas a ação parece parada | Observe só a peça que deveria mudar. Veja se o movimento vem apenas da chuva de fundo ou da câmera. | Anime o contato, o deslocamento e a resposta da peça. Se o storyboard pedir o gesto e ele não aparecer, confira o suporte no motor. |
| A água parece uma fila de bolinhas | Veja de lado o que sai da lona e o que chega ao balde. | Verifique se o motor representa um filete contínuo. Use um recurso suportado e sincronize a vazão com a redução da poça. Se só houver gotas, enquadre o nível subindo para provar a coleta. |
| O resultado passa despercebido | Reduza o último quadro ao tamanho de um celular. O que mudou fica legível? | Aproxime o último plano e dê uma referência fixa, como uma marca dentro do balde. |

Os comandos e o catálogo acima vêm do README original do pack. A direção do canal e as verificações editoriais foram adaptadas para estes episódios. Confira modelo, parâmetros de voz e animações disponíveis na instalação local.

## Referências de direção

- ElevenLabs, escrita, ritmo e pontuação da locução. [Guia de boas práticas](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)
- ElevenLabs, contexto e interpretação emocional. [Como produzir emoções](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-to-produce-emotions)
- Adobe, continuidade de áudio entre planos. [Cortes J e L](https://helpx.adobe.com/br/premiere/desktop/edit-projects/trim-clips/perform-j-cuts-and-l-cuts.html)
- Adobe, antecipação, encenação e tempo de movimento. [Princípios de animação](https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html)
- Google Cloud, exemplos de direção de câmera e ação em prompts de vídeo. A estrutura foi adaptada ao storyboard local. [Guia de prompting de vídeo](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1)

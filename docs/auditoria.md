# Auditoria do gerador audiovisual

## Arquitetura e escopo

O storyboard JSON descreve cenas e eventos em segundos absolutos. O player em `engine/` usa Three.js para avaliar cada quadro. Puppeteer captura a imagem no navegador e FFmpeg codifica o MP4. A voz principal vem do ElevenLabs com alinhamento por caractere. Os scripts Python canônicos em `tools/voz/py/` servem à alternativa Kokoro e Whisper. Os mixers Python em `projects/*/som/`, a síntese de efeitos em `projects/castelo-ganhar-tempo/author/` e a cópia em `.tools/` são ferramentas de projetos específicos.

A leitura incluiu `README.md`, `PROMPT.md`, `AGENTE.md`, as referências de storyboard e voz, as configurações de canal e voz sem acessar credenciais, os scripts canônicos de renderização, validação e voz e exemplos de produções locais. A instalação auditada tinha Node.js 24.18.0, Python 3.11.9 e FFmpeg/ffprobe 8.1. O `npm run check` original completou a verificação estática de nove storyboards, onze personagens, vinte animações, 57 assets de cenário e 120 variantes.

## Diagnóstico inicial

| Área | Observação | Mudança no pipeline |
|---|---|---|
| Câmera e enquadramento | Planos automáticos sem parâmetros de movimento mantinham a mesma distância e o mesmo ângulo. `deriva` e `aproxima` tinham curvas distintas e operavam pela cena inteira. A mira considerava `movimentos`, mas podia perder alvos deslocados por `anim.pos` ou `anim.oscila`. | Presets explícitos, janela de movimento, curva configurável e rastreamento de alvos animados. `fixa` permanece disponível para gestos que precisam de quadro estável. |
| Transições | `corte` trocava a cena imediatamente. `flash` e `fade` desenhavam uma camada sobre a cena nova. O player exibia uma cena 3D de cada vez. | Dissolvência e varredura entre as imagens dos dois planos mantêm os tempos editoriais. Os efeitos clássicos continuam aceitos. |
| Ritmo e sincronização | O validador checava continuidade e duração das cenas. As frases tinham seus tempos medidos, mas não havia vínculo verificável com os planos. A prévia interativa usava relógios independentes para a cena e a faixa sonora. | `cenas[].frases` associa trechos de fala e permite apontar possíveis cortes fora do ritmo. A prévia acompanha o relógio da faixa de áudio durante a reprodução. O editor mantém controle dos tempos e de cortes intencionais durante a fala. |
| Legendas | O texto já vinha de `palavras.json`, mas a palavra destacada podia permanecer ativa depois do seu fim. Não havia SRT na exportação padrão. | Destaque limitado ao intervalo falado e SRT opcional para o vídeo inteiro ou trechos. O SRT usa o mesmo arquivo de tempos das legendas na imagem. |
| Voz | O perfil ativo já selecionava ElevenLabs. Uma pasta nova sem `config/voz.json` exigia escolher um provedor, e instalar Kokoro podia substituir a seleção ativa. Os tempos do ElevenLabs vinham do alinhamento de caracteres. | ElevenLabs como padrão sem perfil, seleção por execução e instalação local independente da ativação. A geração de teste e a entrega de MP4 podem usar arquivos locais em fases independentes. |
| Mixagem | O render carregava uma única faixa em `audio`. Episódios com diálogos, música e efeitos precisavam produzir uma mistura final antes de renderizar. | O FFmpeg aceita faixas separadas e efeitos com início absoluto, prioriza voz diante da música e limita picos. O campo `audio` também aceita a trilha final dos projetos anteriores. |
| Exportação | O render podia avisar que o áudio estava ausente e ainda assim gerar vídeo mudo. O FFmpeg escrevia diretamente no arquivo de saída. As verificações do pack não decodificavam um MP4 real. | Mensagens de falha com contexto, preservação da saída anterior se a codificação falhar e testes locais de codificação e decodificação. |
| Prévia local | O servidor estático aceitava conexões de outras interfaces e validava caminhos apenas por prefixo. As trilhas eram entregues sem intervalos de bytes para a navegação do player. | A prévia usa loopback, confere os caminhos reais antes de servir arquivos e permite buscar trechos de mídia no navegador. As correções foram testadas com arquivos públicos e um nome fictício de credencial. |
| Documentação | A identidade genérica em `config/canal.json` descrevia voz local, enquanto o perfil efetivo e o `PROMPT.md` selecionavam ElevenLabs. `AGENTS.md` encaminhava para o fluxo de criação, mas não orientava mudanças de engenharia. O pack declarava Node.js 18 como mínimo e a versão instalada do Puppeteer exige 22.12.0. | O guia de voz diferencia identidade editorial de seleção no CLI. A raiz documenta manutenção, testes, requisitos e as habilidades do Codex específicas desta pasta. |

Os exemplos antigos usam arquivos com nomes variados, arquivos de áudio já mixados e referências relativas a pastas superiores em storyboards aninhados. Essas são entradas válidas a preservar. O histórico também tem configurações que desativam a legenda gravada, uma escolha editorial legítima.

A distribuição por `npm run empacotar` tem filtros para `.env`, perfis ativos, dependências e renders da árvore de projetos. A inspeção do filtro mostra que arquivos locais como `.tools/`, versões antigas do pack e amostras em `teste-vozes/` podem entrar no ZIP. A geração do ZIP está fora da prova de render.

## Referências oficiais consultadas

- O Codex lê instruções da pasta em `AGENTS.md` e descobre habilidades locais em `.agents/skills/`. As regras da raiz são curtas e as habilidades carregam fluxos específicos. [Instruções com AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [Habilidades locais do Codex](https://learn.chatgpt.com/docs/build-skills)
- A documentação do Remotion descreve interpolação por quadro com limites e a diferença entre sobrepor dois planos e aplicar um efeito sobre um corte. Esses princípios orientam a avaliação da câmera e da transição no player do pack, com a duração original do storyboard. [Interpolação](https://www.remotion.dev/docs/interpolate), [Transições](https://www.remotion.dev/docs/transitions/transitionseries)
- O FFmpeg fornece filtros de mistura, controle de ganho por outra faixa, atraso de efeitos e limitação de pico. O ffprobe informa metadados de trilhas e contêiner em JSON. [Filtros do FFmpeg](https://ffmpeg.org/ffmpeg-filters.html), [ffprobe](https://ffmpeg.org/ffprobe.html)
- O MoviePy documenta composição de clipes e áudio por posição absoluta, ganho e sobreposição. A mesma organização de tempo se aplica às faixas do storyboard que já são processadas pelo FFmpeg. [Composição no MoviePy](https://zulko.github.io/moviepy/user_guide/compositing.html)
- A API ElevenLabs retorna o MP3 junto de um alinhamento por caractere. O pack usa esse alinhamento para calcular os intervalos das palavras e das frases. [Síntese com marcação de tempo](https://elevenlabs.io/docs/pt/api-reference/text-to-speech/convert-with-timestamps)

## Critérios de aceitação

- **Técnicos.** Execute `npm run check`, `npm test`, `npm run test:video` e o validador no projeto. Confira tamanho, FPS, duração, trilhas, contêiner, leitura de todos os quadros, transição em amostras de imagem e marcação das legendas. Um teste com mídia salva pode verificar a exportação sem consumir créditos.
- **Artísticos.** Assista ao trecho principal em velocidade normal quando houver reprodução. Observe foco e estabilidade da câmera, leitura do gesto, continuidade entre os planos, hora do efeito sonoro, ritmo e inteligibilidade da fala. Uma sequência de quadros ajuda na revisão visual com alcance limitado para julgar ritmo e fluidez.

As duas habilidades passaram em `quick_validate.py`. A conferência de 11 arquivos Markdown encontrou todos os destinos de links locais. A análise de sintaxe com `ast.parse` passou em oito scripts Python canônicos e auxiliares, sem executar a síntese ou baixar modelos.

## Resultado da demonstração local

O projeto `_demo-auditoria` reaproveita um recorte da voz de `exemplo-casa` e os tempos correspondentes. Mostra, em dois planos, a fundação e a subida dos pilares. A trilha local e os efeitos são montados pelo FFmpeg no render. O validador concluiu sem erros ou avisos.

O primeiro teste de exportação identificou sinalização `yuvj420p` no MP4 gerado a partir de capturas JPEG. A codificação passou a converter explicitamente a faixa completa da captura para a faixa limitada de `yuv420p`.

- **Arquivo exportado.** O `ffprobe -count_frames` confirmou H.264 com 270 quadros em 1080 × 1920 a 30 FPS. O vídeo e o áudio AAC estéreo de 48 kHz têm 9,000 s. O FFmpeg decodificou as duas trilhas até o fim com código 0. O SRT contém 13 blocos no intervalo de 0,120 a 8,340 s. [MP4](../projects/_demo-auditoria/render/video.mp4), [SRT](../projects/_demo-auditoria/render/video.srt)
- **Revisão por quadros.** A primeira revisão encontrou bordas apertadas e um personagem cortado. Após ajuste do enquadramento e adição de uma casa ao fundo, os dois planos mostram a ação com contexto. A amostra intermediária do MP4 mostra os dois planos sobrepostos a 4,63 s, dentro da dissolvência de 0,34 s. Ela ocorre na pausa entre as frases. A pergunta final fica legível acima da fundação e dos pilares. [Cenas](../projects/_demo-auditoria/render/conferencia-cenas.png), [Dissolvência](../projects/_demo-auditoria/render/conferencia-dissolvencia.png), [Desfecho](../projects/_demo-auditoria/render/conferencia-desfecho.png)
- **Alcance.** A integração ElevenLabs foi testada com resposta simulada. Kokoro e Whisper geraram uma amostra local de 4,02 s com 11 palavras e cobertura de 100%. A demonstração reutilizou locução salva. A conferência visual por quadros avalia o enquadramento e a composição da transição. Nível percebido, fluidez e ritmo em reprodução contínua pedem avaliação de escuta e reprodução.

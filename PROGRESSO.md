# Progresso do gerador

Atualizado em 22/11/2026. Esta revisão não alterou o código do gerador, não instalou dependências e não realizou chamadas pagas.

## Estado e histórico

A pasta não contém um repositório Git acessível: `git status` e `git diff` falharam com “not a git repository”. Portanto, não foi possível identificar arquivos alterados ou novos não rastreados, nem atribuir com segurança as melhorias a uma mudança específica. Não havia `PROGRESSO.md` na raiz. `AGENTS.md`, `AGENTE.md`, `PROMPT.md` e `docs/auditoria.md` foram consultados.

A auditoria existente e os testes identificam no estado atual: movimentos e rastreamento de câmera; dissolvência e varredura com tempos absolutos; associação de cenas a frases; legendas por tempo e SRT opcional; mixagem de voz, música e efeitos; proteção da exportação anterior em caso de falha; e prévia local com navegação por trechos de mídia. A auditoria registra também uma demonstração anterior com áudio local. A ausência de histórico Git impede confirmar quais dessas capacidades foram introduzidas no trabalho anterior.

ElevenLabs permanece como provedor principal: `config/voz.json` o seleciona e `provedorNarracao` o usa como padrão quando não há escolha; Kokoro pode ser escolhido explicitamente. A integração foi exercitada por resposta simulada, sem síntese paga nesta revisão.

## Verificações desta etapa

- `npm test`: passou, 16 testes, nenhuma falha ou teste ignorado.
- `npm run check`: passou; verificou personagens, animações, assets e storyboards existentes.
- `npm run test:video`: passou, 6 testes, nenhuma falha ou teste ignorado. Usou navegador, FFmpeg e ffprobe locais; verificou player, transições, exportação e decodificação de MP4 e SRT com mídia sintética.
- Ambiente observado: Node.js 24.18.0, navegador, FFmpeg e ffprobe disponíveis.

## Pendências priorizadas

1. Recuperar ou identificar o repositório e a referência anterior, caso existam, para conferir o diff e os arquivos não rastreados sem substituir o estado atual.
2. Revisar os filtros de `npm run empacotar`: a auditoria aponta que `.tools/`, versões antigas do pack e amostras em `teste-vozes/` podem entrar no ZIP. Não gerar ou compartilhar pacote antes de verificar seu conteúdo.
3. Quando houver uma mudança audiovisual ou uma entrega concreta, validar o projeto e revisar o MP4 em reprodução: legibilidade, ritmo, continuidade e inteligibilidade separadamente. Os testes automatizados desta etapa não substituem essa revisão; a auditoria anterior aponta que fluidez e nível percebido ainda pedem escuta e reprodução.
4. A síntese real do ElevenLabs não foi verificada nesta etapa; qualquer teste que consuma créditos depende de autorização prévia.

## Revisão audiovisual — coleta de água, 22/11/2026

### Arquivos analisados

- Projeto principal: `projects/a-torneira-secou-v2/`, a versão mais recente localizada do episódio de coleta de chuva. MP4 existente: `render/video.mp4`; nenhum vídeo novo foi renderizado.
- `storyboard.json`, `narracao.txt`, `frases.json`, `palavras.json`, `voz.json`, `trilha.wav`, `narracao.mp3`, `som/montagem.json` e referências de efeitos em `som/`. A faixa usada pelo storyboard é `trilha.wav`; a montagem documenta narração, chuva e efeitos, sem música identificada na lista.
- Foram extraídos do MP4 57 quadros, incluindo o meio das 17 cenas, amostras antes e depois de cada corte e amostras adicionais da ação principal e do final, em `projects/a-torneira-secou-v2/render/analise-mp4-20261122-232746/`. `indice.txt` associa arquivos a tempos; `contato-01.jpg` a `contato-03.jpg` reúnem as amostras. As três folhas foram inspecionadas visualmente.

### Resultados e observações confirmadas

- FFprobe: 1080 × 1920, 30 fps, H.264, 1.545 quadros, 51,5 s, áudio AAC estéreo a 48 kHz com 51,5 s. FFmpeg decodificou vídeo e áudio até o fim sem erro. A faixa de voz original tem 50,991 s. A sinalização do vídeo é `yuvj420p` em faixa completa; compatibilidade de cor em aparelhos específicos não foi testada.
- `blackdetect` (mínimo 0,2 s) e `freezedetect` (mínimo 1 s, limiar -45 dB) não apontaram intervalos; isso não exclui defeitos mais curtos ou mascarados pela chuva. As amostras vistas não mostram tela preta.
- As legendas estão desativadas no storyboard, não há faixa de legenda no MP4 nem SRT encontrado no render. O título inicial aparece nas amostras; não se trata de legenda da narração. `palavras.json` e `frases.json` existem, mas sincronização e legibilidade de legendas efetivas não são avaliáveis neste MP4. Os tempos das frases terminam em 50,991 s, compatíveis com a duração da narração; isso não prova alinhamento palavra por palavra.
- Os quadros mostram mudança de posição do morador e balde, chuva, lona e poça; entre 29 e 41 s, o personagem altera a ponta e surge o escoamento. O close final mostra água entrando no balde. Esses quadros comprovam mudanças entre instantes, não a fluidez nem cada gesto em tempo real. A sequência geral corresponde aos tempos registrados das frases, sem comprovar sincronismo preciso da fala.
- São 17 cenas, com cortes previstos e câmeras majoritariamente em travelling. A cena 13 ocupa 28,99–41,61 s (12,62 s): nela o plano se mantém semelhante por muito tempo, embora a ação e a água mudem. O plano final aproxima bastante o balde e aos 51,4 s a borda está parcialmente cortada; a passagem do nível por uma marca interna não é claramente demonstrada nessa amostra.
- `node tools/validar.mjs projects/a-torneira-secou-v2`: sem erros, 469 avisos, muitos sobre fluxos que extrapolam cenas e grande quantidade de objetos; também aponta ausência de pergunta final. Os avisos não são, por si só, prova de falha visual.
- O volume medido da mixagem final foi -19,3 dB médio e -1,7 dB de pico de amostra. O arquivo de montagem registra efeitos de gotas, lona e jato em tempos específicos; essas medições não comprovam inteligibilidade nem o sincronismo sonoro percebido.

### Suspeitas e revisão humana

- Assistir em velocidade normal, sobretudo 28,99–41,61 s: verificar se o gesto de soltar, baixar e puxar a ponta é claro, se a poça parece se deslocar e se a duração do plano mantém o interesse. Quadros isolados não resolvem essas questões.
- Ouvir a mixagem em celular e fones: conferir voz sobre chuva, equilíbrio do jato e coincidência de impactos e movimentos. Não houve escuta nem reprodução contínua nesta análise.
- Rever o final em tela de celular: o close e o fluxo são visíveis, mas a marca de nível e a comparação antes/depois podem não ser suficientemente claras. Verificar também continuidade dos cortes e legibilidade do título em reprodução.

### Melhorias recomendadas por prioridade

1. Se a revisão humana confirmar baixa clareza, dar mais destaque à relação mão → ponta da lona → poça → saída, preservando a tomada de voz e seus tempos.
2. Tornar o resultado final e a marca do nível reconhecíveis no enquadramento, com comparação visual explícita antes/depois quando adequada.
3. Avaliar o ritmo do plano de 12,62 s e inserir variação de enquadramento apenas se a reprodução demonstrar perda de atenção ou gesto pouco legível.
4. Se legendas forem desejadas para esta entrega, gerar e revisar legendas com os tempos da tomada existente; a ausência atual é uma opção configurada, não um defeito automático.
5. Revisar separadamente os avisos do validador e o custo de cenas com muitos objetos; distinguir fluxos intencionalmente contínuos de problemas reais.

### Limitações e testes

Os testes automatizados da etapa anterior passaram: 16 em `npm test` e 6 em `npm run test:video`, além de `npm run check`. Nesta etapa foram executados o validador do projeto, FFprobe, decodificação integral e detectores locais; os testes de regressão não foram repetidos. Sem audição ou reprodução contínua, ritmo, inteligibilidade, sincronização exata e falhas sutis permanecem sujeitos a revisão humana. Nenhuma dependência foi instalada e nenhuma chamada paga foi feita.

## Foguete de água experimental — 23/11/2026

Projeto novo em `projects/foguete-de-agua-experimental/`. Storyboard de nove cenas e 63 s com tempos provisórios, roteiro de locução em português e prévia em 540 × 960, 24 fps. O storyboard mantém especificação final de 1080 × 1920, 30 fps; nenhuma renderização final foi feita. O áudio provisório é silêncio com efeitos reaproveitados de `a-torneira-secou-v2/som`; não houve síntese ElevenLabs, nem timestamps de voz inventados ou legendas.

A composição usa personagens e formas do catálogo, sem assets de código novos nem alterações no motor. O storyboard anima queda e troca da estrutura e ponta, vento, deslocamento de caixas, um indicador de estabilidade, salto curto, contagem, subida com água e câmera, e comemoração por `cheer`. As imagens amostradas da primeira prévia mostram deslocamento e queda, troca da forma da ponta e subida do foguete. A inspeção foi feita por quadros, sem audição ou reprodução contínua; efeitos e ritmo ainda não estão validados perceptivamente.

Problemas confirmados na primeira prévia: peças do foguete se separam durante rotações; ele flutua sem contato crível com as mãos; o ajuste de equilíbrio não se explica visualmente, o painel não demonstra trajetória completa, e a queda sobre caixas não mostra contato convincente. A preparação carece de área protegida visível. Não há abraço, dança, tropeço ou reação de mãos na cabeça implementados; o catálogo não oferece clips específicos, e o `cheer` não substitui essas ações. O plano aberto não mostra claramente o foguete no céu. O vídeo não cumpre ainda todos os requisitos e não está pronto para renderização final.

Validação do storyboard: sem erros, três avisos (textos, duração média de sete segundos e pergunta final ausente). `npm test`: 16 aprovados; `npm run check`: aprovado; `npm run test:video`: seis aprovados. A primeira prévia foi decodificada integralmente; uma segunda exportação corrige acentuação no texto. A versão real de voz poderá alterar a duração: alinhar cortes e legendas somente aos tempos retornados pela síntese autorizada.

Próximos passos: revisar a segunda prévia; resolver a integridade da composição animada, encenação das cinco falhas e correções, contato dos personagens, área protegida e trajetória; definir solução para abraço/dança e confirmar sua viabilidade no motor; depois obter autorização antes de consumir créditos ElevenLabs, alinhar áudio, efeitos e legendas, revisar em reprodução e escuta e só então considerar a exportação final. Cópia anterior de `PROGRESSO.md` preservada na pasta do projeto por ausência de Git.

A segunda prévia foi exportada e decodificada sem erros; FFprobe confirmou H.264 540 × 960 a 24 fps e AAC, ambos com 63 s. O quadro aos 26 s confirma a acentuação corrigida e mantém visível a falha de peças separadas. As demais amostras do painel `amostras-previa/contato.jpg` vêm da primeira exportação e servem à análise das ações, não à revisão da grafia corrigida. A segunda prévia não foi assistida nem ouvida continuamente.

## Foguete de água experimental V2 — trabalho em andamento

Projeto separado `projects/foguete-de-agua-experimental-v2`; a V1 foi preservada. Antes das alterações, cópias dos arquivos compartilhados modificados foram guardadas em `backup-compartilhado/` no projeto novo. O asset `foguete_agua` foi registrado no catálogo com variantes e montagem por etapas; seu corpo, ponta e aletas compartilham a hierarquia de transformação. Dois testes específicos passaram. O storyboard usa nove cenas de 63 s provisórios; valida sem erros e com três avisos de qualidade. `npm test` (16) e `npm run check` passaram. A prévia está em renderização; a voz continua pendente de autorização para ElevenLabs, sem timestamps inventados.

A prévia V2 foi exportada e decodificada sem erros. Foram examinados 35 quadros do MP4, inclusive montagem, quedas e decolagem: o foguete acompanha a rotação como conjunto, com separação intencional dos componentes apenas durante montagem. As mãos não apresentam contato convincente; o indicador de equilíbrio e o painel são simplificados, a comparação de formato ocorre sequencialmente, e a subida permanece sobre o campo em vez de um plano aberto do céu. Abraço e dança não foram implementados. Não foi feita revisão em reprodução contínua ou escuta. `npm run test:video` passou (6 testes); o render final está em andamento.

### Entrega técnica V2

`render/video.mp4` foi exportado em 1080 × 1920, 30 fps, 63 s, H.264 `yuv420p`, 1.890 quadros, AAC estéreo 48 kHz; FFmpeg decodificou vídeo e áudio integralmente sem erros. `render/previa.mp4` contém a prévia. Foram extraídos 28 quadros do MP4 final em `render/quadros-mp4-final/` e inspecionada a folha `contato.jpg`; as amostras mostram corpo, ponta e aletas juntos na queda e no lançamento, exceto a separação prevista na etapa de montagem.

O `npm test` passou com 18 testes, incluindo os dois testes novos da hierarquia e montagem do foguete; `npm run check` e `npm run test:video` passaram. O storyboard validou sem erros, com três avisos editoriais. O asset foi adicionado ao catálogo e o teste incluído no comando padrão; também foi feito backup do `package.json` antes da alteração. Sem voz nem timestamps reais, o arquivo usa silêncio como base e efeitos locais provisórios; não há legendas. Não houve chamada paga.

A entrega é uma versão técnica renderizada, ainda com pendências artísticas: contatos de mãos não foram comprovados, a troca de versões é parcialmente abrupta, o marcador de equilíbrio e a trajetória do painel são esquemáticos, o salto ao céu permanece enquadrado sobre o campo, e abraço e dança não estão implementados. A revisão usou imagens extraídas, sem escuta nem reprodução contínua; a avaliação de ritmo, inteligibilidade e sincronização sonora fica pendente. Para a próxima etapa, rever a encenação e, com autorização para créditos, gerar a voz ElevenLabs e ajustar tempos, mixagem e legendas à tomada real.

## Narração ElevenLabs da V2 — 23/11/2026

O criador autorizou expressamente até 5.000 créditos. O perfil usa `eleven_multilingual_v2`, com a voz masculina brasileira configurada. O texto normalizado tem 711 caracteres; a estimativa para uma síntese é de cerca de 711 créditos, conforme a tarifação pública para Multilingual v2. Uma única chamada gerou 50,76 s de narração com cobertura de alinhamento de 100% e 122 palavras. A cobrança exata não foi consultada. A integração empregou pontuação natural e configurações existentes, sem tags expressivas de modelos diferentes.

A versão anterior do MP4 e storyboard foi preservada em `projects/foguete-de-agua-experimental-v2/backup-antes-narracao-20261123/`. Os nove cortes foram ajustados aos intervalos entre frases; contagens e decolagem usam tempos retornados pela voz. As legendas usam `palavras.json`; efeitos locais foram reposicionados e uma base instrumental sintética local foi adicionada. `npm test` passou com 18 testes; `npm run check` passou; a validação do projeto não apresentou erros e emitiu quatro avisos editoriais. O render narrado está em andamento.

O render narrado foi concluído em `render/video.mp4`: 1080 × 1920, 30 fps, 1.539 quadros, 51,30 s, H.264 `yuv420p` e AAC estéreo 48 kHz. FFprobe confirmou as trilhas e FFmpeg decodificou ambas integralmente sem erros. O SRT está em `render/video.srt`; 22 quadros do MP4 foram extraídos em `render/quadros-narracao-final/` e a folha de contato foi examinada. A amostra mostra palavras e contagem na tela nos respectivos tempos; uma verificação programática encontrou zero cortes dentro das 40 frases.

`npm run test:video` passou com seis testes, além dos 18 de `npm test` e de `npm run check`. O pico de amostra da mixagem medido foi -4,7 dBFS e o nível médio -21,5 dBFS. A base musical é sintética e provisória. Não houve escuta nem reprodução contínua nesta etapa: expressividade real da voz, inteligibilidade, equilíbrio musical e precisão perceptiva dos efeitos precisam de revisão auditiva. Permanecem também as limitações visuais da V2 registradas acima. A estimativa de 711 créditos não é a confirmação da cobrança efetiva.

## Teste de construção progressiva — 24/11/2026

Lidos AGENTE.md, PROMPT.md, as três skills e `.agents/skills/construcao-progressiva/MAPA_REFERENCIA.md`. As skills são compatíveis: construção progressiva define a causalidade e persistência; direção define enquadramentos e cortes; validação verifica tempos e integridade. O contrato por etapa deve ficar em documento auxiliar, pois não é campo estabelecido do storyboard. As referências a grupos Three.js se aplicam aos assets já disponíveis, sem exigir alteração do motor. Os tempos reais de voz só se aplicam quando houver tomada; esta prévia é muda e seus tempos são provisórios. O mapa é referência narrativa, não fonte técnica certificada.

Projeto separado `projects/teste-construcao-progressiva/`: três etapas esquemáticas de acesso, perímetro e cobertura, com 9 cenas e componentes persistentes. Plano e limitações em `plano-animacao.md`. A prévia é `render/previa.mp4`, H.264, 180 × 320, 1 fps, 45 s, sem áudio; a redução foi necessária porque a captura padrão estava muito lenta. Não houve chamadas pagas, instalação ou modificação dos projetos existentes. Backup do progresso anterior no projeto novo. Não há Git acessível.

Validador: zero erros, quatro avisos (sem áudio, excesso de títulos, pergunta final ausente e cortes com mesma câmera). `npm run check` passou, `npm test` passou 18 testes e `npm run test:video` passou 6. FFprobe confirmou os parâmetros e FFmpeg decodificou o MP4 integralmente sem erros. Foram inspecionados nove quadros em `render/contato.png`, um por cena; não houve reprodução contínua ou escuta. A taxa de 1 fps impede avaliar fluidez e ritmo adequadamente.

Resultado visual: a chegada dos componentes e sua persistência aparecem; o bloco vermelho/verde e a cancela são abstratos, o muro não demonstra fechamento do perímetro, e não há chuva nem prova de abrigo seco. A explicação da causa depende dos textos e do plano; personagens ficam fora do enquadramento. Portanto, a sequência é um teste inicial de estrutura, não uma demonstração causal completa ou peça pronta. Melhorias necessárias: encenar passagem e bloqueio no mesmo trajeto, tornar o perímetro identificável, mostrar chuva antes e depois, enquadrar a ação e usar voz com tempos reais quando autorizada. Legibilidade em celular, ritmo, continuidade em movimento e inteligibilidade de voz não foram aprovados; voz inexistente.

## Biblioteca de assets — 24/11/2026

Criada base inicial em `assets/packs/prioridade-1.js`, integrada ao registro existente de cenário. Dez modelos: `barraca_campo`, `cancela_entrada`, `barricada_madeira`, `sacos_areia`, `bloco_concreto`, `entulho_obra`, `tambor_descarte`, `maca_medica`, `kit_medico` e `galao_agua`. São módulos Three.js, com origem no chão e frente +Z; não são arquivos GLB. A cancela possui parâmetro estático de ângulo e variante aberta, sem animação articulada por etapa. O catálogo foi regenerado e registra 68 assets e 129 variantes.

O inventário `assets/packs/INDEX.md` relaciona os 20 packs solicitados, itens reaproveitados e pendências; nenhum pack está completo. Foram reaproveitados presets e clips existentes, além de casas, veículos, barreiras, equipamentos, fluxos e overlays. Infectados, veículos apocalípticos, veículos militares e aeronaves seguem pendentes; os outros packs são parciais. Não foram criados novos personagens ou animações. Vitrine estática em `projects/vitrine-packs/render/capa.png`; imagem inspecionada, mostrando os dez modelos, pequenos no quadro. O storyboard da vitrine foi alterado após a imagem para satisfazer o validador; a imagem não representa essas animações adicionais. Não houve render de vídeo final nem chamada paga.

`npm run check` passou após correção da cena de vitrine, `npm test` passou 18 testes e `npm run test:video` passou 6 testes. Os testes de vídeo usam mídia sintética temporária; não são uma revisão artística dos novos assets. A vitrine não verifica variantes, pivô articulado em movimento nem legibilidade em close. Sem Git acessível, backups dos arquivos compartilhados alterados estão em `assets/packs/backup-20261124/` (sem credenciais). Não houve instalação nem download. Próximas etapas: criar infectados e clips apropriados, personagens e acessórios, ampliar construções e ruínas e revisar cada modelo e variante em planos próximos antes de considerar a biblioteca completa.

## Personagens e perseguição — 24/11/2026

Criados presets `zumbi_civil` (magro, roxo), `zumbi_trabalhador` (largo, capacete) e `zumbi_casaco` (menor, cabelo longo), além de `sobrevivente_mochila`. A mochila está fixada à junta do peito. Criados clips reutilizáveis `cambalear`, `perseguir`, `ataque_zumbi` e `cair`; os dois primeiros têm velocidade calibrada e foram incluídos nas opções de deslocamento do validador. A queda mantém a pose somente até o fim da ação. Não há física de colisão, roupas rasgadas nem olhos apagados; investida é gestual e não prova contato. Presets reutilizam o esqueleto e peças existentes.

A vitrine aproximada `projects/vitrine-infectados/render/capa.png` foi inspecionada e mostra os quatro modelos e a mochila. Demonstração muda `projects/demo-infectados/render/previa.mp4`: H.264, 270 × 480, 8 fps, 8 s; nenhuma narração paga ou vídeo final. FFprobe e decodificação integral passaram. Nove quadros em `render/contato.png` mostram deslocamento, poses de braços e queda no chão; no primeiro plano os personagens entram e saem pelas laterais e a queda acontece sem contato explícito. O ataque não demonstra colisão. A análise foi por amostras, sem reprodução contínua; fluidez, patinação e qualidade do contato precisam de revisão em movimento com taxa maior. A prévia de 8 fps limita essa avaliação.

Validação da demonstração sem erros, três avisos editoriais esperados para ensaio mudo. `npm run check` passou; `npm test` passou 20 testes, incluindo dois novos de hierarquia e mudança das poses; `npm run test:video` passou seis testes. Não houve download, instalação, chamada paga ou alteração em projetos antigos. Arquivos compartilhados anteriores preservados em `assets/packs/backup-personagens-20261124/`; sem Git acessível. Pendente: aperfeiçoar o ataque e a queda após revisão em movimento, testar contato e apoio de pés por mais fases, acrescentar variações visuais e as demais animações solicitadas no inventário.

## Sessão autônoma — checkpoint 1, 25/11/2026

Novo `abrigo_montavel` no mecanismo existente de etapas, com suportes, piso, paredes, porta, janela e cobertura deslocando-se para suas posições. Testes específicos e `npm run check` passaram; revisão visual e demonstração ainda pendentes. Detalhes de retomada em `SESSAO_AUTONOMA.md`.

## Sessão autônoma — checkpoint 2, 25/11/2026

Adicionado contrato opcional de continuidade para detectar ausência, troca, movimento estático ou saltos de etapa em cortes. O validador rejeita etapas vazias, desordenadas ou fora de 0..1; não assegura colisão ou enquadramento. Testes: `npm run check` e `npm test` passaram (27). Demonstração está em renderização e ainda precisa de revisão do MP4; veja `SESSAO_AUTONOMA.md`.

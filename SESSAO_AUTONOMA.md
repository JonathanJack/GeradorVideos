# Sessão autônoma — 25/11/2026

Início observado: 00:15:14 (horário de São Paulo). Git indisponível. Backups de arquivos compartilhados em `backups/sessao-autonoma-20261125/`; sem `.env`.

## Inspeção e próximo passo

O motor já suporta `etapa` por `setProgress`, movimentos, fluxos, câmera fixa/enquadrar/travelling e transições. `casa_obra` tem crescimento por escala, mas não separa chegada de piso, painéis e cobertura; a demo anterior deixou a causa e o resultado pouco claros. Prioridade atual: criar um abrigo montável determinístico com partes nomeadas, registrar no catálogo e testar estados e busca para trás. Em seguida produzir demonstração muda curta com falha de chuva esquemática, montagem, comparação e persistência, revisando antes/durante/depois.

Nenhuma alteração ao motor, chamada paga, instalação ou vídeo final até este checkpoint.

## Checkpoint 1 — abrigo montável

Criado `assets/packs/abrigo-montavel.js`, integrado por `assets/scenery/index.js`. `setProgress` movimenta componentes agrupados em janelas consecutivas; chamadas fora de ordem são determinísticas. Catálogo e inventário atualizados. `tests/abrigo-montavel.test.mjs` incluído em `npm test`: dois testes passaram; `npm run check` passou (69 assets). A montagem ainda não foi revisada visualmente. Próxima tarefa: compor demonstração de chuva/causa/montagem/teste com persistência e inspecionar quadros antes de render econômico.

## Checkpoint 2 — continuidade e validação

Adicionado contrato opcional `continuidade` no validador e documentado em `docs/storyboard.md`: compara existência, identidade, transformação estática e progresso de objetos em cortes especificados. Animação de posição/visibilidade gera aviso em vez de certificação. `etapa` agora rejeita lista vazia, tempos repetidos/fora de ordem e progresso fora de 0..1. Demo `projects/demo-abrigo-progressivo` usa contrato para cenas 2 a 4 e validou sem erros. `npm run check` e `npm test` passaram (27 testes). A opção `corte` do abrigo permite enxergar interior; três testes do asset passaram. Prévia de 16 s e 12 fps está em render; oito quadros inspecionados mostram montagem, mas chuva e resultado são esquemáticos, caixa não é manipulada fisicamente, e o trabalhador é cortado no close. Próximo: concluir e inspecionar MP4, testar direção de câmera em demo separada.

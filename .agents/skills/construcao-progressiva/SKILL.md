---
name: construcao-progressiva
description: Planejamento e direção de animações 3D educativas com progressão causal: construção, problema demonstrado, explicação, solução animada e teste.
---

# Skill: Construção progressiva com problemas e soluções

## Objetivo
Produzir vídeos educativos animados (inclusive low poly) em que cada etapa altera permanentemente o estado do projeto. Narrador explica o que é feito, surge uma necessidade ou falha específica, a causa é demonstrada e os personagens constroem uma solução verificável. Ao final, a obra completa é revelada.

## Princípio central
**Estado atual → problema novo → falha/necessidade visível → causa em linguagem simples → construção da solução → demonstração de que resolveu → próximo estado.**

Não transformar todas as dificuldades em acidentes. Muitas são necessidades operacionais (alimentação, abrigo, água, circulação). O espectador deve compreender POR QUE o próximo componente é necessário e COMO ele responde ao problema.

## Regras do roteiro
1. Começar com uma versão mínima, funcional porém incompleta, da construção.
2. Cada etapa é consequência da anterior. A solução permanece no cenário nos planos seguintes.
3. Narrador em português brasileiro, energético e curioso, mas sem risadas artificiais nem gritaria contínua.
4. Usar frases causais concretas, evitando apenas dizer 'agora colocamos X'. Modelo: 'Mas [falha observável]. Isso acontece porque [causa]. Então [solução específica]. [Nome e finalidade].'
5. Mostrar a falha antes de explicar ou durante a explicação; mostrar claramente a correção acontecendo antes de seguir.
6. Não atribuir causalidade técnica não verificada. Marcar pontos que exigem pesquisa quando necessário; não inventar fatos históricos.
7. Cada etapa deve ser didática e visualmente diferente; evitar retornos repetidos ao mesmo plano fixo.
8. Encerrar com plano de revelação da obra concluída e conclusão curta, sem prometer resultados que não foram demonstrados.

## Contrato por etapa (storyboard)
Para cada etapa preencher:
- `estado_antes`: quais estruturas já existem (persistentes)
- `objetivo`: necessidade nova
- `problema`: o que está errado ou insuficiente
- `causa`: explicação simples, sustentada pela fonte
- `animacao_falha`: ações observáveis, com início/desenvolvimento/fim
- `solucao`: que componente muda ou é adicionado
- `animacao_construcao`: ações de instalação/montagem (não teletransporte abrupto)
- `teste_visual`: comparação ou consequência demonstrando melhoria
- `estado_depois`: componentes que permanecem
- `camera`: enquadramento necessário para entender a ação
- `narracao`: frase no tempo da ação
- `audio`: efeitos e música necessários
- `validacao`: como detectar sucesso/falha na revisão

## Regras visuais para Three.js / gerador
- Usar `THREE.Group` e pivôs coerentes para objetos compostos; peças não podem se descolar em movimentos globais.
- Montagem deve ter pelo menos uma transformação visível: chegada/posição de partes, avanço da obra, retirada de componente defeituoso, instalação, alinhamento e resultado.
- Garantir contato ou proximidade visual adequada entre mãos/ferramentas e peças; se não houver animação convincente, preferir plano de detalhe da montagem sem fingir manipulação.
- Mostrar o problema em plano que seja legível (ex.: carro freando entre blocos, pessoa atravessando cerca, chuva entrando em barracas).
- Variar planos gerais de orientação, planos médios de ação e closes de causa/solução.
- Antes/depois sempre do mesmo ponto de vista ao menos uma vez, para evidenciar evolução; não usar telas estáticas como substituto de ação.
- Cada solução deve persistir em cenas futuras, salvo se sua remoção for explicitamente narrada.
- Sem narrador/áudio pago sem autorização do usuário; usar ElevenLabs quando autorizado, timestamps reais quando disponíveis.
- Vídeos verticais 1080x1920 30fps como padrão do projeto; prévia antes de render final quando custo de renderização alto.

## Verificações obrigatórias
- Existe uma relação causal clara entre necessidade, solução e teste?
- A falha é observável sem depender somente da narração?
- A correção acontece visualmente e não aparece pronta por mágica?
- A estrutura anterior continua no cenário?
- Há diversidade de enquadramentos e movimento relevante?
- As explicações técnicas foram verificadas quando não vieram da fonte?
- A duração das cenas acompanha a narração REAL, sem timestamps inventados?
- O MP4 final foi testado tecnicamente e revisado visualmente em trechos-chave?
- A revisão distinguiu 'passou no teste automatizado' de 'ficou bom artisticamente'?

## Referência de análise: vídeo do quartel (transcrição enviada pelo usuário)
A transcrição serve como exemplo de **estrutura narrativa**, não como texto a ser copiado para um novo vídeo. A linguagem, as cenas e os assets de uma produção nova devem ser originais. A referência contém alegações históricas e técnicas que exigem validação antes de serem apresentadas como fatos em produção publicada.

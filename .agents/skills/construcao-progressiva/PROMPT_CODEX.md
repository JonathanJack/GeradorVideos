# Prompt para Codex — instalar e testar a skill

No projeto `G:\Ia\Gerador videos`, leia `AGENTS.md`, `PROGRESSO.md` e os scripts atuais do gerador antes de modificar arquivos. Tenho uma skill chamada `construcao-progressiva` anexada, com os arquivos SKILL.md e MAPA_REFERENCIA.md.

1. Instale a skill em `.agents/skills/construcao-progressiva/SKILL.md` (e deixe MAPA_REFERENCIA.md junto). Respeite a estrutura de skills que o Codex realmente reconhecer na instalação atual. Não substitua outras skills.
2. Acrescente ao AGENTS.md, se existir, uma instrução curta orientando o uso da skill em vídeos de construção educativa; evite copiar o conteúdo inteiro da skill para o AGENTS.md.
3. Analise o vídeo de referência do quartel e a transcrição fornecida apenas para extrair o padrão causal: obra mínima → necessidade/falha → explicação → solução ANIMADA → teste → nova necessidade. **Não copie texto, tomadas ou identidade visual do autor.**
4. Faça primeiro um storyboard pequeno de teste, com 3 etapas, em um projeto NOVO. Por enquanto não renderize nem use créditos do ElevenLabs. O storyboard deve demonstrar claramente a construção cumulativa, uma necessidade operacional, uma falha visível e a solução.
5. Crie um verificador simples das etapas do storyboard, se possível aproveitando os validadores existentes. Ele deve exigir causa, animação de falha/necessidade, correção e persistência do estado. Não crie um mecanismo paralelo se o esquema atual já suportar esses elementos.
6. Execute `npm test` e `npm run check`; registre o resultado, limitações e próximos passos em PROGRESSO.md.

Priorize baixo consumo de tokens, preserve o projeto atual, não faça chamadas pagas e não declare animações implementadas se só houver especificações no storyboard. Entregue um resumo curto com caminhos dos arquivos modificados.

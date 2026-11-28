# Instruções para o agente

Antes de responder ou alterar arquivos, leia [AGENTE.md](AGENTE.md) por inteiro. Ele rege a produção de vídeos do pack. Consulte também [PROMPT.md](PROMPT.md) para a direção do canal.

## Manutenção do gerador

- Inspecione o estado do Git ou faça backup local dos arquivos a alterar. Mantenha credenciais e o `.env` fora de diffs, cópias compartilháveis, saídas de teste e logs. Preserve alterações e arquivos dos projetos existentes.
- Preserve os comandos, o formato do storyboard e a leitura dos arquivos de projetos antigos. Prefira campos opcionais e correções no motor existente. O player em `engine/` usa Three.js, o render em `tools/` captura quadros pelo navegador e o FFmpeg monta o resultado. Os scripts Python da voz servem à opção Kokoro e Whisper.
- Use ElevenLabs como provedor principal. Respeite a seleção explícita de Kokoro para uso local. Para revisão visual ou teste de renderização, reaproveite áudio local e seus tempos. Peça autorização antes de gastar créditos, instalar dependências, baixar modelos ou apagar arquivos do usuário.
- Preserve a linha do tempo absoluta em segundos. Alinhe cortes e ações à tomada de narração usada no episódio. Verifique a imagem antes, durante e depois de efeitos ou transições. Planeje movimentos de câmera para revelar a ação e varie o enquadramento de acordo com o que a cena precisa explicar.
- Rode `npm run check` para regressões do pack e `npm test` para os testes automatizados locais. Em mudanças na saída audiovisual, rode também `npm run test:video`, valide um projeto e inspecione o MP4. Revise legibilidade, ritmo, continuidade e inteligibilidade em separado.

## Habilidades da pasta

- [Direção de cenas 3D](.agents/skills/dirigir-cenas-3d/SKILL.md) para montar ou corrigir storyboard, câmera, ritmo e transições.
- [Validação de render 3D](.agents/skills/validar-render-3d/SKILL.md) para diagnosticar voz, tempos, mixagem, exportação e integridade do MP4 com recursos locais.

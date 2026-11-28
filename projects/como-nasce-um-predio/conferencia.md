# Conferência de produção

- Narração original em português brasileiro: 153 palavras, 19 frases.
- Kokoro pf_dora local, usando os pesos e a voz existentes do usuário. Sem serviço pago.
- Alinhamento Whisper: cobertura de 99,3%, acima do mínimo de 90%.
- Pequeno ajuste de ritmo no FFmpeg, com tempos de palavras e frases ajustados proporcionalmente. Áudio com cerca de 59,5 segundos; vídeo com 60 segundos.
- Storyboard: 16 cenas, 1080 × 1920, 30 fps, legendas de uma palavra.
- Validador do pack: zero erros e nenhum aviso na versão final.
- Inspeção visual: todas as 32 imagens de início/meio das cenas conferidas em quatro folhas de contato. Ajustados plano geral, posição dos trabalhadores no solo, altura dos personagens sobre a laje, portas, fachada e plano final.
- Processo visível: sondagem, escavação, terra caindo, fundação em corte, formas e aço, concretagem, estrutura crescendo, água na cura, paredes e redes, fachada, testes e caminho do peso.
- Personagens presentes nas dezesseis cenas; ações e outros recursos de animação além da câmera e da fala.
- Cenário urbano, casa vizinha, rua, árvores e chão de terra; nenhum fundo vazio.
- Limitação encontrada: anim.pos chama chavesVec, ausente no motor deste pack. O storyboard usa etapas, aparecimento, escala e oscilação disponíveis; engine/ e assets/ permanecem preservados. Não foi criado outro motor.
- A voz passou no teste do comando tools/voz.mjs testar. O caminho opcional PyTorch foi adicionado somente ao gerador de voz para reutilizar os modelos existentes; o caminho ONNX continua sendo o padrão.

## Entrega
Renderização final concluída. MP4 verificado com ffprobe: 60,000 segundos, vídeo H.264 em 1080 × 1920 a 30 fps, 1.800 quadros; áudio AAC presente com 60 segundos. Tamanho: 19.062.346 bytes. Decodificação integral com FFmpeg concluída sem erros. Capa PNG de 1080 × 1920 aberta e conferida, com título e sem palavra isolada da legenda. Texto de postagem pronto.
Revisão adicional da segunda cena: comparados os instantes de 3,2 s e 5,5 s em resolução completa; a estrutura cresce atrás do guia e há concreto em movimento. Versão definitiva renderizada e validada.

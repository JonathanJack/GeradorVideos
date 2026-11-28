# Conferência — borracha do pneu careca

## Voz
Kokoro local pm_santa em português brasileiro, velocidade de síntese 1,10×. Voz existente reaproveitada do arquivo binário do repositório local; formato conferido contra a voz pf_dora já instalada e convertido para o tensor PyTorch. Modelo em modo de inferência. Não houve download de modelo nem serviço pago.

Roteiro original: 159 palavras, 18 frases. Áudio falado gerado com 58,88 segundos e alinhamento de 100% das palavras pelo Whisper local. Acrescentado apenas silêncio até 59,50 segundos, preservando 1,10× e os tempos da fala. Normalização de volume em duas passagens no FFmpeg para voz legível no celular, sem alterar ritmo.

Não foi possível fazer avaliação auditiva nesta sessão: o ambiente não aceita entrada de áudio para escuta do agente. A checagem foi automática por transcrição, duração, pausas e nível do áudio; o arquivo voz-checagem.mp3 fica disponível como amostra.

## Storyboard e quadros
17 cenas, 60 segundos, formato 1080 × 1920 a 30 fps. Gancho e pergunta final idênticos aos solicitados. Pneus novo e careca lado a lado desde o início, com rótulos de comparação. Três títulos: O pneu se desgasta; A chuva carrega; Da rua ao rio. Legendas automáticas desativadas; nenhuma seta.

Validador sem erros nem avisos. Duas imagens por cena foram abertas e conferidas nas folhas de contato: 34 imagens. Corrigidos a diferenciação dos pneus, o piso da partícula, o brilho só após começar a chuva, a câmera sobre o meio-fio, o personagem que cobria o bueiro e o enquadramento dentro da drenagem. A revelação final mostra as duas margens e a ponte no rio.

O solo, o cano e a mudança de escala são cortes didáticos. A narração explica a ampliação e trata a chegada ao rio como um dos destinos possíveis, sem dizer que toda a borracha chega aos rios.

## Limites do pack
Pneus compostos com forma/toro, aro, raios e relevo da banda. Partículas e água usam os fluxos nativos. Asfalto molhado com película e poças brilhantes/reflexo de ambiente simplificado, sem espelhamento real dos veículos. anim.pos não foi usado, pois chavesVec não existe no pack. Nenhum arquivo de engine/ ou assets/ foi alterado.

## Exportação
Prévia concluída: 540 × 960, 24 fps, 60 segundos. Abertos e conferidos os quadros de 1,00 s, 27,50 s, 43,20 s e 56,25 s extraídos do MP4 da prévia: os três títulos e a pergunta final estão inteiros, com contraste e legíveis no tamanho de celular. Pneus novo e careca visíveis lado a lado no início. Nenhuma palavra de legenda automática na tela. Exportação final concluída: render/video.mp4, H.264 com áudio AAC, 1080 × 1920, 30 fps, 1.800 quadros, duração exata de 60,000 segundos e 29.885.898 bytes. Decodificação integral de vídeo e áudio pelo FFmpeg concluída sem erros. Capa PNG 1080 × 1920 aberta e conferida. Postagem pronta para copiar.
Checagem de áudio normalizado: -16,38 LUFS integrados, pico de -1,45 dBTP, sem saturação. A velocidade da fala continua em 1,10×.

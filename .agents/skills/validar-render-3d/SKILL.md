---
name: validar-render-3d
description: Diagnosticar e testar a voz, os tempos, as legendas, a mixagem e o MP4 deste gerador Three.js e FFmpeg. Use ao alterar ou verificar o pipeline audiovisual com recursos locais.
---

# Validação de render 3D

Consulte [voz](../../../docs/voz.md) para distinguir ElevenLabs de Kokoro e [storyboard](../../../docs/storyboard.md) para os campos de áudio, cenas e legendas.

- Reuse um conjunto conhecido de narração e tempos locais. Preserve a correspondência entre `audio`, `palavras.json` e `frases.json`. Se recortar a locução, recorte ou desloque os tempos na mesma origem. Rode uma síntese externa só com autorização para consumir créditos.
- Confirme arquivos e opções com `node tools/validar.mjs projects/<nome>`. Rode `npm run check` e `npm test` para regressões, além de `npm run test:video` para a prova de render local. Use `--legendas` quando precisar revisar o SRT além das legendas gravadas na imagem.
- Inspecione as trilhas com `ffprobe -v error -show_streams -show_format -of json render/video.mp4` e force a decodificação de ponta a ponta com `ffmpeg -v error -xerror -i render/video.mp4 -map 0:v -map 0:a? -f null -`. Compare resolução, FPS, duração e presença de áudio ao storyboard e às opções de exportação. Para um trecho, confira a origem dos tempos das legendas e dos efeitos sonoros.
- Inspecione imagens antes, durante e depois das transições. Compare a fala e a mixagem, com atenção à inteligibilidade, ao sincronismo dos efeitos e a cortes abruptos. Registre objetivamente o que verificou em reprodução e o que avaliou apenas por quadros ou medições.

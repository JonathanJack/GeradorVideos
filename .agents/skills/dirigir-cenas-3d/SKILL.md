---
name: dirigir-cenas-3d
description: Planejar e revisar storyboard, câmera, ritmo, transições e legibilidade nos vídeos low-poly deste gerador Three.js. Use para montar cenas ou corrigir a direção de um episódio.
---

# Direção de cenas 3D

Abra [a direção do canal](../../../PROMPT.md), [o catálogo resumido](../../../catalog/RESUMO.md), [as receitas de animação](../../../docs/processos.md) e [o formato do storyboard](../../../docs/storyboard.md) conforme a tarefa.

- Oriente cada cena pela tomada de voz aprovada e pelos tempos em `frases.json` e `palavras.json`. Identifique a palavra ou o som que dispara cada gesto, o efeito visível e o melhor plano para mostrar o resultado. Preserve a continuidade da voz quando a fala atravessar o corte de propósito.
- Use plano geral para situar e plano fechado para explicar um contato, mecanismo ou mudança pequena. Compare tentativas no mesmo ângulo quando o espectador precisar identificar uma diferença. Em cenas com ação própria intensa, considere manter o quadro estável.
- Use `enquadrar` para acompanhar alvos e `travelling` para trajetórias controladas. Limite o movimento ao intervalo que revela informação. Veja os extremos e o meio da trajetória para detectar câmera atravessando geometria, desvio do alvo e elementos encobertos.
- Use corte para marcar ação e controle a duração de dissolvências ou varreduras para preservar a leitura. Confira um quadro de cada lado e um quadro dentro da transição. Mantenha o mesmo relógio para voz, legendas e ações.
- Valide com `node tools/validar.mjs projects/<nome>` e revise `node tools/render.mjs projects/<nome> --quadros`. Use `--de` e `--ate` para renderizar um trecho com o gesto crítico. Julgue composição e ritmo com o vídeo em reprodução quando possível.

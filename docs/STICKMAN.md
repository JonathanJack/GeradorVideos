# Motor Stickman v1
Extraia este pacote na raiz do gerador original, mantendo o .env, node_modules e os demais arquivos. Faça backup dos arquivos engine/player.html e tools/validar.mjs antes de substituir.

1. `npm run preview`
2. Abra http://localhost:5173/engine/player.html?projeto=projects/stick-demo
3. Para gerar voz: `node tools/voz.mjs gerar projects/stick-demo --provedor elevenlabs`
4. `node tools/stickman-alinhar.mjs projects/stick-demo` (ajuste proporcional; revise cortes usando frases.json).
5. `node tools/validar.mjs projects/stick-demo`
6. `node tools/render.mjs projects/stick-demo --previa` ou sem --previa para exportação completa.

O campo `motor: "stickman"` no storyboard ativa o Canvas 2D. Projetos sem esse campo continuam no motor original. Coordenadas [x,y] são frações da largura/altura; y é a posição dos pés. Personagens aceitam cor, roupa, pele, chapeu, escala, direcao (1 ou -1), expressao. Ações: idle, walk, run, talk, gesture, sit, fight, fall. Ações possuem de/ate em segundos absolutos e destino opcional [x,y]. Cenários: vazio, floresta, campo, cidade, casa. Objetos: arvore, casa, mesa, caixa, livro. Câmera: zoom, zoomFinal, foco [x,y]. Transições: fade, flash. Textos e legendas reutilizam estilos atuais. A boca durante talk é uma animação aproximada, não sincronização fonética. O exemplo começa sem áudio. A geração de storyboard a partir de texto livre ainda não é automatizada pelo novo motor.

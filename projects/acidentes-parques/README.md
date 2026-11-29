# Fim Ilustrado — acidentes em parques de diversões

1. Extraia o ZIP Revisao_2. Use `node tools/parques-importar.mjs "G:\caminho\pasta extraída"` (pasta que contém Hopi_Hari, Verruckt, Dreamworld_Thunder_River_Rapids e The_Smiler).
2. Opcional: `node tools/parques-fotos.mjs` baixa as fotos com licença aceita; não é obrigatório e pode falhar. Confira créditos e datas.
3. `node tools/parques-validar.mjs`.
4. `node tools/parques-vozes.mjs` (mesma voz do vídeo anterior; consome créditos). 
5. `node tools/parques-aberturas.mjs`.
6. `node tools/parques-montar.mjs`.
7. `npm run preview`; abra http://localhost:5173/engine/player.html?projeto=projects/acidentes-parques.
8. `node tools/render-rapido.mjs projects/acidentes-parques --720p --saida parques.mp4`.

O roteiro tem 1293 palavras sem aberturas. Duração depende da voz. Pausas de 0,5s, sem acelerar ou desacelerar a voz. Algumas imagens são recortes ampliados; o acervo de Dreamworld e Smiler é pequeno e poderá exigir repetições. Não usamos ilustrações contraditórias com os fatos. As fontes estão em FONTES.md por capítulo. Na descrição do vídeo, indicar reconstruções ilustrativas e créditos das fotos.

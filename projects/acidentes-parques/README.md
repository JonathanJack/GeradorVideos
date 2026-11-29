# Fim Ilustrado — revisão 3

Execute na raiz do repositório:

1. `node tools/parques-importar.mjs "G:\\Ia\\Fim Ilustrado\\Acidente parque 1"` (pasta extraída, contendo as quatro pastas de eventos e Finalizacao). Importa a seleção de resolução nativa e as fotos já baixadas com créditos; não apaga o acervo original nem modifica narrações.
2. `node tools/parques-validar.mjs`.
3. `node tools/parques-vozes.mjs` e `node tools/parques-aberturas.mjs` (só se ainda faltarem narrações/aberturas; os scripts existentes possuem cache).
4. `node tools/fim-ilustrado-finalizacao.mjs` (voz compartilhada, sintetizada uma vez).
5. `node tools/parques-montar.mjs`.
6. `npm run preview`; abra http://localhost:5173/engine/player.html?projeto=projects/acidentes-parques.
7. `node tools/render-rapido.mjs projects/acidentes-parques --720p --saida parques-v2.mp4`.

A imagem de encerramento fica em assets/fim-ilustrado/finalizacao.png. A tela dura no mínimo 20 segundos, sem zoom nem cabeçalho, e mantém a narração natural. O montador de cavernas também passa a incluir a finalização quando a imagem compartilhada está instalada.

Não reutiliza imagens de conteúdo; arquivos duplicados por SHA-256 são excluídos. A montagem agrupa os blocos de narração em 11 sequências visuais, sem cortar áudio. Utiliza 12 ilustrações nativas selecionadas e fotos opcionais únicas com pelo menos 1280×720. Exclui as pranchas de baixa resolução e imagens marcadas para revisão. As cenas conceituais não são registros exatos e devem ser apresentadas como reconstruções na descrição. Com poucas fotos, os planos serão longos; para aumentar a variedade será necessário ampliar o acervo nativo e atualizar parques-visuais.mjs. Não baixar novamente se o servidor retornou HTTP 429. Fontes dos roteiros: FONTES.md de cada capítulo.

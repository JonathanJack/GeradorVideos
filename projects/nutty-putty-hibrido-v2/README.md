# Nutty Putty V2

74 planos visuais em 25 blocos narrativos, com cortes internos proporcionais à duração de cada bloco, em média cerca de 4 segundos. A V1 permanece intacta. As artes originais são reutilizadas como fallback. O download documental consulta os metadados de licença da Wikimedia Commons antes de salvar. Fotografias de outras cavernas e treinamentos são rotuladas como ilustrativas. Não encontramos fotografia do acidente com licença confirmada. O mapa original de levantamento da caverna não foi incorporado por falta de permissão confirmada. O diagrama de 2025 é uma reconstrução de terceiro.

## Executar

```cmd
node tools/stickman-documentos.mjs projects/nutty-putty-hibrido-v2
node tools/voz.mjs gerar projects/nutty-putty-hibrido-v2 --provedor elevenlabs --voz d0S17RELIjkqvUSKy7fr
node tools/stickman-cenas-alinhar.mjs projects/nutty-putty-hibrido-v2
npm run preview
```

Prévia: http://localhost:5173/engine/player.html?projeto=projects/nutty-putty-hibrido-v2

Créditos em assets/creditos.json. Inclua os créditos completos e links na descrição do vídeo; respeite condições de atribuição e compartilhamento pela mesma licença quando aplicável. O download precisa funcionar no computador local. Fontes de referência não incorporadas: https://www.t.climb-utah.com/WM/Maps/NuttyPuttyCaveMap.pdf e https://www.sltrib.com/news/environment/2024/11/23/nutty-putty-cave-accident-john/.

# Como um castelo resistia a uma invasão?

## Direção aprovada pelo pedido

- **Modo:** automático, sem portões de aprovação.
- **Entrega:** animação 3D low-poly vertical, sessenta segundos, 1080 × 1920, trinta quadros por segundo.
- **Lógica:** construção inicial → falha sob ataque → retorno no tempo → reconstrução correta → o mesmo ataque falha → conclusão.
- **Voz:** ElevenLabs paga, português brasileiro, exclusivamente `wTABSOIKENuRDeLiHYDF`; ritmo dinâmico, natural e claro, com pausas curtas nas revelações.
- **Gancho exato:** “Esse castelo parece impossível de invadir. Até o exército chegar.”
- **Conclusão exata:** “Um castelo não precisava ser impossível de atacar. Só precisava fazer cada ataque custar caro.”
- **Pergunta final exata:** “Qual defesa você colocaria primeiro?”
- **Texto em tela:** somente “Parece forte. Mas não é.”, “O ataque começa”, “Volte ao início” e “Agora tente passar”. Sem legendas automáticas, etiquetas ou painel adicional com a pergunta final.

## Sinopse em modo automático

Um castelo de pedra na colina parece forte, mas seu acesso frontal plano, as muralhas baixas e o portão exposto permitem a aproximação de uma torre de cerco, escadas e um aríete. A defesa cede sem violência gráfica. O tempo retrocede visivelmente: pedras, equipamentos e soldados refazem o percurso ao contrário. Na segunda construção, trabalhadores escavam um fosso, removem a terra e deixam entrar água; depois levantam ponte levadiça, muralhas altas, torres e portão reforçado. Arqueiros ocupam as posições superiores. O mesmo equipamento de ataque agora para antes de alcançar a defesa. A tropa se retira e o plano aberto final revela o conjunto.

Reviravolta: a resistência depende da combinação de obstáculos e posições defensivas, em vez de apenas da aparência dos muros. A pergunta final convida a escolher a primeira defesa.

## Blocos visuais pedidos

| Tempo | O que acontece |
|---|---|
| 0–4 s | Castelo simples na colina; tropa se aproxima; gancho. |
| 4–15 s | Construção rápida de muralhas baixas e portão exposto; escadas e torre de cerco avançam por terreno frontal plano. |
| 15–24 s | Torre chega ao muro, escadas encostam e aríete rompe o portão; pedras, poeira e recuo dos defensores. |
| 24–28 s | Retorno no tempo explícito, até o estado inicial da construção. |
| 28–47 s | Escavação, terra acumulada, água no fosso, ponte levadiça, muralhas altas, torres, portão reforçado e arqueiros. |
| 47–56 s | Mesmo ataque: torre para no fosso, escadas ficam curtas, ponte sobe e a defesa resiste. |
| 56–60 s | Castelo completo e invasores desistindo; conclusão e pergunta final. |

A conclusão começa por volta de 52 segundos, ainda no segundo teste, para manter dicção clara; termina com a pergunta no plano aberto de 56–60 segundos. É um ajuste de sincronismo, sem mudança das frases pedidas.

## Direção visual e animação

Cada cena deve conter ação de personagens e/ou deslocamento, construção ou transformação visível. Mostrar pedras empilhadas, guindaste medieval simples içando blocos, carrinhos de mão, terra caindo, poeira, água enchendo o fosso e bandeiras em movimento. Acrescentar nuvens, pássaros, fumaça leve, árvores, estrada de terra e pequenas rochas sem encobrir a ação. Alternar câmera baixa com os invasores, plano alto do fosso, detalhes do portão e plano aberto final. Fim de tarde no primeiro ataque e iluminação mais dramática, ainda legível, no segundo.

Os elementos medievais são composições low-poly de formas e recursos nativos do pack. Não alterar o motor nem criar um sistema próprio de renderização. Validar o storyboard e inspecionar quadros de todas as cenas antes da exportação.

## Base histórica e limites

- Torres de cerco precisavam aproximar-se dos muros por terreno adequado. O material de Goodrich explica que o fosso interrompe essa aproximação; o aríete precisa chegar ao portão antes de a ponte ser levantada. [English Heritage — Goodrich Castle Teachers’ Kit, p. 33](https://www.english-heritage.org.uk/siteassets/home/visit/places-to-visit/goodrich-castle/school-visits/accordion/goodrich-castle-teachers-kit-2023.pdf).
- Muralhas altas e fortes, torres projetadas, entrada reforçada e linhas de defesa combinadas favoreciam os defensores. [Cadw — Castles of Wales](https://cadw.gov.wales/visit/places-to-visit/castles-wales).
- Escadas, torres de cerco e aríetes são métodos históricos de ataque; muralhas não impediam todas as formas de cerco. [English Heritage — Medieval siege warfare](https://www.english-heritage.org.uk/learn/story-of-england/medieval/siege-warfare/).
- O fosso com água é uma escolha desta demonstração. Também existiam fossos secos: o de Deal nunca foi cheio e suas encostas dificultavam a aproximação. [English Heritage — Deal Castle Student Activity Sheets, p. 2](https://www.english-heritage.org.uk/siteassets/home/visit/places-to-visit/deal-castle/schools/student_activity_sheets_ks2_ks3_deal_castle.pdf).

O castelo e os dois ataques são uma demonstração hipotética. Não representam batalha real, castelo específico, evolução universal ou garantia de invulnerabilidade. Escadas podem ser fabricadas mais longas e obstáculos podem ser superados com preparação; o teste repete os mesmos equipamentos para mostrar a diferença. Cercos também podiam envolver mineração, bombardeio e bloqueio de suprimentos. A construção e o retorno no tempo são acelerados como recurso narrativo.

Consulta das fontes: 18 de novembro de 2026. Referências detalhadas em `fontes.md`. Estado documental: pesquisa e direção registradas; a validação audiovisual segue no fluxo principal.

## Entrega concluída

Vídeo final em `render/video.mp4`: sessenta segundos, 1080 × 1920, trinta quadros por segundo, narração ElevenLabs com o ID exato solicitado. Storyboard validado sem erros; quadros e prévia conferidos; MP4 integralmente decodificado sem erros. Capa em `render/capa.png` e texto pronto em `postagem.md`. Detalhes em `conferencia.md` e `render/verificacao-final.json`.

# Direção do canal · Sobrevivência em casa

## Pedido para colar no Codex

> Leia PROMPT.md e AGENTE.md nesta pasta. Produza em modo automático o episódio “[TEMA]”, com cerca de [50] segundos, seguindo a direção abaixo. Se eu enviar falas ou cenas fechadas, use-as. Renderize, confira o MP4 e me dê o caminho.

Para dois episódios, liste os temas na ordem. Finalize e confira o primeiro, depois produza o segundo em outra pasta. Uma correção visual reaproveita o áudio aprovado.

## Direção de produção

Trabalhe na pasta aberta do pack. Use AGENTE.md para o fluxo e docs/storyboard.md para o formato aceito pelo motor. Use este perfil para as decisões de narração, câmera e montagem do canal. As indicações de direção abaixo devem ser traduzidas para recursos existentes. Os exemplos são referências de execução para qualquer tema que o usuário escolher.

**Formato.** Vertical 1080 × 1920, 30 fps, low poly. Narração em português brasileiro no ElevenLabs, Voice ID `wTABSOIKENuRDeLiHYDF`. Use a credencial existente no `.env` quando houver autorização para consumir créditos. Se a geração falhar, preserve o projeto e informe o erro. Na imagem, use título curto sobre a ação ou uma medida quando ajudar. Legenda corrida ou palavra por palavra só a pedido.

### Escreva para alguém que está vendo a cena acontecer

Comece no instante em que aparece um problema compreensível no celular. Uma boa primeira fala dá sentido ao que surpreende na imagem. Para o coletor de chuva: “Tá caindo o mundo lá fora. Então por que esse balde ainda tá vazio?” O primeiro quadro já mostra chuva forte batendo em volta do balde.

Escolha uma pergunta que o último plano consiga responder. Conduza a história por tentativa, consequência, descoberta e teste. Reserve a falha para um obstáculo que faça sentido. Se o primeiro teste já for interessante, avance direto para ele. Corte descrições que apenas nomeiam o que o público já viu. Ao mostrar uma mão puxando um barbante, use a fala para explicar o que aquela pequena mudança vai provocar.

### Dirija a voz antes de fechar os tempos

Escreva a locução como uma conversa contínua. Faça a abertura soar urgente, deixe a voz ganhar curiosidade quando o personagem percebe o erro e encerre com a satisfação de quem acabou de ver a solução funcionar. Use verbos concretos. Alterne uma frase com fôlego e uma frase curta que marque a descoberta. Reserve a ênfase para a palavra que muda o sentido. Exemplo pronto para voz:

> A lona tá cheia. O balde, quase seco. Repara onde a água parou. Agora acompanha essa ponta enquanto eu puxo. Viu a poça andando? Ela achou a saída.

Gere uma tomada contínua por episódio, enviando ao TTS apenas as falas. Consulte o modelo e os controles realmente usados por tools/voz.mjs. A primeira opção é texto limpo com pontuação natural. Se o modelo e a integração aceitarem marcações expressivas, uma indicação curta como [curious] na descoberta pode ser experimentada. Mantenha as rubricas de câmera, nomes de cenas e timecodes fora do texto falado. Se houver estabilidade configurável e a interpretação estiver plana, teste um pouco menos de estabilidade em uma frase curta. Preserve a identidade da voz. Para calibrar o perfil pela primeira vez, compare a mesma frase alterando uma variável. Reutilize o ajuste e evite testes pagos repetidos a cada cena.

Para um original de 50 s, use 130–145 palavras como ponto de partida editorial; adapte ao tema e à voz. Use o áudio gerado e os tempos das palavras para determinar a duração real dos planos. Respeite as respirações curtas. Se a fala termina e o personagem ainda atravessa o cômodo por dois segundos sem revelar nada, antecipe a próxima frase ou encurte o deslocamento.

### Descreva o movimento que a câmera precisa mostrar

Para cada mudança importante no storyboard, associe **palavra ou som → gesto → efeito visível → enquadramento**. Preserve posições, direção do movimento e ponto de atenção quando houver um corte. A câmera pode permanecer parada quando o mecanismo se move. Ao trocar de ângulo, escolha o que o espectador vai descobrir com a mudança. A fala pode começar sobre o plano anterior e acabar no seguinte.

Exemplo de cinco segundos para orientar a densidade dos planos. Os instantes são relativos à ação e devem acompanhar a fala real.

| Instante | Voz ou som | O que animar |
|---|---|---|
| 0–1 s | “Repara onde a água parou.” | Perfil com poça, ponta alta e boca do balde no mesmo quadro. A mão alcança a amarra. |
| 1–2 s | “Agora eu baixo essa ponta.” | Os dedos soltam a amarra e a ponta desce. Manter a câmera estável para revelar a mudança de inclinação. |
| 2–4 s | “Lá vai ela.” | O tecido estica, a poça diminui de um lado e a água avança pela dobra. A câmera acompanha a frente da água até a borda. |
| 4–5 s | Primeiro impacto no balde | O filete atinge o fundo. O som entra no contato. Começar a fala seguinte enquanto a água continua caindo. |

Aplique o mesmo detalhe a outra escala. No alarme de lata, mostre a fresta entre lata e porta no primeiro teste. No segundo, repita o ângulo. Primeiro a porta encosta, depois a lata gira, as moedas batem e só então o morador reage. A animação precisa funcionar com o som desligado e o som precisa respeitar a ordem das colisões.

### Confira a entrega

Use validar, render --quadros e o render final documentados no README. Examine o movimento do trecho principal em velocidade normal quando houver reprodução. Com acesso apenas a quadros, compare quadros próximos antes, durante e depois do gesto, confira os tempos da trilha de voz e diga qual verificação foi possível. Confira se o último quadro realmente prova o resultado em tamanho de celular. Para a chuva, o nível cruza uma marca dentro do balde. Para o alarme, a reação segue o toque metálico.

Se o teste falhar, corrija primeiro roteiro, áudio, storyboard ou câmera conforme o defeito. Se o mecanismo continuar invisível, identifique o recurso ausente no motor. Mantenha o escopo da produção e informe a limitação específica. Entregue o caminho e a duração do MP4.

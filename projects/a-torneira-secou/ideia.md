# A torneira secou

Episódio de 50 segundos da série de sobrevivência apocalíptica em casa. Em meio ao temporal, um morador tenta captar a chuva da varanda com um balde e uma lona. A primeira montagem empoça. Ele corrige a inclinação e conduz o escoamento até o balde, que permanece no lugar.

O roteiro fornecido determina todas as falas. A montagem mantém a cozinha e a varanda reconhecíveis entre os ângulos. A cena principal acompanha a mão, a mudança no tecido e a água chegando ao balde.

## Premissas da cena

- O balde sem lona recebe água pela área da boca. A água que cai no piso escoa em direção ao ralo.
- O centro frouxo da lona cria um ponto baixo. Depois da correção, a superfície tem queda contínua até a ponta sobre o balde.
- O aumento do nível no encerramento condensa a passagem de tempo.

## Render local

A versão do player neste workspace chamava a interpolação de posições sem defini-la. Para exportar este episódio, a cópia de trabalho em `.tools/render-a-torneira-secou` recebeu a interpolação usada pelas posições do storyboard.

O comando abaixo reproduz a exportação pelo pack.

```powershell
node .tools/render-a-torneira-secou/tools/render.mjs projects/a-torneira-secou
```

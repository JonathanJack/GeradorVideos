# Voz da narração

O provedor principal é **ElevenLabs**. **Kokoro + Whisper** é a opção local. O comando usa `--provedor` quando informado, depois `config/voz.json` e, na ausência de uma escolha, ElevenLabs.

| | ElevenLabs | Kokoro + Whisper |
|---|---|---|
| Síntese e tempos | Áudio e alinhamento por caractere na mesma resposta | Síntese local, seguida de alinhamento local por palavra |
| Pré-requisitos | Chave de API e seleção de voz | Python 3.9–3.12, FFmpeg, ~2–3 GB livres, 4 GB de RAM (8 GB recomendados) |
| Execução | Consome créditos da conta | Presets locais como `pf_dora`, `pm_alex` e `pm_santa` |

## ElevenLabs

1. O criador abre o ElevenLabs, cria uma **chave de API** e copia o arquivo `.env.example` para `.env`, colando a chave depois de `ELEVENLABS_API_KEY=`. **Prefira que ele mesmo edite o arquivo `.env`** em vez de colar a chave no chat. A chave nunca deve ser mostrada, repetida nem gravada em outro lugar.
2. `node tools/voz.mjs vozes` lista as vozes da conta. Mostre algumas (nome + idioma) e peça para ele escolher.
3. `node tools/voz.mjs configurar-paga --voz <id>`
4. Com autorização para usar créditos, `node tools/voz.mjs testar` gera uma frase em `projects/_teste-voz/` para ele ouvir.

O gerador converte o alinhamento por caractere em tempos de palavras. Em revisões ou provas de renderização, reaproveite a locução aprovada e os respectivos JSONs.

## Opção local com Kokoro e Whisper

1. `node tools/voz.mjs diagnostico`: confere processador, memória, disco, Python, ffmpeg e navegador e diz se o computador roda. Leia o resultado ao criador em linguagem simples.
2. Se o veredito for `nao`, explique o motivo e ofereça a voz paga.
3. Se faltar Python/ffmpeg, diga como instalar (e só instale com a permissão dele).
4. **Peça permissão antes de instalar**: serão baixados cerca de 0,5 a 1 GB (modelo da voz, vozes e modelo do Whisper), sempre em `.voz/` dentro do pack. Para desinstalar basta apagar essa pasta.
5. `node tools/voz.mjs instalar` prepara Kokoro e Whisper. Para selecioná-lo como provedor do perfil, use `node tools/voz.mjs instalar --ativar`.
6. `node tools/voz.mjs testar --provedor kokoro` gera `projects/_teste-voz/narracao.wav`. Para testar outra voz do Kokoro, acrescente `--voz pm_alex`.

A configuração escolhida (modelo completo ou leve, tamanho do Whisper) depende da máquina: o diagnóstico decide.

A geração com Kokoro funciona em modo offline e usa o Whisper que já foi baixado. Se o alinhamento informar modelo ausente, confira o modelo selecionado e a instalação local antes de repetir a geração.

## Gerar a narração de um vídeo

### Reutilizar modelos locais do Kokoro PyTorch

Se já houver `config.json`, `kokoro-v1_0.pth` e uma voz `.pt` no computador, o gerador também aceita `kokoro.runtime: "pytorch"` em `config/voz.json`. Nesse modo, `kokoro.modelo` é o caminho absoluto da pasta com configuração e pesos; `kokoro.vozes` aponta para o arquivo local da voz. Os modelos são lidos diretamente, sem novo download. O caminho ONNX continua sendo o padrão.

O ambiente `.voz/venv` deve conter `kokoro`, `soundfile`, `faster-whisper` e `espeakng-loader`. A instalação dessas bibliotecas exige autorização. Confira a voz local com `node tools/voz.mjs testar --provedor kokoro`.

```bash
node tools/voz.mjs gerar projects/<nome> [--provedor elevenlabs|kokoro] [--voz ID] [--velocidade 1.0]
```

Lê `projects/<nome>/narracao.txt` e escreve na mesma pasta:

| Arquivo | Conteúdo |
|---|---|
| `narracao.falado.txt` | o texto exatamente como foi falado (números por extenso, símbolos removidos) |
| `narracao.wav` / `narracao.mp3` | o áudio (Kokoro = wav, ElevenLabs = mp3) |
| `palavras.json` | cada palavra com `inicio` e `fim` (alimenta as legendas e a boca) |
| `frases.json` | cada frase com início e fim (use para alinhar as cenas) |
| `voz.json` | provedor, voz, duração e `coberturaTempos` |

Depois ajuste `duracao` e `audio` no storyboard e revise a marcação de uma palavra no começo, no meio e perto do fim. Se o gerador avisar que `coberturaTempos` está abaixo de 90%, confira palavras faltantes ou com duração estranha. Se a velocidade exigir nova tomada, use `--velocidade 0.95` ou `1.05` mediante autorização quando houver cobrança. Qualquer recorte ou deslocamento no áudio deve ser aplicado aos tempos correspondentes.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| "Python não encontrado" | Instalar o Python 3.11 (python.org, marcando "Add to PATH") e rodar `instalar` de novo |
| Download falhou no meio | rodar `instalar` de novo (continua de onde parou) |
| Legenda adiantada/atrasada em algumas palavras | números e nomes difíceis; escreva por extenso/como se fala e gere de novo |
| ElevenLabs 401 | chave errada no `.env` |
| ElevenLabs 402 | créditos acabaram |
| Voz robótica no Kokoro | ajuste `--velocidade` ou pontuação; ou use a voz paga |

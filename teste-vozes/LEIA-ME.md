# Amostra de voz — ElevenLabs

Ouça `amostra-lucas-15s.wav`: quinze segundos exatos, em português brasileiro, com a voz masculina **Lucas — Engaging, Captivating and Kind**.

O trecho contém o gancho e as cinco frases seguintes do roteiro mais recente, `projects/cade-a-borracha-do-pneu-careca/narracao.txt`. O texto está em `amostra-lucas-15s.txt`.

A voz foi escolhida pelos metadados da biblioteca da ElevenLabs: masculina, sotaque brasileiro, estilo casual e uso em redes sociais. A naturalidade, a clareza e o nível de energia devem ser avaliados ao ouvir a amostra.

Foram feitas duas sínteses curtas: a primeira ficou com 10,50 segundos; a segunda, com as duas frases adicionais, ficou com 15,79 segundos. Um ajuste local de ritmo de aproximadamente seis por cento, sem mudar o tom, e uma breve pausa final completam os quinze segundos. A geração usou o comando de narração do próprio pack, por meio de sua função `gerarNarracao`.

Verificação concluída: áudio integralmente decodificado, 44.100 Hz, mono, quinze segundos exatos, sem amostras saturadas. As 52 palavras possuem tempos; os arquivos de palavras e frases ao lado do áudio já refletem o ajuste local de ritmo.

O provedor padrão em `config/voz.json` foi alterado para ElevenLabs, com a voz Lucas. A configuração anterior está em `config-voz-anterior.json`.

O arquivo `.env` contém `ELEVENLABS_API_KEY`, a variável esperada pelo pack. A autenticação foi aceita. O conteúdo do `.env` foi conferido antes e depois e permaneceu idêntico. A chave não foi exibida, alterada nem copiada para outro arquivo. O resultado dessa conferência está em `verificacao-env.json`, sem credenciais.

Referência para a seleção por idioma e gênero: [biblioteca de vozes — documentação da ElevenLabs](https://elevenlabs.io/docs/api-reference/voices/voice-library/get-shared).

Voz na biblioteca: <https://elevenlabs.io/voice-library?voiceId=7lu3ze7orhWaNeSPowWx>.

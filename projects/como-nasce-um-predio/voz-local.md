# Reutilização da voz existente

O repositório indicado fica em G:\Ia\kokoro-main. Os pesos e a voz pf_dora estão no cache local Hugging Face do usuário. O pack originalmente usa Kokoro ONNX; estes arquivos existentes são da versão PyTorch.

Foi acrescentado suporte opcional a runtime=pytorch no gerador de voz do pack. O caminho ONNX permanece como padrão. A configuração aponta para o modelo e a voz existentes, sem copiá-los nem baixá-los de novo. As bibliotecas e o Whisper ficam no ambiente isolado .voz/.

Nenhum arquivo de engine/ ou assets/ foi alterado. Sem chave de API ou serviço pago.
Teste concluído: áudio de 5,98 s, quinze palavras, cobertura de alinhamento de 100%. Síntese e alinhamento locais.

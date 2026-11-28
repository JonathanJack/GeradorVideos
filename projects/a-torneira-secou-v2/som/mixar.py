"""Monta a trilha contínua e os efeitos de A torneira secou — V2."""

import json
from pathlib import Path
import subprocess

import numpy as np


TAXA = 48000
PASTA = Path(__file__).resolve().parent
PROJETO = PASTA.parent


def amostras(segundos):
    return round(segundos * TAXA)


def ganho(nivel):
    return 10 ** (nivel / 20)


def ler_audio(caminho, canais, filtro=None):
    comando = ["ffmpeg", "-v", "error", "-i", str(caminho), "-ac", str(canais),
               "-ar", str(TAXA)]
    if filtro:
        comando.extend(["-af", filtro])
    comando.extend(["-f", "f32le", "-"])
    dados = subprocess.check_output(comando)
    return np.frombuffer(dados, dtype="<f4").reshape(-1, canais)


def curva(tempos, pontos):
    segundos, valores = np.asarray(pontos).T
    return np.interp(tempos, segundos, valores).astype(np.float32)


def montar_chuva(config, tempos):
    gravação = ler_audio(PASTA / "chuva.flac", 2)
    quadros = len(tempos)
    if quadros <= len(gravação):
        chuva = gravação[:quadros].copy()
    else:
        cruzamento = amostras(0.65)
        excedente = quadros - len(gravação)
        chuva = np.concatenate((gravação, gravação[cruzamento:cruzamento + excedente])).copy()
        peso = np.linspace(0, 1, cruzamento, dtype=np.float32)[:, None]
        chuva[len(gravação) - cruzamento:len(gravação)] *= 1 - peso
        chuva[len(gravação) - cruzamento:len(gravação)] += gravação[:cruzamento] * peso
    chuva *= ganho(curva(tempos, config["chuvaDb"]))[:, None]
    return chuva


def aplicar_efeito(trilha, tempos, cue):
    caminho = PASTA / (cue["arquivo"] + ".flac")
    audio = ler_audio(caminho, 2)
    começo_source = amostras(cue.get("corte", 0))
    início = amostras(cue["em"])
    máximo = min(len(trilha) - início, amostras(cue.get("duracao", len(audio) / TAXA)))
    endereços = slice(começo_source, começo_source + máximo)
    efeito = audio[endereços].copy()
    destino = slice(início, início + len(efeito))
    níveis = cue["db"]

    if "filtro" in cue:
        filtrado = ler_audio(caminho, 2, "lowpass=f=" + str(cue["filtro"]["hz"]))[endereços]
        proporção = curva(tempos[destino], cue["filtro"]["proporcao"])[:, None]
        efeito = efeito * (1 - proporção) + filtrado * proporção
    if "ajusteDb" in cue:
        níveis += curva(tempos[destino], cue["ajusteDb"])[:, None]
    if "fimSuave" in cue:
        curva_fim = np.linspace(1, 0, amostras(cue["fimSuave"]), dtype=np.float32)[:, None]
        efeito[-len(curva_fim):] *= curva_fim
    trilha[destino] += efeito * ganho(níveis)


def main():
    config = json.loads((PASTA / "montagem.json").read_text(encoding="utf-8"))
    duracao = config["duracao"]
    tempos = np.arange(amostras(duracao), dtype=np.float32) / TAXA
    voz = ler_audio(PROJETO / "narracao.mp3", 1)
    if len(voz) > len(tempos):
        raise ValueError("A trilha seria curta demais para a narração.")

    trilha = montar_chuva(config, tempos)
    for cue in config["efeitos"]:
        aplicar_efeito(trilha, tempos, cue)
    trilha[:len(voz)] += voz * ganho(config["vozDb"])
    fim = amostras(0.085)
    trilha[-fim:] *= np.linspace(1, 0, fim, dtype=np.float32)[:, None]
    trilha *= min(1, ganho(-1.5) / np.max(np.abs(trilha)))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "2",
         "-i", "-", "-c:a", "pcm_s24le", str(PROJETO / "trilha.wav")],
        input=np.asarray(trilha, dtype="<f4").tobytes(), check=True,
    )
    print(f"Trilha estéreo de {duracao:g} s com a narração contínua e os efeitos.")


if __name__ == "__main__":
    main()

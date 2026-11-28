"""Monta a narração em tomada única com os efeitos sincronizados."""

import json
from math import sqrt
from pathlib import Path
import subprocess

import numpy as np


TAXA = 48_000
SOM = Path(__file__).resolve().parent
PROJETO = SOM.parent


def amostras(segundos):
    return round(segundos * TAXA)


def ganho(decibeis):
    return 10 ** (decibeis / 20)


def ler_audio(caminho, canais, filtro=None):
    comando = [
        "ffmpeg", "-v", "error", "-i", str(caminho), "-ac", str(canais), "-ar", str(TAXA)
    ]
    if filtro:
        comando += ["-af", filtro]
    comando += ["-f", "f32le", "-"]
    return np.frombuffer(subprocess.check_output(comando), dtype="<f4").reshape(-1, canais)


def interpolar(tempos, marcadores):
    segundos, valores = np.asarray(marcadores).T
    return np.interp(tempos, segundos, valores).astype(np.float32)


def voz_continua(decibeis):
    voz = ler_audio(PROJETO / "narracao.mp3", 1) * ganho(decibeis)
    limite = .69
    cauda = .16
    magnitude = np.abs(voz)
    excesso = magnitude > limite
    magnitude[excesso] = limite + cauda * np.tanh((magnitude[excesso] - limite) / cauda)
    return np.copysign(magnitude, voz)


def aplicar_efeito(trilha, tempos, acervo, cue):
    filtro = cue.get("filtro")
    nome = cue["arquivo"]
    chave = nome, filtro
    if chave not in acervo:
        acervo[chave] = ler_audio(SOM / (nome + ".flac"), 1, filtro)[:, 0]
    original = acervo[chave]
    comeco = amostras(cue["em"])
    comprimento = min(len(original), len(trilha) - comeco)
    destino = slice(comeco, comeco + comprimento)
    efeito = original[:comprimento] * ganho(cue["db"])
    if "ganhosDb" in cue:
        efeito *= ganho(interpolar(tempos[destino], cue["ganhosDb"]))

    panoramica = cue.get("pan", 0)
    trilha[destino] += efeito[:, None] * np.array(
        [sqrt(1 - panoramica), sqrt(1 + panoramica)], dtype=np.float32
    )

    for segundos, decibeis in cue.get("reflexos", []):
        atraso = comeco + amostras(segundos)
        cabe = min(comprimento, len(trilha) - atraso)
        if cabe > 0:
            trilha[atraso:atraso + cabe] += efeito[:cabe, None] * ganho(decibeis)


def main():
    config = json.loads((SOM / "montagem.json").read_text(encoding="utf-8"))
    duracao = config["duracao"]
    tempos = np.arange(amostras(duracao), dtype=np.float32) / TAXA
    voz = voz_continua(config["vozDb"])
    if len(voz) > len(tempos):
        raise ValueError("A duração da mixagem precisa conter a narração inteira.")
    chuva = ler_audio(SOM / "chuva.flac", 2, config["chuvaFiltro"])
    trilha = chuva[:len(tempos)].copy()
    trilha *= ganho(interpolar(tempos, config["chuvaDb"]))[:, None]

    acervo = {}
    for cue in config["efeitos"]:
        aplicar_efeito(trilha, tempos, acervo, cue)
    trilha[:len(voz)] += voz
    fim = amostras(.115)
    trilha[-fim:] *= np.linspace(1, 0, fim, dtype=np.float32)[:, None]
    trilha *= min(1, ganho(-1.6) / np.max(np.abs(trilha)))

    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "2",
         "-i", "-", "-c:a", "pcm_s24le", str(PROJETO / "trilha.wav")],
        input=np.asarray(trilha, dtype="<f4").tobytes(),
        check=True,
    )
    print(f"Trilha estereo de {duracao:g} s com a narracao continua.")


if __name__ == "__main__":
    main()

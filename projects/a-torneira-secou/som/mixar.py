"""Edit the recorded phrases and assemble the episode's stereo soundtrack."""

import json
from pathlib import Path
import subprocess

import numpy as np


SR = 48_000
SOM = Path(__file__).resolve().parent
EPISODIO = SOM.parent


def ler_json(caminho):
    return json.loads(caminho.read_text(encoding="utf-8-sig"))


def escrever_json(caminho, dados):
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def decodificar(caminho, canais):
    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(caminho), "-ac", str(canais),
         "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(pcm, dtype="<f4").reshape(-1, canais)


def salvar(caminho, audio):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR),
         "-ac", str(audio.shape[1]), "-i", "-", "-c:a", "pcm_s24le", str(caminho)],
        input=np.asarray(audio, dtype="<f4").tobytes(),
        check=True,
    )


def quadro(segundos):
    return round(segundos * SR)


def ganho(decibeis):
    return 10 ** (decibeis / 20)


def editar_voz(montagem, duracao):
    original = decodificar(EPISODIO / "narracao.mp3", 1)[:, 0]
    frases = ler_json(EPISODIO / "frases.json")
    palavras = ler_json(EPISODIO / "palavras.json")
    entradas = montagem["entradasDasFrases"]

    if len(frases) != len(entradas):
        raise ValueError("Cada frase gravada precisa de um tempo de entrada.")

    voz = np.zeros(quadro(duracao), dtype=np.float32)
    frases_editadas = []
    palavras_editadas = []
    indice_palavra = 0
    for indice, (frase, entrada) in enumerate(zip(frases, entradas)):
        inicio, fim = frase["inicio"], frase["fim"]
        margem_inicial = min(0.044, (inicio - frases[indice - 1]["fim"]) / 2) if indice else 0
        margem_final = min(0.092, (frases[indice + 1]["inicio"] - fim) / 2) if indice + 1 < len(frases) else 0.092
        corte_de = max(0, quadro(inicio - margem_inicial))
        corte_ate = min(len(original), quadro(fim + margem_final))
        deslocamento = quadro(entrada) - quadro(inicio)
        posicao = corte_de + deslocamento
        trecho = original[corte_de:corte_ate].copy()
        fade_in = min(quadro(0.004), quadro(margem_inicial))
        fade_out = min(quadro(0.008), corte_ate - quadro(fim))
        if fade_in > 0:
            trecho[:fade_in] *= np.linspace(0, 1, fade_in)
        if fade_out > 0:
            trecho[-fade_out:] *= np.linspace(1, 0, fade_out)
        voz[posicao:posicao + len(trecho)] += trecho

        def realinhar(marcador):
            return {
                **marcador,
                "inicio": round(marcador["inicio"] + deslocamento / SR, 3),
                "fim": round(marcador["fim"] + deslocamento / SR, 3),
            }

        frases_editadas.append(realinhar(frase))
        while indice_palavra < len(palavras) and palavras[indice_palavra]["fim"] <= fim + 0.001:
            palavras_editadas.append(realinhar(palavras[indice_palavra]))
            indice_palavra += 1

    if len(palavras_editadas) != len(palavras):
        raise ValueError("O alinhamento da montagem precisa conter todas as palavras gravadas.")
    escrever_json(EPISODIO / "frases-montagem.json", frases_editadas)
    escrever_json(EPISODIO / "palavras-montagem.json", palavras_editadas)
    return voz * ganho(montagem["vozDb"])


def montar_efeitos(montagem, duracao):
    chuva = decodificar(SOM / "chuva.flac", 2)
    quadros = quadro(duracao)
    efeitos = chuva[:quadros].copy()
    tempos, niveis = np.asarray(montagem["chuvaDb"]).T
    chuva_db = np.interp(np.arange(quadros) / SR, tempos, niveis)
    efeitos *= ganho(chuva_db[:, None])

    sons = {}
    for efeito in montagem["efeitos"]:
        nome = efeito["arquivo"]
        if nome not in sons:
            sons[nome] = decodificar(SOM / (nome + ".flac"), 2)
        inicio = quadro(efeito["em"])
        som = sons[nome][:quadros - inicio]
        decibeis = efeito["db"]
        if "ajusteDb" in efeito:
            tempos, niveis = np.asarray(efeito["ajusteDb"]).T
            ajustes = np.interp((inicio + np.arange(len(som))) / SR, tempos, niveis)
            decibeis = decibeis + ajustes[:, None]
        efeitos[inicio:inicio + len(som)] += som * ganho(decibeis)

    entrada, saida = quadro(0.015), quadro(0.045)
    efeitos[:entrada] *= np.linspace(0, 1, entrada)[:, None]
    efeitos[-saida:] *= np.linspace(1, 0, saida)[:, None]
    return efeitos


def main():
    montagem = ler_json(SOM / "montagem.json")
    duracao = montagem["duracao"]
    voz = editar_voz(montagem, duracao)
    efeitos = montar_efeitos(montagem, duracao)
    trilha = efeitos + voz[:, None]
    teto = ganho(-1.4)
    trilha *= min(1, teto / np.max(np.abs(trilha)))
    salvar(EPISODIO / "narracao-montagem.wav", voz[:, None])
    salvar(EPISODIO / "trilha.wav", trilha)
    print(f"Trilha estereo de {duracao:g} s montada com a voz e os efeitos.")


if __name__ == "__main__":
    main()

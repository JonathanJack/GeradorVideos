"""Gera efeitos originais de metal, dobradiça e tecido a 48 kHz."""

from pathlib import Path
import subprocess

import numpy as np


TAXA = 48_000
SOM = Path(__file__).resolve().parent
RNG = np.random.default_rng(24940)


def tempo(duracao):
    return np.arange(round(duracao * TAXA)) / TAXA


def ruido(t, grave, agudo):
    frequencias = np.fft.rfftfreq(len(t), 1 / TAXA)
    espectro = np.fft.rfft(RNG.standard_normal(len(t)))
    resposta = (1 - np.exp(-(frequencias / grave) ** 4)) * np.exp(-(frequencias / agudo) ** 4)
    dados = np.fft.irfft(espectro * resposta, n=len(t))
    return dados / max(1e-6, np.max(np.abs(dados)))


def resonancias(t, parciais):
    saida = np.zeros_like(t)
    for hz, volume, duracao in parciais:
        fase = RNG.uniform(0, np.pi / 3)
        saida += volume * np.sin(2 * np.pi * hz * t + fase) * np.exp(-t / duracao)
    return saida * np.minimum(1, t / .0018)


def pulso(t, centro, largura):
    return np.exp(-((t - centro) / largura) ** 2)


def salvar(nome, som, pico):
    som = som * (10 ** (pico / 20) / np.max(np.abs(som)))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1",
         "-i", "-", "-sample_fmt", "s32", str(SOM / (nome + ".flac"))],
        input=np.asarray(som, dtype="<f4").tobytes(),
        check=True,
    )


def rangido():
    t = tempo(1.68)
    pulsos = .53 * pulso(t, .19, .15) + .72 * pulso(t, .56, .22) + .58 * pulso(t, 1.13, .28)
    frequencia = 111 + 59 * np.sin(2.1 * np.pi * t) + 22 * np.sin(11 * np.pi * t)
    fase = 2 * np.pi * np.cumsum(frequencia) / TAXA
    friccao = .47 * ruido(t, 89, 1850) + .41 * ruido(t, 230, 580)
    corpo = .52 * np.tanh(2.5 * np.sin(fase) + .4 * np.sin(fase * 1.87))
    squeak = .09 * np.sin(fase * 5.3) * pulso(t, .58, .24)
    irregularidade = .65 + .17 * np.sin(100 * t) + .17 * np.sin(277 * t)
    return (friccao + corpo + squeak) * pulsos * irregularidade


def mecanismo():
    t = tempo(.23)
    trava = resonancias(t, [(286, .30, .066), (659, .2, .031), (1870, .13, .025)])
    trava += ruido(t, 320, 2700) * (.55 * np.exp(-t / .013) + .17 * pulso(t, .072, .012))
    return trava * np.minimum(1, t / .0018)


def madeira():
    t = tempo(.34)
    corpo = resonancias(t, [(79, .33, .057), (129, .45, .062), (312, .21, .045)])
    return corpo + .32 * ruido(t, 78, 1300) * np.exp(-t / .023) * np.minimum(1, t / .0011)


def moeda(alta):
    t = tempo(.62)
    modos = [(740, .13, .074), (1182, .19, .086), (1957, .43, .077),
             (2854, .30, .047), (4388, .34, .035), (6810, .18, .021)]
    fator = 1.15 if alta else .86
    som = resonancias(t, [(hz * fator, volume, decaimento) for hz, volume, decaimento in modos])
    som += .31 * ruido(t, 1700, 9000) * np.exp(-t / .009) * np.minimum(1, t / .001)
    atraso = round((.072 if alta else .057) * TAXA)
    som[atraso:] += .125 * resonancias(t[:len(t) - atraso], [(1514 * fator, .78, .046), (2851 * fator, .39, .029)])
    return som


def lata():
    t = tempo(.77)
    som = resonancias(t, [(395, .44, .14), (542, .31, .11), (923, .34, .092),
                         (1575, .23, .105), (2384, .32, .075), (4003, .13, .055)])
    som += .31 * ruido(t, 330, 5200) * np.exp(-t / .026) * np.minimum(1, t / .0014)
    return som


def tecido():
    t = tempo(.94)
    corpo = .72 * ruido(t, 170, 1580) + .22 * ruido(t, 1400, 4800)
    gesto = .5 * pulso(t, .24, .14) + .75 * pulso(t, .58, .18)
    return corpo * gesto


def main():
    for nome, som, pico in (
        ("porta-rangido", rangido(), -10),
        ("macaneta", mecanismo(), -9),
        ("madeira-toque", madeira(), -9),
        ("moeda-clara", moeda(True), -3),
        ("moeda-grave", moeda(False), -3),
        ("lata-toque", lata(), -3),
        ("tecido", tecido(), -15),
    ):
        salvar(nome, som, pico)


if __name__ == "__main__":
    main()

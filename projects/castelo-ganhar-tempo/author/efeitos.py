"""Desenho de som original com ondas, ruído filtrado e posição estéreo."""

from array import array
from math import exp, pi, sin, sqrt
from pathlib import Path
from random import Random
import wave

RATE = 48000
SECONDS = 60
TAU = 2 * pi
random = Random(7149)
mix = array('f', [0]) * (2 * RATE * SECONDS)
destination = Path(__file__).resolve().parents[1] / 'efeitos.wav'


def add(at, length, sound, volume, pan=0):
    start = round(at * RATE)
    left, right = sqrt((1 - pan) / 2), sqrt((1 + pan) / 2)
    for sample in range(min(round(length * RATE), RATE * SECONDS - start)):
        value = sound(sample / RATE) * volume
        index = (start + sample) * 2
        mix[index] += value * left
        mix[index + 1] += value * right


def noise():
    return 2 * random.random() - 1


def filtered_noise(smoothing):
    level = 0.0

    def sample():
        nonlocal level
        level += (noise() - level) * smoothing
        return level

    return sample


def envelope(t, length, start, end):
    return min(1, t / start, (length - t) / end)


def air(at, length, volume, pan):
    soft = filtered_noise(.015)
    slow = filtered_noise(.0025)

    def wind(t):
        swell = .8 + .16 * sin(TAU * (.24 * t + .01 * sin(t))) + .07 * sin(TAU * .53 * t)
        return envelope(t, length, .16, .22) * swell * (soft() * .48 + slow() * 1.6)

    add(at, length, wind, volume, pan)


def impact(at, volume, pitch=95, duration=.31, pan=0, grit=.42):
    rough = filtered_noise(.11)

    def hit(t):
        thud = sin(TAU * (pitch * t - pitch * .54 * t * t)) * exp(-t / (duration * .20))
        debris = rough() * exp(-t / (duration * .32))
        return min(1, t / .004) * ((1 - grit) * thud + grit * debris)

    add(at, duration, hit, volume, pan)


def sweep(at, length, volume, low, high, pan=0, rasp=.26):
    grains = filtered_noise(.18)
    delta = (high - low) / (2 * length)

    def sound(t):
        angle = TAU * (low * t + delta * t * t)
        signal = sin(angle + .24 * sin(TAU * 19.7 * t))
        return envelope(t, length, min(.06, length / 3), min(.13, length / 3)) * (
            .51 * signal + .12 * sin(angle * 2.33) + rasp * grains()
        )

    add(at, length, sound, volume, pan)


def bell(at, pan):
    for delay, strike in [(0, 1), (.47, .62)]:
        def ring(t):
            partials = (
                .33 * sin(TAU * 244 * t) * exp(-t / .64)
                + .45 * sin(TAU * 491 * t) * exp(-t / .43)
                + .25 * sin(TAU * 584 * t + .13) * exp(-t / .28)
                + .13 * sin(TAU * 735 * t + .3) * exp(-t / .18)
                + .12 * sin(TAU * 1004 * t) * exp(-t / .19)
                + .08 * sin(TAU * 1381 * t) * exp(-t / .06)
            )
            return envelope(t, 1.85, .003, .25) * partials

        add(at + delay, 1.85, ring, .14 * strike, pan)


def steps(at, count, volume, pan):
    for index in range(count):
        time = at + index * .465
        impact(time, volume * random.uniform(.76, 1.05), 60 + (index % 2) * 18, .19, pan, .65)
        impact(time + .069, volume * .29, 124, .10, pan * .8, .87)


air(0, 20, .065, -.30)
air(0, 20, .040, .42)
air(22, 38, .059, -.30)
air(22, 38, .038, .42)

impact(1.1, .22, 119, .23, -.17, .63)
for t in [4.18, 4.56, 4.87, 5.21, 5.8, 6.14, 6.69, 7.12, 7.45, 8.18]:
    impact(t, .11, random.uniform(87, 170), .20, random.uniform(-.40, .35), .73)

steps(12.92, 11, .112, .19)
bell(17.75, -.15)
impact(18.48, .20, 87, .24, -.19, .58)
impact(18.62, .087, 154, .16, -.08, .33)
for t, volume in [(18.72, .046), (18.85, .036), (19.01, .031), (19.16, .016)]:
    impact(t, volume, 171, .10, .17, .55)

grit = filtered_noise(.31)


def tape(t):
    phase = TAU * (435 * t + 185 * t * t + 65 * sin(t * .8))
    speed = 1 + .15 * sin(TAU * 19.5 * t) + .06 * sin(TAU * 36 * t)
    noise_band = (noise() - grit()) * .44
    reel = (.17 * sin(phase) + .065 * sin(phase * 1.51)) * speed
    return envelope(t, 1.98, .075, .13) * (noise_band + reel)


add(20.01, 1.98, tape, .16)
impact(20.01, .11, 185, .18, 0, .84)
impact(22.025, .23, 106, .32, -.22, .78)
sweep(22.09, .30, .049, 468, 365, -.22, .61)
impact(24.93, .18, 76, .31, .19, .54)
for t in [26.0, 26.63, 27.22, 27.79, 28.39, 28.9]:
    impact(t, .059, 63, .21, .12, .75)
    sweep(t, .22, .022, 611, 552, .12)

water_a, water_b = filtered_noise(.09), filtered_noise(.008)


def water(t):
    ripples = .69 + .18 * sin(TAU * 4.15 * t) + .12 * sin(TAU * .8 * t)
    return envelope(t, 26.9, 1.75, .75) * ripples * (water_a() + .7 * water_b())


add(33.10, 26.90, water, .095, .16)
for t, length, pitch in [(36.62, .62, 247), (37.17, .43, 212), (38.3, .52, 177), (49.0, .63, 172), (49.68, .52, 188), (50.14, .57, 221)]:
    sweep(t, length, .070, pitch, pitch * .71, -.14, .46)
    impact(t + .11, .071, 141, .15, -.15, .77)
impact(38.92, .21, 61, .51, -.08, .31)
for t in [39.55, 40.1, 40.64, 41.15, 41.65]:
    impact(t, .081, 143, .24, -.17, .42)

steps(42.02, 6, .112, .19)
bell(44.75, -.15)
for t in [45.93, 46.31, 46.72, 47.14, 47.55, 47.98, 48.39, 48.81, 49.19, 49.55]:
    impact(t, .087, 145 if 46.2 <= t <= 48.65 else 85, .20, -.15, .46)
impact(50.75, .23, 58, .57, -.08, .32)
impact(54.1, .046, 198, .12, -.19, .88)

samples = array('h', (round(max(-1, min(1, sample)) * 32767) for sample in mix))
with wave.open(str(destination), 'wb') as track:
    track.setnchannels(2)
    track.setsampwidth(2)
    track.setframerate(RATE)
    track.writeframes(samples.tobytes())

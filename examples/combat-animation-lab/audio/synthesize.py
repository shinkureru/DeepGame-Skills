#!/usr/bin/env python3
"""Deterministic original non-musical foley. Stdlib only; 48 kHz 16-bit mono PCM.

The signals below are synthesis recipes (filtered noise, inharmonic resonances,
and decay envelopes), not recordings, a score, or transcriptions.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import random
import struct
import wave
from pathlib import Path

SR = 48_000
TAU = math.tau
HERE = Path(__file__).resolve().parent

# cue: duration (s), calibrated peak, source seed
SPEC = {
    "charge": (.655, .31, 788003),
    "dash": (.242, .35, 788021),
    "swing1": (.267, .32, 788029),
    "swing2": (.302, .38, 788033),
    "swing3": (.376, .41, 788039),
    "impact1": (.248, .55, 788041),
    "impact2": (.307, .64, 788047),
    "impact3": (.465, .73, 788057),
    "recover": (.321, .24, 788071),
    "backstep": (.265, .30, 788077),
}


def sat(x: float) -> float:
    return min(1., max(0., x))


def smooth(x: float) -> float:
    x = sat(x)
    return x*x*(3.-2.*x)


def pulse(t: float, origin: float, attack: float, release: float) -> float:
    a = t - origin
    return smooth(a / attack) * math.exp(-max(0., a-attack)/release)


def shape(t: float, origin: float, span: float, power: float = 1.6) -> float:
    u = (t-origin) / span
    return math.sin(math.pi*u)**power if 0. < u < 1. else 0.


def sweep(t: float, hz: float, decay: float, sweep_hz: float, rate: float) -> float:
    if t < 0.:
        return 0.
    cycles = hz * t + sweep_hz * (1.0-math.exp(-t*rate))/rate
    return math.sin(TAU*cycles) * math.exp(-t/decay)


def modes(t: float, origin: float, specs: tuple[tuple[float, float, float], ...]) -> float:
    a = t-origin
    if a < 0.:
        return 0.
    return smooth(a/.0013) * sum(g * sweep(a, f, d, 0., 20.) for f,d,g in specs)


class Noise:
    """Three independent, time varying spectral regions from a seeded source."""
    def __init__(self, seed: int):
        self.rng = random.Random(seed)
        self.low = self.mid = self.high = 0.

    def tick(self, center: float, edge: float) -> tuple[float, float, float]:
        x = self.rng.uniform(-1., 1.)
        self.low += .029 * (x-self.low)
        c = 1.-math.exp(-TAU*center/SR)
        self.mid += c * (x-self.mid)
        p = 1.-math.exp(-TAU*edge/SR)
        self.high += p * (x-self.high)
        return self.low, self.mid-self.low, self.high-self.mid


def signal(name: str, t: float, d: float, n: Noise) -> float:
    u = t/d
    if name == "charge":
        low, mid, hi = n.tick(680.+4200.*smooth(u), 7800.)
        rise = smooth(u/.58)*(1.-smooth((u-.82)/.18))
        friction = .66*mid + .35*hi + .38*low
        shimmer = sum(modes(t, o, ((f,.051,.026),(f*1.421,.032,.018)))
                      for o,f in ((.133,969.),(.287,1283.),(.431,1649.),(.511,2087.)))
        return rise*(friction*(.87+.13*math.sin(TAU*17.7*t)) + .075*sweep(t,66.,.73,112.,4.)) + shimmer
    if name == "dash":
        low, mid, hi = n.tick(900+2100*u, 7300.)
        gust = shape(t,.002,.179,1.29)*(.65*low+.63*mid+.35*hi)
        sole = pulse(t,.017,.007,.038)*(.47*sweep(t-.017,61,.044,43,34)+.38*mid)
        grit = pulse(t,.117,.009,.028)*(.55*hi+.32*mid)
        return gust+sole+grit
    if name.startswith("swing"):
        i = int(name[-1])-1
        attack = (.009,.018,.023)[i]
        span = (.192,.234,.299)[i]
        f = (1730.,965.,1360.)[i] + (3400.,2700.,3250.)[i]*smooth(u/.33)
        f *= 1.-.59*smooth((u-.51)/.49)
        low, mid, hi = n.tick(f, 8500.)
        body = (.26,.69,.89)[i]*low+(.76,.88,.83)[i]*mid+(.67,.49,.57)[i]*hi
        air = shape(t,attack,span,(1.34,1.62,1.52)[i]) * body
        lead = shape(t,attack-.006,(.067,.092,.120)[i],1.4)*(.35*hi+.50*mid)
        roll = shape(t,attack,(.112,.143,.173)[i],1.95) * .16 * sweep(t-attack,(147.,111.,82.)[i],.09,210.,18.)
        ring = modes(t, (.097,.131,.145)[i],
                     (((1889.,1247.,979.)[i], .034,.041), ((2903.,2099.,2513.)[i],.027,.028)))
        return air+lead+roll+ring
    if name.startswith("impact"):
        i = int(name[-1])-1
        low, mid, hi = n.tick((2140.,1640.,2240.)[i], 9300.)
        thump = .96 * pulse(t,.0002,.0014,.061+i*.012) * sweep(t,(87.,76.,59.)[i],.046+i*.011, (83.,102.,123.)[i],54.)
        clack = pulse(t,0.,.0007,.014+.005*i) * (.30*hi+.58*mid+.29*low)
        wood = modes(t,0., ((221.-25*i,.032+i*.006,.195),(447.-39*i,.019,.111),(771.-31*i,.018,.075)))
        ring = modes(t,.002, ((1937.-189*i,.027+i*.004,.103),(3089.+113*i,.014,.052),(4297.+62*i,.011,.040)))
        if i:
            ring += modes(t,.031+i*.004, ((658.+17*i,.021,.065),(1219.,.018,.036)))
        dust = pulse(t, .028,.009,.035+.008*i) * (.22*mid+.17*low+.16*hi)
        if i == 2:
            dust += pulse(t,.093,.013,.050)*(.25*low+.24*mid) + .38*shape(t,.003,.167)*sweep(t,43,.085,81,32.)
        return thump+clack+wood+ring+dust
    if name == "recover":
        _, mid, hi = n.tick(1350.-600.*u, 7800.)
        fold = shape(t,.022,.206,1.31)*(.56*mid+.31*hi)
        brace = pulse(t,.139,.004,.034)*(.43*mid+.31*hi)
        return fold+brace+modes(t,.142,((689.,.029,.088),(1687.,.033,.094),(2521.,.025,.035)))
    if name == "backstep":
        low, mid, hi = n.tick(2620.-1300.*u, 8100.)
        puff = shape(t,.001,.169,1.44)*(.66*mid+.49*hi+.35*low)
        seat = pulse(t,.096,.0026,.043)*(.74*sweep(t-.096,63,.054,86,46)+.59*mid+.32*hi)
        return puff+seat
    raise ValueError(f"Unknown cue: {name}")


def create(name: str) -> list[int]:
    d, target, seed = SPEC[name]
    noise = Noise(seed)
    dry = [signal(name,i/SR,d,noise) for i in range(round(d*SR))]
    # Quiet dual room reflections keep individual hit edges readable.
    taps = ((round(.0187*SR),.107),(round(.0349*SR),.061),(round(.0531*SR),.031))
    out = []
    dc = 0.
    for i, a in enumerate(dry):
        # High-pass away random subsonic offsets. No dynamic music content.
        a += sum(dry[i-j]*k for j,k in taps if i>=j)
        dc += .00365 * (a-dc)
        edge = smooth(i/(SR*.0012))*smooth((len(dry)-1-i)/(SR*.024))
        out.append(math.tanh((a-dc)*1.38)*edge)
    peak = max(abs(v) for v in out)
    return [round(v/peak*target*32767) for v in out]


def write(path: Path, pcm: list[int]) -> None:
    with wave.open(str(path),'wb') as output:
        output.setparams((1,2,SR,len(pcm),'NONE','not compressed'))
        output.writeframes(struct.pack('<'+'h'*len(pcm),*pcm))


def db(x: float) -> float:
    return round(20*math.log10(max(1e-12,x)),2)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output", type=Path, default=HERE.parent/'web/assets/audio')
    p.add_argument("--report", type=Path, default=HERE/'checks.json')
    p.add_argument("--proof", type=Path, help="Optional local sound-only cue montage; not a timing claim about the integrated animation")
    a = p.parse_args()
    a.output.mkdir(parents=True, exist_ok=True)
    a.report.parent.mkdir(parents=True, exist_ok=True)
    cues = {}
    montage = []
    for name in SPEC:
        pcm = create(name)
        file = a.output/(name+'.wav')
        write(file,pcm)
        cues[name] = {"samples":len(pcm),"lengthSec":round(len(pcm)/SR,4),
                      "peakDbFS":db(max(abs(x) for x in pcm)/32768),
                      "rmsDbFS":db(math.sqrt(sum(x*x for x in pcm)/len(pcm))/32768),
                      "clippedSamples":sum(abs(x)>=32767 for x in pcm),
                      "startEndSamples":[pcm[0],pcm[-1]],"bytes":file.stat().st_size,
                      "sha256":hashlib.sha256(file.read_bytes()).hexdigest()}
        if a.proof:
            montage.extend(pcm)
            montage.extend([0]*(SR//5))
    a.report.write_text(json.dumps({"sampleRate":SR,"channels":1,"encoding":"PCM16LE","files":cues},
                                  indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    if a.proof:
        a.proof.parent.mkdir(parents=True,exist_ok=True)
        write(a.proof,montage)
    print(f"{len(cues)} original SFX; {sum(x['bytes'] for x in cues.values()):,} bytes; zero clipped samples")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Menü görsellerini Bonin flash stüdyo tonuna yaklaştırır (şeffaf PNG)."""
from __future__ import annotations

import os
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MENU = os.path.join(ROOT, "public", "menu")
ASSETS = "/Users/umutcanavci/.cursor/projects/Users-umutcanavci-Desktop-Bonin-Men/assets"
REF = os.path.join(MENU, "tiramisu.png")
TARGET_W = 1024

SOURCE_MAP = {
    "citoles.png": "Citoles-1819b6d3-e3f0-4675-a6d6-a197ff84deb6.png",
    "klasik-kruvasan.png": "Klasik_Kruvasan-6ce4ddc5-22f4-423f-8a65-bdd763e60edc.png",
    "mivora.png": "Mivora-64e2b363-2248-49ba-9518-0e620a3f6fbf.png",
    "mivora-beyaz.png": "Mivora_-_2-edcf4a3f-20ff-4c5e-b82f-8b8d8f309024.png",
    "chocolatte-pera.png": "Chocolatte_Pera-5bad91fc-d743-4db3-82df-a9a006cc8be4.png",
    "prenses.png": "Prenses-e4ff6237-1a1d-4b80-b608-d779f8639839.png",
    "danish-kruvasan.png": "Danish_Kruvasan-f241a18d-11c7-4051-a230-9d8a63cf5ba5.png",
    "fistikli-cookie.png": "F_st_kl__Cookie-bbf44df0-c6e9-4a9e-bd31-48670f819e0c.png",
    "kup-kruvasan.png": "Ku_p_Kruvasan-e8c7972b-e875-4d6f-b0c8-a5d0d4354d28.png",
    "puro-chocolatta.png": "puro_Chocolatta-ee45926b-8c9c-40c2-bfaa-2d17f18dd6f7.png",
}


def lum(r: float, g: float, b: float) -> float:
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def chroma(r: float, g: float, b: float) -> float:
    return max(r, g, b) - min(r, g, b)


def alpha_from_bg(r: int, g: int, b: int, thr: int = 36, soft: int = 32) -> int:
    m = max(r, g, b)
    if m <= thr:
        return 0
    if m < thr + soft:
        return int(255 * (m - thr) / soft)
    return 255


def despill(r: float, g: float, b: float, a: int) -> tuple[float, float, float]:
    if a >= 250:
        return r, g, b
    f = a / 255.0
    if f < 0.05:
        return r, g, b
    # Siyah arka plan kalıntısını aç
    r, g, b = r / f, g / f, b / f
    damp = min(1.0, (255 - a) / 80.0)
    r = r + (255 - r) * damp * 0.12
    g = g + (255 - g) * damp * 0.12
    b = b + (255 - b) * damp * 0.12
    return min(255, r * f), min(255, g * f), min(255, b * f)


def ref_luminance_cdf(path: str) -> tuple[list[int], list[float]]:
    im = Image.open(path).convert("RGBA")
    hist = [0] * 256
    for r, g, b, a in im.getdata():
        if a < 128:
            continue
        L = int(lum(r, g, b))
        hist[L] += 1
    total = sum(hist)
    if total == 0:
        return list(range(256)), [i / 255 for i in range(256)]
    cdf: list[float] = []
    run = 0
    for c in hist:
        run += c
        cdf.append(run / total)
    return list(range(256)), cdf


def build_lut(src_cdf: list[float], ref_cdf: list[float]) -> list[int]:
    lut = [0] * 256
    j = 0
    for i in range(256):
        while j < 255 and src_cdf[i] > ref_cdf[j]:
            j += 1
        lut[i] = j
    return lut


def flash_grade(r: float, g: float, b: float) -> tuple[float, float, float]:
    exp = 1.1
    r, g, b = r * exp, g * exp, b * exp

    L = lum(r, g, b)
    shadow = max(0.0, 1 - L / 255)
    lift = 14 * shadow**1.45
    r, g, b = r + lift, g + lift, b + lift

    ch = chroma(r, g, b)
    if L > 160 and ch < 38:
        t = min(1.0, (L - 160) / 75)
        tr, tg, tb = 252, 247, 239
        r += (tr - r) * t * 0.5
        g += (tg - g) * t * 0.5
        b += (tb - b) * t * 0.5

    if ch > 45 and 40 < L < 210:
        avg = (r + g + b) / 3
        sat = 1.07
        r = avg + (r - avg) * sat
        g = avg + (g - avg) * sat
        b = avg + (b - avg) * sat

    contrast = 1.05
    r = (r - 128) * contrast + 128
    g = (g - 128) * contrast + 128
    b = (b - 128) * contrast + 128

    return (
        max(0, min(255, r)),
        max(0, min(255, g)),
        max(0, min(255, b)),
    )


def process_file(src_path: str, out_path: str, ref_lut: list[int]) -> None:
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    src = list(im.getdata())
    out: list[tuple[int, int, int, int]] = []

    for r, g, b, _a in src:
        a = alpha_from_bg(r, g, b)
        if a == 0:
            out.append((0, 0, 0, 0))
            continue
        r, g, b = despill(float(r), float(g), float(b), a)
        L = int(lum(r, g, b))
        mapped = ref_lut[L] / 255.0
        scale = 0.55 + mapped * 0.65
        r, g, b = r * scale, g * scale, b * scale
        r, g, b = (min(255.0, r), min(255.0, g), min(255.0, b))
        r, g, b = flash_grade(r, g, b)
        out.append((int(r), int(g), int(b), a))

    im2 = Image.new("RGBA", (w, h))
    im2.putdata(out)
    im2 = im2.filter(ImageFilter.UnsharpMask(radius=1.2, percent=85, threshold=2))

    nw = TARGET_W
    nh = max(1, round(h * (TARGET_W / w)))
    im2 = im2.resize((nw, nh), Image.Resampling.LANCZOS)
    im2.save(out_path, optimize=True)


def main() -> None:
    if not os.path.isfile(REF):
        raise SystemExit(f"Referans yok: {REF}")
    _, ref_cdf = ref_luminance_cdf(REF)

    for out_name, src_name in SOURCE_MAP.items():
        src_path = os.path.join(ASSETS, src_name)
        if not os.path.isfile(src_path):
            print("SKIP (kaynak yok):", src_name)
            continue
        tmp = Image.open(src_path).convert("RGBA")
        src_hist = [0] * 256
        for r, g, b, _ in tmp.getdata():
            a = alpha_from_bg(r, g, b)
            if a < 128:
                continue
            src_hist[int(lum(r, g, b))] += 1
        total = sum(src_hist)
        src_cdf = []
        run = 0
        for c in src_hist:
            run += c
            src_cdf.append(run / total if total else 0)
        ref_lut = build_lut(src_cdf, ref_cdf)

        out_path = os.path.join(MENU, out_name)
        process_file(src_path, out_path, ref_lut)
        print("OK", out_name)

    print("Bitti.")


if __name__ == "__main__":
    main()
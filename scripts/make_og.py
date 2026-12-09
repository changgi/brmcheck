#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Brmcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (241, 238, 243)
CARD = (251, 250, 253)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (206, 200, 214)
PLUM = (61, 47, 82)
PLUM_2 = (85, 70, 107)
RUST = (138, 59, 42)
CREAM = (230, 224, 236)
TRACK = (224, 219, 230)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Brmcheck">\n'
    '<rect width="64" height="64" rx="13" fill="#3d2f52"/>\n'
    '<path d="M20 17h24M20 17v9M44 17v9M32 26v8M20 26v8M44 26v8" stroke="#e6e0ec" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<rect x="13" y="34" width="18" height="8" rx="2" fill="#e6e0ec"/>\n'
    '<rect x="35" y="34" width="16" height="8" rx="2" fill="#e6e0ec"/>\n'
    '<rect x="23" y="47" width="18" height="8" rx="2" fill="#8a3b2a"/>\n'
    '</svg>\n'
)


def tree(d, s, cx, cy, paper, ink, rust):
    """업무기능분류 — 위 한 마디에서 둘, 다시 하나로 내려가는 가지."""
    d.line([cx, cy - 12 * s, cx, cy - 5 * s], fill=ink, width=max(1, int(2 * s)))
    d.line([cx - 12 * s, cy - 5 * s, cx + 12 * s, cy - 5 * s], fill=ink, width=max(1, int(2 * s)))
    d.line([cx - 12 * s, cy - 5 * s, cx - 12 * s, cy + 1 * s], fill=ink, width=max(1, int(2 * s)))
    d.line([cx + 12 * s, cy - 5 * s, cx + 12 * s, cy + 1 * s], fill=ink, width=max(1, int(2 * s)))
    d.rounded_rectangle([cx - 16 * s, cy + 1 * s, cx - 8 * s, cy + 5 * s], radius=max(1, int(1 * s)), fill=paper)
    d.rounded_rectangle([cx + 8 * s, cy + 1 * s, cx + 16 * s, cy + 5 * s], radius=max(1, int(1 * s)), fill=paper)
    d.line([cx - 12 * s, cy + 6 * s, cx - 12 * s, cy + 10 * s], fill=ink, width=max(1, int(1.6 * s)))
    d.line([cx - 12 * s, cy + 10 * s, cx - 4 * s, cy + 10 * s], fill=ink, width=max(1, int(1.6 * s)))
    d.rounded_rectangle([cx - 6 * s, cy + 12 * s, cx + 6 * s, cy + 16 * s], radius=max(1, int(1 * s)), fill=rust)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=PLUM)
        tree(d, s * 1.05, 32 * s, 30 * s, CREAM, CREAM, (138, 59, 42))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([[x, 0, x, H]][0], fill=(233, 229, 238), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(233, 229, 238), width=1)
    d.rectangle([0, 0, W, 10], fill=PLUM)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=PLUM)
    tree(d, 1.05, 91, 82, CREAM, CREAM, (138, 59, 42))
    d.text((136, 50), "Brmcheck", font=serif_b(38), fill=INK)
    d.text((138, 106), "업무기능분류 단위과제 점검 · unit task schedule", font=sans(17), fill=MUT)

    d.text((64, 172), "이 단위과제,", font=serif_b(52), fill=INK)
    d.text((64, 238), "보존기간을", font=serif_b(50), fill=INK)
    d.text((64, 304), "걸 수 있는가", font=serif_b(50), fill=INK)
    d.text((64, 388), "계층·명명·정의·근거·보존기간·처분·중복·검토.", font=sans(20), fill=INK2)
    d.text((64, 422), "여덟 신호로 기준표를 판정합니다.", font=sans(20), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛시청 2026년 대장", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 227, 220), outline=RUST, width=2)
    d.text((798, 198), "D", font=serif_b(40), fill=RUST)
    d.text((866, 190), "59.4", font=serif_b(50), fill=PLUM)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    d.text((770, 288), "정책영역별 단위과제", font=sans_b(13), fill=MUT)
    heights = [28, 28, 42, 14, 28, 28]
    for i, h in enumerate(heights):
        x = 774 + i * 58
        d.rounded_rectangle([x, 384 - h, x + 40, 384], radius=3, fill=(RUST if i == 5 else PLUM_2))
        d.text((x + 12, 390), str([2, 2, 3, 1, 2, 2][i]), font=mono(11), fill=FAINT)

    d.text((770, 418), "보존기간 없음 9 · 중복 2쌍", font=sans_b(15), fill=RUST)
    d.text((770, 442), "검토 지남 1 · 포괄어 이름 1", font=sans(14), fill=MUT)
    d.text((770, 466), "단위과제 12건 · 지적 13건", font=sans(14), fill=MUT)
    d.text((770, 490), "전송 0 · 서버 0 · KO/EN", font=sans(13), fill=FAINT)

    d.text((64, 540), "changgi.github.io/brmcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
